"use client";
import React from "react";

const GridShape: React.FC = () => {
  return (
    <div className="absolute inset-0 opacity-10 dark:opacity-5">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(59, 130, 246, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59, 130, 246, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
          animation: "gridMove 20s ease-in-out infinite",
        }}
      />
      <style jsx>{`
        @keyframes gridMove {
          0%, 100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(25px, 25px);
          }
        }
      `}</style>
    </div>
  );
};

export default GridShape;
