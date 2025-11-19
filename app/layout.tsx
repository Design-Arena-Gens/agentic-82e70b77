export const metadata = {
  title: "Wash The Germs Away | Sing-Along",
  description:
    "A bright 30-second nursery rhyme sing-along that teaches kids handwashing with fun cartoons, catchy melody, and simple lyrics.",
  openGraph: {
    title: "Wash The Germs Away | Sing-Along",
    description:
      "A bright 30-second nursery rhyme sing-along that teaches kids handwashing with fun cartoons, catchy melody, and simple lyrics.",
    url: "https://agentic-82e70b77.vercel.app",
    siteName: "Wash The Germs Away",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Wash The Germs Away - Sing-Along"
      }
    ],
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Wash The Germs Away | Sing-Along",
    description:
      "A bright 30-second nursery rhyme sing-along that teaches kids handwashing with fun cartoons, catchy melody, and simple lyrics.",
    images: ["/og.png"]
  }
};

import "./globals.css";
import React from "react";

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
