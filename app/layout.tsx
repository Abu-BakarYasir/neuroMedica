import type { Metadata } from "next";
import { Hanken_Grotesk, Source_Serif_4 } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const defaultUrl = vercelHost ? `https://${vercelHost}` : "http://localhost:3000";

const title = "NeuroMedica: AI for reading, learning and reporting in medicine";
const description =
  "Read chest X-rays and 12-lead ECGs, ask the medical literature and write the report in one workspace, with the evidence beside every result.";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: { default: title, template: "%s | NeuroMedica" },
  description,
  openGraph: { siteName: "NeuroMedica", type: "website", locale: "en_GB", title, description },
  twitter: { card: "summary_large_image", title, description },
};

const sans = Hanken_Grotesk({ variable: "--font-sans", display: "swap", subsets: ["latin"] });
const serif = Source_Serif_4({
  variable: "--font-serif",
  display: "swap",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        {/* Scroll reveals start hidden only when scripts can reveal them. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="antialiased bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
