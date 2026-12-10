import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  JetBrains_Mono,
  IBM_Plex_Mono,
  Roboto_Mono,
  Inter,
} from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://cuttingmatbggenaretor.vercel.app"
  ),
  title: {
    default: "MatCraft – Cutting Mat Designer",
    template: "%s | MatCraft",
  },
  description:
    "MatCraft is a precision cutting mat design tool. Create customizable grids, guides, rulers, backgrounds, and export precision SVG or PNG files.",
  keywords: [
    "svg",
    "cutting mat",
    "background generator",
    "grid generator",
    "design tool",
    "vector graphics",
    "custom mat",
  ],
  authors: [{ name: "codewithrahul", url: "https://codewith-rahul.vercel.app/" }],
  creator: "codewithrahul",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "MatCraft – Cutting Mat Designer",
    description:
      "MatCraft is a precision cutting mat design tool for customizable grids, guides, rulers, backgrounds, and exports.",
    siteName: "MatCraft",
    images: [
      {
        url: "/web-app-manifest-512x512.png",
        width: 512,
        height: 512,
        alt: "MatCraft cutting mat generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MatCraft – Cutting Mat Designer",
    description:
      "A premium design tool to generate highly customizable SVG cutting mat backgrounds.",
    creator: "@codewithrahul",
    images: ["/web-app-manifest-512x512.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jetBrainsMono.variable} ${ibmPlexMono.variable} ${robotoMono.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased overflow-hidden w-screen h-screen" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>{children}</TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
