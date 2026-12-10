import type { Metadata } from "next";
import { Geist, Geist_Mono, Poppins } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Prasad Jatkar — Portfolio",
  description:
    "Full Stack Developer | PHP | Next.js | Java | Kotlin | MySQL | PostgreSQL | Java Spring Boot | React JS",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "64x64", type: "image/x-icon" },
      { url: "/pj-avatar.jpg", type: "image/jpeg" },
    ],
    shortcut: "/favicon.ico",
    apple: "/pj-avatar.jpg",
  },
  openGraph: {
    title: "Prasad Jatkar — Portfolio",
    description:
      "Full Stack Developer | Next.js | Java Spring Boot | Cyber Security | 50+ Global Certifications",
    images: [{ url: "/pj-avatar.jpg", alt: "Prasad Jatkar (PJ) Logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Prasad Jatkar — Portfolio",
    description:
      "Full Stack Developer | Next.js | Java Spring Boot | Cyber Security",
    images: ["/pj-avatar.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} min-h-screen antialiased`}
    >
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
