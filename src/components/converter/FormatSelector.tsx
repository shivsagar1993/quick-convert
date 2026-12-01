"use client";

import React from "react";
import { Check } from "lucide-react";
import type { VideoFormat } from "@/types/converter";
import { FORMAT_LIST } from "@/lib/format-matrix";
import { Badge } from "@/components/ui/Primitives";

export function FormatSelector({
  sourceFormat,
  selectedFormat,
  onSelectFormat,
  disabled,
}: {
  sourceFormat: VideoFormat;
  selectedFormat: VideoFormat;
  onSelectFormat: (format: VideoFormat) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <h3 className="font-heading font-bold text-base text-[var(--qc-text)]">
          1. Choose Output Format
        </h3>
        <span className="text-xs text-[var(--qc-text-muted)]">
          Same-format conversion is disabled
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Output video format"
        className="grid grid-cols-2 sm:grid-cols-5 gap-3"
      >
        {FORMAT_LIST.map((fmt) => {
          const isOriginal = fmt.id === sourceFormat;
          const isSelected = fmt.id === selectedFormat && !isOriginal;

          return (
            <button
              key={fmt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isOriginal || disabled}
              onClick={() => onSelectFormat(fmt.id)}
              className={`relative text-left rounded-xl p-3.5 min-h-[44px] border transition-all duration-150 cursor-pointer touch-manipulation active:scale-[0.98] disabled:cursor-not-allowed ${
                isOriginal
                  ? "bg-[var(--qc-surface-muted)]/70 border-[var(--qc-border)] opacity-60"
                  : isSelected
                  ? "bg-[var(--qc-purple-soft)] border-[var(--qc-purple)] shadow-sm ring-1 ring-[var(--qc-purple)]"
                  : "bg-[var(--qc-surface)] border-[var(--qc-border)] hover:border-[var(--qc-purple)]/50"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-heading font-bold text-base text-[var(--qc-text)]">
                  {fmt.label}
                </span>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-[var(--qc-purple)] text-white flex items-center justify-center">
                    <Check className="w-3 h-3" aria-hidden="true" />
                  </span>
                )}
              </div>

              <p className="mt-1 text-[11px] text-[var(--qc-text-secondary)] leading-snug line-clamp-2">
                {fmt.description}
              </p>

              {isOriginal && (
                <div className="mt-2">
                  <Badge tone="neutral">Original Format</Badge>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
