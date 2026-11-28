import type { Metadata, Viewport } from "next";
import "./globals.css";
import ContractBackground from "@/components/background/ContractBackground";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "RentGuard — Rental & PG Agreement Red-Flag Scanner",
  description:
    "Upload your rental or PG agreement (photo, scan or PDF) in English, Hindi, Kannada or Marathi. Get a 0–100 risk score, clause-level highlights in plain language, missing-clause detection, negotiation messages grounded in the Karnataka Rent Act and Model Tenancy Act, and a shareable PDF report.",
  keywords: [
    "rental agreement",
    "PG agreement",
    "red flags",
    "tenant rights",
    "Karnataka Rent Act",
    "Model Tenancy Act",
    "Bengaluru",
    "security deposit",
  ],
  openGraph: {
    title: "RentGuard — Know what you're signing",
    description:
      "Risk score, clause-level highlights, missing-clause detection and ready-to-send negotiation messages for Indian rental & PG agreements.",
    type: "website",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  themeColor: "#03040A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="relative min-h-screen antialiased">
        <ContractBackground variant="full" />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-teal-300 focus:px-4 focus:py-2 focus:text-ink-950"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" className="relative">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
