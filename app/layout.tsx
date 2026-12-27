import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "HomeTrust — Find a Home. Manage Rent. Hire with Confidence.", template: "%s | HomeTrust" },
  description: "A trusted place to find homes, manage rent, and connect with local artisans in Nigeria.",
  applicationName: "HomeTrust",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
