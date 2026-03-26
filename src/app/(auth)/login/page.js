import Link from "next/link";
import { FileText } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  return (
    <Card className="w-full max-w-md shadow-xl border-0">
      <CardHeader className="text-center pb-2 pt-8">
        <div className="flex justify-center mb-4">
          <div className="bg-primary-600 rounded-xl p-3">
            <FileText className="h-7 w-7 text-white" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
        <p className="text-gray-500 text-sm mt-1">Sign in to your SolarFlow account</p>
      </CardHeader>
      <CardContent className="px-8 pb-8 pt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="admin@solarflow.in" />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="#" className="text-xs text-primary-600 hover:text-primary-700">Forgot password?</Link>
          </div>
          <Input id="password" type="password" placeholder="Enter your password" />
        </div>
        <Link href="/dashboard">
          <Button className="w-full mt-2">Sign In</Button>
        </Link>
        <p className="text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-primary-600 hover:text-primary-700 font-medium">Sign up</Link>
        </p>
      </CardContent>
    </Card>
  );
}
