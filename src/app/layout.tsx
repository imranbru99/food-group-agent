import type { Metadata } from "next";
import Script from "next/script";
import { Figtree, Fraunces } from "next/font/google";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

export const dynamic = "force-dynamic";

const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const display = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export async function generateMetadata(): Promise<Metadata> {
  let company = "Empty Plate";
  let description =
    "Empty Plate is a one-day food log. Mark vegetable, fruit, grain, protein, and dairy yes or no. GROUP_GAP lists the groups marked no.";
  try {
    const brand = await publicBrand();
    company = brand.companyName;
    description = `${company} keeps a five-segment plate for one day. Yes fills a segment. No leaves it empty. GROUP_GAP lists the groups marked no.`;
  } catch {
    company = "Empty Plate";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · Five marks for one day`, template: `%s · ${company}` },
    description,
    applicationName: company,
    openGraph: { type: "website", siteName: company, title: company, description },
  };
}

const themeBoot = `(function(){try{var k="emptyplate-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={`${sans.variable} ${display.variable}`}>
      <body className="bg-paper font-sans text-ink antialiased">
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
