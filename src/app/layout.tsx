import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Biamont | Marketing management and communications in Dubai",
  description:
    "Biamont is a Dubai-based marketing management and communications company working across strategy, digital marketing, advertising and public relations.",
};

export const viewport: Viewport = {
  themeColor: "#f6f6f4",
};

/**
 * Runs before first paint. Adds `motion` to <html> when the visitor allows
 * motion, so intro elements can start hidden without a flash. If the app
 * has not marked itself ready within 2.5s, the class is removed again.
 */
const motionScript = `(function(){try{var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('motion');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('motion')},2500)}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={instrument.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
