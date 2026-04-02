// Firestore project store
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, serverTimestamp, doc, updateDoc, setDoc, getDoc } from "firebase/firestore";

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

// Optimized validation that checks Firestore directly without relying on cached data
export async function validateProjectStage(type, orderId, expectedStage) {
  try {
    if (typeof window === "undefined") return { matches: true };
    
    // Query Firestore directly instead of using potentially cached getStoredProjects
    // Add longer delay to ensure Firebase consistency
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const orderDocRef = doc(db, COLLECTION_NAME, type, "orders", orderId);
    const docSnap = await getDoc(orderDocRef);
    
    if (!docSnap.exists()) {
      console.error(`❌ Project document ${orderId} not found in Firestore`);
      return { matches: false, actual: null, error: "Document not found" };
    }
    
    const project = docSnap.data();
    const actualStage = project.currentStage;
    const matches = actualStage === expectedStage;
    
    if (!matches) {
      console.warn(`⚠️ Stage validation mismatch for ${orderId}: Expected ${expectedStage}, Firestore has ${actualStage}`);
      console.warn(`Check if document structure has currentStage field, or if Firebase Rules are blocking updates`);
    }
    
    return {
      matches,
      actual: actualStage,
      expected: expectedStage,
    };
  } catch (error) {
    console.error(`❌ Error validating ${type} order ${orderId}:`, error);
    return { matches: false, actual: null, error: error.message };
  }
}
