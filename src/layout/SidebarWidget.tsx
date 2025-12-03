import React from "react";
import Image from "next/image";

export default function SidebarWidget() {
  return (
    <div
      className={`
        mx-auto mb-10 w-full max-w-60 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-5 text-center shadow-lg dark:from-gray-800 dark:to-gray-700 dark:bg-white/[0.05] border border-gray-200 dark:border-gray-600`}
    >
      <div className="flex flex-col items-center space-y-3">
        <div className="relative">
          <Image
            src="/images/user/user-01.jpg"
            alt="User Avatar"
            width={48}
            height={48}
            className="rounded-full border-2 border-white shadow-md dark:border-gray-600"
          />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-700"></div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">John Doe</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">Administrator</p>
        </div>
        <div className="flex space-x-4 text-xs">
          <div className="text-center">
            <div className="font-bold text-gray-800 dark:text-gray-200">24</div>
            <div className="text-gray-500 dark:text-gray-400">Tasks</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-gray-800 dark:text-gray-200">12</div>
            <div className="text-gray-500 dark:text-gray-400">Projects</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-gray-800 dark:text-gray-200">89%</div>
            <div className="text-gray-500 dark:text-gray-400">Complete</div>
          </div>
        </div>
      </div>
    </div>
  );
}
