"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getDoc(doc(db, "Admin", user.uid));
        let userData = user;
        
        if (userDoc.exists()) {
          userData = {
            ...user,
            userDoc: userDoc.data()
          };
        }
        
        setUser(userData);
        
        if (user.emailVerified) {
          setIsVerified(true);
          if (userDoc.exists() && !userDoc.data().emailVerified) {
            await setDoc(doc(db, "Admin", user.uid), {
              ...userDoc.data(),
              emailVerified: true,
            });
          }
        } else {
          setIsVerified(false);
        }
      } else {
        setUser(null);
        setIsVerified(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    isVerified,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};