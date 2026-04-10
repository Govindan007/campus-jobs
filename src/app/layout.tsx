import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "CampusJobs | ASIET - Find Campus Work Opportunities",
  description: "The official campus job marketplace for Adi Shankara Institute of Engineering and Technology. Find part-time work, volunteer opportunities, and campus jobs posted by professors and staff.",
  keywords: ["campus jobs", "ASIET", "part-time work", "student jobs", "college jobs", "volunteer"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
