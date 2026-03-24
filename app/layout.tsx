import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "iCOOL Electrical Engineering Suite",
  description: "Control panels, solar hybrid single-line diagrams, cable sizing, resistor tools, and engineering calculators."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
