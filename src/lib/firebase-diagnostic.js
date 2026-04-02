// Diagnostic tool to check project data structure
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

const COLLECTION_NAME = "orders";

// Check a specific project's data structure
export async function diagnoseProject(type, orderId) {
  try {
    console.log(`=== DIAGNOSING ${type} project: ${orderId} ===`);
    
    const orderDocRef = doc(db, COLLECTION_NAME, type, "orders", orderId);
    const docSnap = await getDoc(orderDocRef);
    
    if (!docSnap.exists()) {
      console.error(`❌ Document NOT FOUND at path: ${COLLECTION_NAME}/${type}/orders/${orderId}`);
      return false;
    }
    
    const data = docSnap.data();
    console.log("✅ Document found!");
    console.log("Document structure:", JSON.stringify(data, null, 2));
    console.log("Document ID:", docSnap.id);
    console.log("Has 'currentStage' field?", data.hasOwnProperty('currentStage'));
    console.log("Current stage value:", data.currentStage);
    console.log("Type of currentStage:", typeof data.currentStage);
    console.log("All fields:", Object.keys(data));
    
    // Try a test update
    console.log("\n=== Testing update ===");
    const testUpdate = {
      currentStage: data.currentStage + 1,
      updatedAt: serverTimestamp(),
      diagnosticUpdate: true
    };
    
    try {
      await setDoc(orderDocRef, testUpdate, { merge: true });
      console.log("✅ Test update successful!");
      
      // Verify the update
      const verifySnap = await getDoc(orderDocRef);
      const verifyData = verifySnap.data();
      console.log("Post-update currentStage:", verifyData.currentStage);
      
      // Revert the test update
      await setDoc(orderDocRef, {
        currentStage: data.currentStage,
        updatedAt: serverTimestamp(),
        diagnosticUpdate: false
      }, { merge: true });
      console.log("✅ Reverted test update");
      
    } catch (updateError) {
      console.error("❌ Test update FAILED:", updateError.message);
      console.error("Error code:", updateError.code);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error("❌ Diagnosis failed:", error);
    return false;
  }
}

// Batch diagnose all projects
export async function diagnoseAllProjects(type = "b2c") {
  try {
    const { getStoredProjects } = await import("./project-store");
    const projects = await getStoredProjects(type);
    
    console.log(`=== DIAGNOSING ALL ${type.toUpperCase()} PROJECTS ===`);
    console.log(`Found ${projects.length} projects`);
    
    for (const project of projects) {
      if (project.id === "B2C-NEW-001") {
        console.log("\n🔍 Found problematic project:", project.id);
        console.log("Local currentStage:", project.currentStage);
        await diagnoseProject(type, project.id);
      }
    }
  } catch (error) {
    console.error("❌ Batch diagnosis failed:", error);
  }
}

// Check collection structure
export async function checkCollectionStructure() {
  try {
    console.log("=== CHECKING COLLECTION STRUCTURE ===");
    
    // Check if orders collection exists
    const { collection, getDocs } = await import("firebase/firestore");
    const ordersCollection = collection(db, COLLECTION_NAME);
    const snapshot = await getDocs(ordersCollection);
    
    console.log(`Found ${snapshot.docs.length} document(s) at root of '${COLLECTION_NAME}'`);
    snapshot.docs.forEach(doc => {
      console.log(` - ${doc.id}:`, Object.keys(doc.data()));
    });
    
    // Check b2c subcollection
    const b2cOrders = collection(db, COLLECTION_NAME, "b2c", "orders");
    const b2cSnapshot = await getDocs(b2cOrders);
    console.log(`\nFound ${b2cSnapshot.docs.length} document(s) in b2c/orders subcollection`);
    
    if (b2cSnapshot.docs.length > 0) {
      console.log("Sample document structure:");
      const sample = b2cSnapshot.docs[0].data();
      console.log(JSON.stringify(sample, null, 2).substring(0, 500));
    }
    
  } catch (error) {
    console.error("❌ Collection structure check failed:", error);
  }
}