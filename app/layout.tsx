import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mission IIT — GATE 2028",
  description: "Your personal GATE CSE preparation workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <html lang="en">
      <body>
        {hasClerk ? <ClerkProvider>{children}</ClerkProvider> : children}
      </body>
    </html>
  );
}
