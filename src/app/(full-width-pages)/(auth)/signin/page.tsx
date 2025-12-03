"use client";
import { SignInForm } from "@/components/auth/SignInForm";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function SignIn() {
  const { user, isInitialized } = useSelector((state: RootState) => state.auth);
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && user) {
      router.replace("/admin");
    }
  }, [user, isInitialized, router]);

  // Don't render anything if user is authenticated
  if (isInitialized && user) {
    return null;
  }

  return <SignInForm />;
}
