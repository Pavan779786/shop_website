import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Yashwanth Dry Fruits and Spices | Royal Taste of Nature",
    template: "%s | Yashwanth Dry Fruits and Spices",
  },
  description:
    "Premium dry fruits, nuts, seeds, whole spices and spice powders from Yashwanth Dry Fruits and Spices, Tadipatri. Nature's Goodness, Freshness in Every Bite!",
  keywords: [
    "dry fruits Tadipatri",
    "spices Anantapur",
    "almonds",
    "cashews",
    "pistachios",
    "whole spices",
    "Yashwanth Dry Fruits and Spices",
  ],
  icons: {
    icon: [{ url: "/brand/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/favicon.svg" }],
  },
  openGraph: {
    title: "Yashwanth Dry Fruits and Spices",
    description: "Experience the Royal Taste of Nature. Premium dry fruits and authentic spices.",
    type: "website",
    images: ["/images/hero-dryfruits.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#100D09",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Inter:wght@300..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
