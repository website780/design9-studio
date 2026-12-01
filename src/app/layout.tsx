import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Instrument_Serif } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { brand } from "@/lib/content";
import Shell from "@/components/Shell";

// A warm grotesk for almost everything, set tight; a soft serif for the quiet headlines.
const sans = Familjen_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Design 9 Studio — Details Defined, Comfort Refined", template: "%s — Design 9 Studio" },
  description:
    "At Design 9 Studio, we craft spaces grounded in research, refined by detail, and made personal by commitment. Interior design studio in Ghatkopar, Mumbai.",
  icons: { icon: brand.favicon },
  openGraph: {
    title: "Design 9 Studio",
    description:
      "Interior design grounded in research, refined by detail, and made personal by commitment.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#2a2725",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} is-loading`} suppressHydrationWarning>
      <head>
        {/* the loader shows once per visit: hide it before the first paint when it has been seen */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(sessionStorage.getItem('d9-seen'))document.documentElement.classList.add('is-seen')}catch(e){}",
          }}
        />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
