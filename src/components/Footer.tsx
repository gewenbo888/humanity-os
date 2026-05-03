"use client";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export default function Footer() {
  const { t } = useI18n();
  const { state } = useStore();
  return (
    <footer className="border-t border-edge bg-bg/80 mt-8">
      <div className="px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-[10px] uppercase tracking-[0.18em] text-sub">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          {t("footer.kernel_status")} · ONLINE
        </div>
        <div>
          {t("footer.build")} <span className="num text-ink">0.1.0</span>
        </div>
        <div>
          {t("common.tick")} <span className="num text-ink">{state.world.tick}</span> · Y
          <span className="num text-ink">{state.world.year}</span>
        </div>
        <div className="text-right">{t("footer.credit")} · {t("footer.license")}</div>
      </div>
    </footer>
  );
}
