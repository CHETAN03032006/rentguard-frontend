import Link from "next/link";
import { Logo } from "./Nav";
import { Github, ShieldCheck, FileWarning } from "lucide-react";

export default function Footer() {
  return (
    <footer className="no-print relative mt-24 border-t border-white/8 bg-ink-950/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/45">
              Reads your rental or PG agreement — in English, Hindi, Kannada,
              Marathi or a mix — scores the risk, highlights every unfair clause
              in plain language, and writes the message you send back.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-300/25 bg-teal-300/[0.07] px-2.5 py-1 text-[11px] text-teal-200">
                <ShieldCheck size={12} /> PII redacted before the LLM
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/50">
                <FileWarning size={12} /> Auto-delete in 7 days
              </span>
            </div>
          </div>

          <FooterCol
            title="Product"
            links={[
              { href: "/scan", label: "Scan an agreement" },
              { href: "/dashboard", label: "My reports" },
              { href: "/compare", label: "Compare two offers" },
              { href: "/benchmarks", label: "Fair rent & deposit" },
            ]}
          />
          <FooterCol
            title="Grounded in"
            links={[
              { href: "/privacy#laws", label: "Model Tenancy Act, 2021" },
              { href: "/privacy#laws", label: "Karnataka Rent Act, 1999" },
              { href: "/privacy#laws", label: "Maharashtra Rent Control Act, 1999" },
              { href: "/privacy#laws", label: "DPDP Act, 2023" },
            ]}
          />
          <FooterCol
            title="Trust"
            links={[
              { href: "/privacy", label: "Privacy by design" },
              { href: "/privacy#redaction", label: "How redaction works" },
              { href: "/privacy#storage", label: "Encryption & retention" },
            ]}
          />
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-6 text-[12px] text-white/35 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} RentGuard. Educational tool — not legal
            advice. Always read your agreement in full before signing.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="transition-colors hover:text-white/70">
              Privacy
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white/70"
            >
              <Github size={13} /> Source
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">
        {title}
      </h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              href={l.href}
              className="text-[13px] text-white/55 transition-colors hover:text-teal-200"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
