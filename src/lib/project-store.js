// Firestore project store
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, serverTimestamp, doc, updateDoc, setDoc } from "firebase/firestore";

const COLLECTION_NAME = "orders";

export async function getStoredProjects(type) {
  try {
    if (typeof window === "undefined") return [];
    
    // Nested collection structure: Orders/{type}/orders/{orderId}
    const ordersRef = collection(db, COLLECTION_NAME, type, "orders");
    const q = query(ordersRef, orderBy("stageEnteredAt", "desc"));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        firestoreDocId: doc.id, // The actual Firestore document ID
        ...data,
      };
    });
  } catch (error) {
    console.error(`Error fetching ${type} orders:`, error);
    return [];
  }
}

export async function saveProject(type, project) {
  try {
    if (typeof window === "undefined") return null;
    
    // Create a document reference with our custom ID
    const orderDocRef = doc(db, COLLECTION_NAME, type, "orders", project.id);
    
    const projectWithTimestamp = {
      ...project,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    
    await setDoc(orderDocRef, projectWithTimestamp);
    
    console.log(`Successfully saved ${type} order with ID: ${project.id}`);
    return project.id;
  } catch (error) {
    console.error(`Error saving ${type} order:`, error);
    throw error;
  }
}

export async function updateProject(type, orderId, updates) {
  try {
    if (typeof window === "undefined") return;
    
    // Merge existing data with updates and add timestamp
    const updatesWithTimestamp = {
      ...updates,
      updatedAt: serverTimestamp(),
    };
    
    // Use setDoc with merge: true to create or update the document
    const orderDocRef = doc(db, COLLECTION_NAME, type, "orders", orderId);
    await setDoc(orderDocRef, updatesWithTimestamp, { merge: true });
    
    console.log(`Successfully updated ${type} order with ID: ${orderId}`);
  } catch (error) {
    console.error(`Error updating ${type} order with ID ${orderId}:`, error);
    throw error;
  }
}

export async function generateB2CId() {
  try {
    const stored = await getStoredProjects("b2c");
    const num = stored.length + 1;
    return `B2C-NEW-${String(num).padStart(3, "0")}`;
  } catch (error) {
    console.error("Error generating B2C ID:", error);
    return `B2C-NEW-001`;
  }
}

export async function generateB2BId() {
  try {
    const stored = await getStoredProjects("b2b");
    const num = stored.length + 1;
    return `B2B-NEW-${String(num).padStart(3, "0")}`;
  } catch (error) {
    console.error("Error generating B2B ID:", error);
    return `B2B-NEW-001`;
  }
}

// New function to validate stage after update
export async function validateProjectStage(type, orderId, expectedStage) {
  try {
    if (typeof window === "undefined") return { matches: true };
    
    const allProjects = await getStoredProjects(type);
    const project = allProjects.find(p => p.id === orderId);
    
    if (!project) {
      console.error(`Project ${orderId} not found for validation`);
      return { matches: false, actual: null, error: "Project not found" };
    }
    
    const matches = project.currentStage === expectedStage;
    
    if (!matches) {
      console.warn(`Stage mismatch for ${orderId}: Expected ${expectedStage}, got ${project.currentStage}`);
    }
    
    return {
      matches,
      actual: project.currentStage,
      expected: expectedStage,
    };
  } catch (error) {
    console.error(`Error validating ${type} order ${orderId}:`, error);
    return { matches: false, error: error.message };
  }
}
