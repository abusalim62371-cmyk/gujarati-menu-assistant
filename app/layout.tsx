import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Gujarati Voice Food Assistant",
  description: "Orb style Gujarati voice assistant",
};

export const viewport = {
  themeColor: "#020617",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="gu">
      <body>{children}</body>
    </html>
  );
}
