"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FileText } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const signupSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  businessName: z.string().min(1, "Business name is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function SignupPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showVerifyBanner, setShowVerifyBanner] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);

  useEffect(() => {
    if (accountCreated) {
      const timer = setTimeout(() => {
        router.push("/login");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [accountCreated, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    setError("");

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      await setDoc(doc(db, "Admin", userCredential.user.uid), {   
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        businessName: data.businessName,
        createdAt: new Date().toISOString(),
      });

      setAccountCreated(true);
      setShowVerifyBanner(true);
      await sendEmailVerification(userCredential.user);
    } catch (err) { 
      setError(err.message || "Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {showVerifyBanner && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg">
          <p>First verify your email</p>
        </div>
      )}
      <Card className="w-full max-w-md shadow-xl border-0">
      <CardHeader className="text-center pb-2 pt-8">
        <div className="flex justify-center mb-4">
          <div className="bg-primary-600 rounded-xl p-3">
            <FileText className="h-7 w-7 text-white" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Create account</h1>
        <p className="text-gray-500 text-sm mt-1">Start managing your solar business</p>
      </CardHeader>
      <CardContent className="px-8 pb-8 pt-6 space-y-4">
        {error && <div className="text-red-600 text-sm text-center">{error}</div>}
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="firstName">First Name</Label>
              <Input id="firstName" {...register("firstName")} placeholder="John" />
              {errors.firstName && <p className="text-red-600 text-xs">{errors.firstName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName">Last Name</Label>
              <Input id="lastName" {...register("lastName")} placeholder="Doe" />
              {errors.lastName && <p className="text-red-600 text-xs">{errors.lastName.message}</p>}
            </div>
          </div>
          
          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <Input id="email" type="email" {...register("email")} placeholder="john@example.com" />
            {errors.email && <p className="text-red-600 text-xs">{errors.email.message}</p>}
          </div>
          
          <div className="space-y-1.5">
            <Label htmlFor="businessName">Business Name</Label>
            <Input id="businessName" {...register("businessName")} placeholder="Your Solar Company" />
            {errors.businessName && <p className="text-red-600 text-xs">{errors.businessName.message}</p>}
          </div>
          
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" {...register("password")} placeholder="Min. 8 characters" />
            {errors.password && <p className="text-red-600 text-xs">{errors.password.message}</p>}
          </div>
          
          <Button type="submit" className="w-full mt-2" disabled={isLoading || accountCreated}>
            {isLoading ? "Creating Account..." : accountCreated ? "Verification email sent" : "Create Account"}
          </Button>
        </form>
        
        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
        </p>
      </CardContent>
    </Card>
    </>
  );
}
