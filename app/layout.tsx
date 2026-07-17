import type { Metadata } from "next";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Toast } from "@/components/Toast";
import CustomCursor from "@/components/CustomCursor";
import Loader from "@/components/Loader";

export const metadata: Metadata = {
  title: "Cyberbabyangll — Dark Romantic Art",
  description: "Dark romantic drawings, paintings, and visions in graphite, ink, and oil.",
  openGraph: {
    title: "Cyberbabyangll",
    description: "Dark romantic art — graphite, ink, oil.",
  },
  other: {
    "theme-color": "#060606",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Loader />
        <SmoothScroll>{children}</SmoothScroll>
        <Toast />
        <CustomCursor />
      </body>
    </html>
  );
}
