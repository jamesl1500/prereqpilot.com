import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "@/styles/main.scss";
import { ToastProvider } from "@/components/shared/Toast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.prereqpilot.com"),
  title: {
    default: "PrereqPilot — Plan Your Path to Grad School & College Programs",
    template: "%s | PrereqPilot",
  },
  description:
    "PrereqPilot helps college students check graduate school eligibility, track course prerequisites, calculate GPA requirements, and build a personalized academic roadmap to their dream program.",
  applicationName: "PrereqPilot",
  authors: [{ name: "James Latten", url: "https://www.jameslatten.com" }],
  creator: "James Latten",
  publisher: "James Latten",
  category: "Education",
  openGraph: {
    title: "PrereqPilot — Plan Your Path to Grad School & College Programs",
    description:
      "Check graduate school eligibility, track prerequisites, and build your academic roadmap — all in one free tool built for college students.",
    url: "https://www.prereqpilot.com",
    siteName: "PrereqPilot",
    images: [
      {
        url: "https://www.prereqpilot.com/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "PrereqPilot — Academic Planning Tool for Graduate School",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PrereqPilot — Plan Your Path to Grad School & College Programs",
    description:
      "Check grad school eligibility, track prerequisites, and build your academic roadmap — free for college students.",
    images: ["https://www.prereqpilot.com/opengraph-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
