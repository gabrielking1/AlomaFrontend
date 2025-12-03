import React from "react";
import { Crown, Shield, Sparkles } from "lucide-react";
import ThemeTogglerTwo from "@/components/common/ThemeTogglerTwo";
import { ThemeProvider } from "@/context/ThemeContext";
import GridShape from "@/components/common/GridShape";
import FloatingElements from "@/components/common/FloatingElements";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
      <div className="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0">
      <ThemeProvider>
        <div className="relative flex lg:flex-row w-full h-screen justify-center flex-col  dark:bg-gray-900 sm:p-0">
          {children}
          <div className="lg:w-1/2 w-full h-full bg-brand-950 dark:bg-white/5 lg:grid items-center hidden">
            <div className="relative items-center justify-center  flex z-1">
            <GridShape />
            <FloatingElements />

            {/* Main Content */}
            <div className="relative z-10 text-center max-w-lg mx-auto p-8">
              {/* Logo/Brand */}
              <div className="mb-8 transform hover:scale-105 transition-transform duration-300">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-lg rounded-2xl mb-6 shadow-2xl">
                  <Crown className="w-10 h-10 text-white" />
                </div>

                <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
                  Aloma Royal
                </h1>
                <h2 className="text-2xl font-semibold text-blue-100 mb-4">
                  Synergy Enterprise
                </h2>
              </div>

              {/* Description */}
              <div className="space-y-4">
                <p className="text-xl text-blue-100 leading-relaxed">
                  Empowering businesses with royal excellence and strategic synergy
                </p>

                <div className="flex items-center justify-center space-x-6 text-blue-200">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-5 h-5" />
                    <span className="text-sm">Secure</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Crown className="w-5 h-5" />
                    <span className="text-sm">Premium</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5" />
                    <span className="text-sm">Innovative</span>
                  </div>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-400/10 rounded-full blur-3xl"></div>
            </div>

            {/* Bottom Wave */}
            <div className="absolute bottom-0 left-0 w-full h-24 opacity-20">
              <svg
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <path
                  d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
                  fill="rgba(255,255,255,0.1)"
                ></path>
              </svg>
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="fixed bottom-6 right-6 z-50 hidden sm:block">
            <ThemeTogglerTwo />
          </div>
          </div>
          </div>
      </ThemeProvider>
    </div>
  );
}
