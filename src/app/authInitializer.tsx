"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { setUser, clearUser, setInitialized } from "@/store/authSlice";
import { useCheckSessionQuery } from "@/store/api/userAPi";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "react-toastify";

const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isInitialized } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const pathname = usePathname();

  // Run RTK Query session check
  const { data, isLoading } = useCheckSessionQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (!isLoading) {
      if (data?.authenticated && data.user) {
        dispatch(setUser(data.user));
      } else {
        dispatch(clearUser());

        // 🚨 Only redirect to signin for admin/staff routes
        const publicRoutes = ['/', '/customer'];
        const isOnPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(route + '/'));

        if (!isOnPublicRoute && pathname !== "/signin") {
          toast.error("You must be signed in to access this page.");
          router.replace("/signin");
        }
      }
      dispatch(setInitialized(true));
    }
  }, [isLoading, data, dispatch, router, pathname]);

  // Show loading while checking session
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthInitializer;
