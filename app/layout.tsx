import type { Metadata } from "next";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Toast } from "@/components/Toast";

export const metadata: Metadata = {
  title: "CYBERBABY | Virtual Gallery",
  description: "Dark Romanticism & Minimalist UI 2026",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <SmoothScroll>{children}</SmoothScroll>
        <Toast />
      </body>
    </html>
  );
}
