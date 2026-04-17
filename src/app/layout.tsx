import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "The Assembler - Resume Optimizer",
  description:
    "Multi-Agent ATS Resume Optimization System powered by Gemini 3.1 Flash",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-brushed-metal text-silver antialiased">
        {children}
      </body>
    </html>
  );
}
