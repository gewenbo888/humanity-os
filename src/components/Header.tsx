"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";

const LINKS = [
  { href: "/", key: "overview" },
  { href: "/arena", key: "arena" },
  { href: "/gym", key: "gym" },
  { href: "/ledger", key: "ledger" },
  { href: "/simulator", key: "simulator" },
  { href: "/ethics", key: "ethics" },
  { href: "/reality", key: "reality" },
  { href: "/knowledge", key: "knowledge" },
] as const;

export default function Header() {
  const { lang, setLang, t } = useI18n();
  const path = usePathname();
  const { state } = useStore();

  return (
    <header className="border-b border-edge bg-bg/80 backdrop-blur sticky top-0 z-30">
      <div className="px-4 h-12 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <Logo />
          <div className="leading-none">
            <div className="text-[11px] font-mono tracking-[0.32em] text-ink group-hover:text-accent transition-colors">
              {t("brand.name")}
            </div>
            <div className="text-[9px] font-mono tracking-[0.2em] text-dim mt-0.5">
              kernel · v0.1
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1 overflow-x-auto">
          {LINKS.map((l) => {
            const active = path === l.href || (l.href !== "/" && path.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={
                  "px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] border rounded-sm transition-colors whitespace-nowrap " +
                  (active
                    ? "border-accent text-accent bg-accent/5"
                    : "border-transparent text-sub hover:text-ink hover:border-edge")
                }
              >
                {t(`nav.${l.key}`)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline-flex pill">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            {t("common.tick")} <span className="num text-ink">{state.world.tick}</span>
          </span>
          <div className="flex items-center border border-edge rounded-sm overflow-hidden">
            <button
              onClick={() => setLang("en")}
              className={
                "px-2 py-1 text-[10px] font-mono tracking-widest " +
                (lang === "en" ? "bg-accent text-bg" : "text-sub hover:text-ink")
              }
            >
              EN
            </button>
            <button
              onClick={() => setLang("zh")}
              className={
                "px-2 py-1 text-[10px] font-mono tracking-widest " +
                (lang === "zh" ? "bg-accent text-bg" : "text-sub hover:text-ink")
              }
            >
              中文
            </button>
          </div>
        </div>
      </div>

      {/* mobile nav */}
      <nav className="md:hidden flex items-center gap-1 px-3 pb-2 overflow-x-auto">
        {LINKS.map((l) => {
          const active = path === l.href || (l.href !== "/" && path.startsWith(l.href));
          return (
            <Link
              key={l.href}
              href={l.href}
              className={
                "px-2 py-1 text-[10px] uppercase tracking-[0.16em] border rounded-sm transition-colors whitespace-nowrap " +
                (active
                  ? "border-accent text-accent bg-accent/5"
                  : "border-edge text-sub hover:text-ink")
              }
            >
              {t(`nav.${l.key}`)}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" fill="none" className="shrink-0">
      <rect x="1" y="1" width="30" height="30" rx="3" stroke="#7cf6c8" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="6" stroke="#7cf6c8" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="1.6" fill="#7cf6c8" />
      <path d="M16 4 L16 10 M16 22 L16 28 M4 16 L10 16 M22 16 L28 16" stroke="#7cf6c8" strokeWidth="1.2" />
    </svg>
  );
}
