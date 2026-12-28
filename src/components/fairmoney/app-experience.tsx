"use client";

import React from "react";
import { Download, X } from "lucide-react";
import { BrandGlyph } from "@/components/fairmoney/brand";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export function AppExperience({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = React.useState(false);
  const [showInstall, setShowInstall] = React.useState(false);
  const [ios, setIos] = React.useState(false);
  const [installEvent, setInstallEvent] = React.useState<InstallPromptEvent | null>(null);
  const [standalone, setStandalone] = React.useState(true);

  React.useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setStandalone(isStandalone);
    setIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    if (!sessionStorage.getItem("xend-splash-seen")) {
      setShowSplash(true);
      sessionStorage.setItem("xend-splash-seen", "1");
      const timer = window.setTimeout(() => setShowSplash(false), 1500);
      return () => window.clearTimeout(timer);
    }
  }, []);

  React.useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  async function install() {
    if (installEvent) {
      await installEvent.prompt();
      await installEvent.userChoice;
      setInstallEvent(null);
      return;
    }
    setShowInstall(true);
  }

  return (
    <>
      {children}
      {!standalone && !showSplash ? (
        <button
          type="button"
          onClick={install}
          className="fixed bottom-24 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#f4c400] px-4 py-3 text-sm font-semibold text-[#111820] shadow-xl"
        >
          <Download className="h-4 w-4" /> Install XEND
        </button>
      ) : null}
      {showInstall ? (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-3 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#111820] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BrandGlyph className="h-10 w-10 rounded-xl" />
                <div><p className="font-semibold">Install XEND</p><p className="text-xs text-white/50">Add the app to your device</p></div>
              </div>
              <button type="button" onClick={() => setShowInstall(false)} aria-label="Close" className="rounded-full p-2 text-white/60 hover:bg-white/10"><X size={18}/></button>
            </div>
            {ios ? (
              <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-white/80">
                <li>Open this page in Safari.</li>
                <li>Tap the Share button at the bottom of Safari.</li>
                <li>Choose <strong className="text-white">Add to Home Screen</strong>.</li>
                <li>Tap <strong className="text-white">Add</strong>. XEND will appear with your other apps.</li>
              </ol>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-white/80">Open your browser menu and choose <strong className="text-white">Install app</strong> or <strong className="text-white">Add to Home screen</strong>.</p>
            )}
            <button type="button" onClick={() => setShowInstall(false)} className="mt-6 w-full rounded-xl bg-[#f4c400] px-4 py-3 text-sm font-semibold text-[#111820]">Got it</button>
          </div>
        </div>
      ) : null}
      {showSplash ? (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#111820] text-white">
          <div className="flex flex-col items-center">
            <BrandGlyph className="h-24 w-24 animate-[xend-mark_1.5s_ease-in-out_infinite] rounded-[28px] shadow-[0_0_70px_rgba(244,196,0,0.18)]" />
            <p className="mt-5 font-display text-2xl font-bold tracking-[0.22em]">XEND</p>
            <div className="mt-7 h-1 w-32 overflow-hidden rounded-full bg-white/15">
              <div className="h-full w-1/2 animate-[xend-loading_1.1s_ease-in-out_infinite] rounded-full bg-[#f4c400]" />
            </div>
          </div>
          <style jsx>{`@keyframes xend-loading { 0% { transform: translateX(-110%); } 100% { transform: translateX(210%); } } @keyframes xend-mark { 0%, 100% { transform: scale(1) rotate(0deg); } 50% { transform: scale(1.045) rotate(-2deg); } }`}</style>
        </div>
      ) : null}
    </>
  );
}
