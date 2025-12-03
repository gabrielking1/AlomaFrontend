"use client";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RootState, AppDispatch } from "@/store";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useLoginMutation } from "@/store/api/userAPi";
import { setUser, clearUser, clearError } from "@/store/authSlice";

export const SignInForm = () => {
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { user, error, isInitialized } = useSelector(
    (state: RootState) => state.auth
  );

  const [credentials, setCredentials] = useState({ email: "", password: "" });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isInitialized && user) {
      router.push("/admin");
      toast.success("Redirecting to admin dashboard...");
    }
  }, [user, isInitialized, router]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const result = await login(credentials).unwrap();
      
      console.log("🔐 Login successful:", result);

      // Only allow admin login
      if (result.user.email !== "admin@aloma.com") {
        toast.error("Only admin@aloma.com can log in.");
        dispatch(clearUser());
        return;
      }

      // Set user in Redux state
      // The HttpOnly cookies are automatically set by the backend
      dispatch(setUser(result.user));
      
      toast.success("Signed in successfully");
      router.push("/admin");
      
    } catch (err: any) {
      console.error("Login error:", err);
      toast.error(err?.data?.detail || "Sign in failed");
    }
  };


  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full relative">
      {/* 3D Background Effects - No blur */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-200/20 dark:bg-blue-600/10 rounded-full"></div>
        <div className="absolute bottom-1/3 right-1/4 w-40 h-40 bg-indigo-200/20 dark:bg-indigo-600/10 rounded-full"></div>
      </div>

      <div className="w-full max-w-md sm:pt-10 mx-auto mb-5 relative z-10">
        <Link
          href="/admin"
          className="inline-flex items-center text-sm text-gray-500 transition-all duration-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:transform hover:translateX(-2px)"
        >
          <ChevronLeftIcon />
          Back to admin dashboard
        </Link>
      </div>

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto relative z-10">
        <div className="transform-gpu transition-all duration-700 ease-out">
          {/* Container with solid background */}
          <div 
            className="relative bg-white/95 dark:bg-gray-900/95 rounded-3xl p-8 shadow-2xl border border-white/30 dark:border-gray-700/30"
            style={{
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)',
            }}
          >
            {/* Floating elements for depth */}
            <div className="absolute top-4 right-4 w-2 h-2 bg-blue-400/60 rounded-full animate-pulse"></div>
            <div className="absolute bottom-8 left-6 w-1 h-1 bg-indigo-400/40 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>

            <div className="mb-5 sm:mb-8">
              <h1 className="mb-2 font-semibold text-gray-900 text-title-sm dark:text-white sm:text-title-md">
                Sign In
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Enter your email and password to sign in!
              </p>
            </div>

            {/* Sign in form */}
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {/* Email */}
                <div>
                  <Label>
                    Email <span className="text-error-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      placeholder="info@gmail.com"
                      type="email"
                      name="email"
                      disabled={isLoading}
                      value={credentials.email}
                      onChange={handleChange}
                      className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <Label>
                    Password <span className="text-error-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      name="password"
                      value={credentials.password}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 text-gray-900 dark:text-white"
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2 hover:scale-110 transition-transform duration-200"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400" />
                      )}
                    </span>
                  </div>
                </div>

                {/* Keep me logged in */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="hover:scale-110 transition-transform duration-200">
                      <Checkbox
                        checked={isChecked}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setIsChecked(e.target.checked)
                        }
                      />
                    </div>
                    <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-300">
                      Keep me logged in
                    </span>
                  </div>
                  <Link
                    href="/reset-password"
                    className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400 hover:scale-105 transition-transform duration-200"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Submit */}
                <div 
                  className="transform transition-all duration-300"
                  style={{ 
                    transform: 'translateZ(30px)'
                  }}
                >
                  <Button 
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 text-white font-medium" 
                    size="sm" 
                    type="submit"
                    style={{
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                      WebkitFontSmoothing: 'antialiased',
                      MozOsxFontSmoothing: 'grayscale'
                    }}
                  >
                    {isLoading ? "Signing in..." : "Sign in"}
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-300 sm:text-start">
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400 hover:scale-105 transition-transform duration-200 inline-block"
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};