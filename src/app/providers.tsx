"use client";

import { Provider } from "react-redux";
import { store } from "@/store";
import AuthInitializer from "./authInitializer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthInitializer>{children}</AuthInitializer>
    </Provider>
  );
}
