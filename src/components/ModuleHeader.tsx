"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function ModuleHeader({ keyName }: { keyName: string }) {
  const { t } = useI18n();
  return (
    <section className="flex items-start justify-between gap-4">
      <div>
        <Link href="/" className="text-[10px] uppercase tracking-[0.2em] text-sub hover:text-accent">
          {t("common.back_overview")}
        </Link>
        <h1 className="font-mono text-2xl md:text-3xl text-ink mt-1">{t(`${keyName}.title`)}</h1>
        <p className="text-sub text-sm mt-1 max-w-2xl">{t(`${keyName}.subtitle`)}</p>
      </div>
      <span className="pill text-accent border-accent shrink-0 hidden md:inline-flex">
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
        SHARED KERNEL
      </span>
    </section>
  );
}
