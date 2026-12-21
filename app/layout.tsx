import { defaultSocialImage } from "./socialImage";
import "./globals.css";
import Navbar from "./Navbar";
import Footer from "../components/home/footer";
import type { Metadata } from "next";
import type { ReactNode } from "react";


export const metadata: Metadata = {
  metadataBase: new URL("https://softbade.com"),
  title: "Softbade",
  description: "AI & SaaS Tools Directory",
  icons: {
    icon: [{ url: "/softbade-navbar-logo.png", type: "image/png" }],
    shortcut: [{ url: "/softbade-navbar-logo.png", type: "image/png" }],
    apple: [{ url: "/softbade-navbar-logo.png", type: "image/png" }],
  },
  openGraph: {
    url: "https://softbade.com/",
    images: [defaultSocialImage],
    title: "Softbade",
    description: "AI & SaaS Tools Directory",
    type: "website",
  },
  twitter: {
    images: [defaultSocialImage],
    card: "summary_large_image",
    title: "Softbade",
    description: "AI & SaaS Tools Directory",
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
  
}
