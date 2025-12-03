
"use client";
import React from "react";
import { Sparkles, Crown, Shield } from "lucide-react";

const FloatingElements: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute top-1/4 left-1/4 animate-bounce"
        style={{ animationDuration: "3s" }}
      >
        <Crown className="w-8 h-8 text-blue-300 dark:text-blue-400 opacity-30" />
      </div>

      <div
        className="absolute top-1/3 right-1/4 animate-pulse"
        style={{ animationDuration: "2s" }}
      >
        <Shield className="w-6 h-6 text-blue-400 dark:text-blue-300 opacity-40" />
      </div>

      <div
        className="absolute bottom-1/4 left-1/3 animate-ping"
        style={{ animationDuration: "4s" }}
      >
        <Sparkles className="w-4 h-4 text-blue-500 opacity-50" />
      </div>

      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-blue-400 rounded-full opacity-30 animate-pulse"
          style={{
            top: `${20 + i * 25}%`,
            right: `${10 + i * 15}%`,
            animationDelay: `${i * 0.5}s`,
            animationDuration: "3s",
          }}
        />
      ))}
    </div>
  );
};

export default FloatingElements;
