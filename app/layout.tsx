import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eli Visuals — E-commerce Video Editor",
  description:
    "Conversion-focused VSL, classic e-commerce ad, and AI animation portfolio.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
