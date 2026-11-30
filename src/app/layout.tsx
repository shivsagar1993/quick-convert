import type { Metadata } from "next";
import { Montserrat, Open_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "QuickConvert — Free Browser-Based Video Converter (MP4, WebM, MOV, AVI, MKV)",
  description:
    "Convert videos locally in your browser with QuickConvert. 100% private, no uploads, no account required. Supports MP4, WebM, MOV, AVI, and MKV.",
  keywords: [
    "video converter",
    "online video converter",
    "browser video converter",
    "mp4 converter",
    "webm converter",
    "mov converter",
    "avi converter",
    "mkv converter",
    "ffmpeg wasm",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${openSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[var(--qc-bg)] text-[var(--qc-text)] transition-colors duration-200">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
