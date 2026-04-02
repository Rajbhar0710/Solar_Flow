// Firebase Diagnostic and Repair Tool
// Run these functions in your browser console to diagnose and fix project issues

import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

const COLLECTION_NAME = "orders";

/**
 * Check if a project document is stuck and diagnose the issue
 */
export async function diagnoseProjectIssue(type, orderId) {
  console.log(`🔍 Diagnosing ${type} project: ${orderId}`);
  
  try {
    const orderDocRef = doc(db, COLLECTION_NAME, type, "orders", orderId);
    const docSnap = await getDoc(orderDocRef);
    
    if (!docSnap.exists()) {
      console.error(`❌ Document NOT FOUND at path: ${COLLECTION_NAME}/${type}/orders/${orderId}`);
      return { success: false, error: "Document not found" };
    }
    
    const data = docSnap.data();
    
    console.log("✅ Document found:");
    console.log("  ID:", docSnap.id);
    console.log("  Current Stage:", data.currentStage);
    console.log("  Stage Entered At:", data.stageEnteredAt);
    console.log("  Has history array?", Array.isArray(data.history));
    console.log("  Document fields:", Object.keys(data));
    
    // Check for common issues
    const issues = [];
    
    if (data.currentStage === undefined) {
      issues.push("currentStage field is missing!");
    }
    
    if (!Array.isArray(data.history)) {
      issues.push("history field is missing or not an array!");
    }
    
    if (data.currentStage === 5) {
      issues.push("Document is stuck at stage 5 - this may indicate update failures");
    }
    
    if (issues.length > 0) {
      console.warn("⚠️ Issues found:");
      issues.forEach(issue => console.warn("  -", issue));
    } else {
      console.log("✅ No obvious issues found");
    }
    
    return {
      success: true,
      data,
      issues
    };
    
  } catch (error) {
    console.error("❌ Diagnosis failed:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Fix a stuck project by manually updating its stage
 * Use this only if you know what you're doing!
 */
export async function fixStuckProject(type, orderId, targetStage) {
  console.log(`🔧 Attempting to fix ${type} project: ${orderId} -> Stage ${targetStage}`);
  
  try {
    const orderDocRef = doc(db, COLLECTION_NAME, type, "orders", orderId);
    const docSnap = await getDoc(orderDocRef);
    
    if (!docSnap.exists()) {
      console.error("❌ Document not found");
      return { success: false, error: "Document not found" };
    }
    
    const currentData = docSnap.data();
    const currentStage = currentData.currentStage;
    
    console.log(`📊 Current stage: ${currentStage}, Target stage: ${targetStage}`);
    
    if (currentStage === targetStage) {
      console.log("✅ Already at target stage");
      return { success: true, message: "Already at target stage" };
    }
    
    // Create a proper history entry
    const today = new Date().toISOString().split('T')[0];
    const history = currentData.history || [];
    
    // Update history for current stage if moving forward
    if (targetStage > currentStage) {
      const updatedHistory = history.map(h => 
        h.stage === currentStage ? { ...h, completedAt: today } : h
      );
      
      // Add new stage
      updatedHistory.push({
        stage: targetStage,
        stageName: `Stage ${targetStage}`,
        enteredAt: today,
        completedAt: null,
        handledBy: "Admin",
        data: {}
      });
      
      await setDoc(orderDocRef, {
        currentStage: targetStage,
        stageEnteredAt: today,
        history: updatedHistory,
        updatedAt: serverTimestamp()
      }, { merge: true });
      
    } else {
      // Moving backward - simpler update
      await setDoc(orderDocRef, {
        currentStage: targetStage,
        stageEnteredAt: today,
        updatedAt: serverTimestamp()
      }, { merge: true });
    }
    
    console.log("✅ Fix applied successfully!");
    
    // Verify the fix
    const verifySnap = await getDoc(orderDocRef);
    const verifyData = verifySnap.data();
    
    if (verifyData.currentStage === targetStage) {
      console.log("✅ Verification successful - document is now at stage", targetStage);
      return { success: true, stage: targetStage };
    } else {
      console.error("❌ Verification failed - document is still at stage", verifyData.currentStage);
      return { success: false, error: "Update did not persist" };
    }
    
  } catch (error) {
    console.error("❌ Fix failed:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Run full diagnostic on all projects
 */
export async function diagnoseAllProjects(type = "b2c") {
  console.log(`🔍 Running full diagnostic on all ${type.toUpperCase()} projects...`);
  
  try {
    const { getStoredProjects } = await import("./project-store");
    const projects = await getStoredProjects(type);
    
    console.log(`Found ${projects.length} projects`);
    
    const results = {
      total: projects.length,
      stuck: [],
      missingFields: [],
      ok: []
    };
    
    for (const project of projects) {
      const result = await diagnoseProjectIssue(type, project.id);
      
      if (result.success) {
        if (result.issues && result.issues.length > 0) {
          if (result.issues.some(i => i.includes("stuck at stage 5"))) {
            results.stuck.push(project.id);
          }
          if (result.issues.some(i => i.includes("missing"))) {
            results.missingFields.push(project.id);
          }
        } else {
          results.ok.push(project.id);
        }
      }
    }
    
    console.log("\n📊 Diagnostic Results:");
    console.log("======================");
    console.log("✅ Healthy projects:", results.ok.length);
    console.log("⚠️  Stuck at stage 5:", results.stuck.length, results.stuck);
    console.log("⚠️  Missing fields:", results.missingFields.length, results.missingFields);
    
    if (results.stuck.length > 0) {
      console.log("\n💡 To fix stuck projects, run:");
      results.stuck.forEach(id => {
        console.log(`   await fixStuckProject("b2c", "${id}", 6);`);
      });
    }
    
    return results;
    
  } catch (error) {
    console.error("❌ Diagnostic failed:", error);
    return { error: error.message };
  }
}

// Test update function to verify Firebase writes work
export async function testFirestoreUpdate(type, orderId) {
  console.log(`🧪 Testing Firestore update for ${type}/${orderId}`);
  
  try {
    const orderDocRef = doc(db, COLLECTION_NAME, type, "orders", orderId);
    
    // Try a simple update
    await setDoc(orderDocRef, {
      testField: "testValue",
      testTimestamp: serverTimestamp()
    }, { merge: true });
    
    // Verify it
    const docSnap = await getDoc(orderDocRef);
    const data = docSnap.data();
    
    if (data.testField === "testValue") {
      console.log("✅ Firestore updates are working correctly");
      
      // Clean up
      await setDoc(orderDocRef, {
        testField: null // Remove the test field
      }, { merge: true });
      
      return { success: true };
    } else {
      console.error("❌ Firestore update test failed - field not written");
      return { success: false, error: "Update test failed" };
    }
    
  } catch (error) {
    console.error("❌ Firestore test failed:", error);
    return { success: false, error: error.message };
  }
}