import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  showWord?: boolean;
  tone?: "ink" | "light";
};

export function BrandGlyph({ className }: { className?: string }) {
  return (
    <Image
      src="/xend-icon.jpg"
      alt="XEND"
      width={64}
      height={64}
      priority
      className={cn("h-8 w-8 rounded-xl object-cover", className)}
    />
  );
}

export function BrandMark({ className, showWord = true, tone = "ink" }: BrandMarkProps) {
  const text = tone === "ink" ? "text-foreground" : "text-white";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandGlyph className="h-9 w-9 rounded-[11px]" />
      {showWord ? (
        <span className={cn("font-display text-[13.5px] font-bold uppercase leading-none tracking-[0.08em]", text)}>
          XEND
        </span>
      ) : null}
    </span>
  );
}
