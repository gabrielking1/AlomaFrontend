import { Outfit } from 'next/font/google';
import './globals.css';

import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { Providers } from "./providers";
import { ToastContainer } from "react-toastify";


const outfit = Outfit({
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.className} dark:bg-gray-900`}>
        <Providers>
        <ThemeProvider>
          <SidebarProvider>{children}</SidebarProvider>
          </ThemeProvider>
          <ToastContainer position="top-right" style={{ zIndex: 100001 }} autoClose={3000} />
          

        </Providers>
      </body>
    </html>
  );
}
