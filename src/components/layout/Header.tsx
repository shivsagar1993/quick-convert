"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Film, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/ui/ThemeProvider";
import { Button } from "@/components/ui/Primitives";

export function Header({ onConvertNow }: { onConvertNow?: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/#features", label: "Features" },
    { href: "/#how-it-works", label: "How it works" },
    { href: "/#faq", label: "FAQ" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--qc-border)] bg-[var(--qc-bg)]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-medium text-base text-[var(--qc-text)]"
          aria-label="QuickConvert Home"
        >
          <Film className="w-4 h-4 text-[var(--qc-text-muted)]" strokeWidth={1.5} aria-hidden="true" />
          <span>QuickConvert</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-[var(--qc-text-secondary)] hover:text-[var(--qc-text)] transition-colors duration-150"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[var(--qc-border)] bg-[var(--qc-surface)] hover:bg-[var(--qc-surface-muted)] text-[var(--qc-text-secondary)] transition-colors duration-150 cursor-pointer"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>

          {onConvertNow ? (
            <Button size="sm" onClick={onConvertNow} className="hidden sm:inline-flex">
              Convert video
            </Button>
          ) : (
            <Link
              href="/#converter"
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[var(--qc-primary-bg)] hover:bg-[var(--qc-primary-hover)] text-[var(--qc-primary-text)] font-medium text-xs h-8 px-3.5 transition-colors duration-150"
            >
              Convert video
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[var(--qc-border)] text-[var(--qc-text-secondary)] hover:bg-[var(--qc-surface-muted)] transition-colors duration-150 cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--qc-border)] bg-[var(--qc-surface)] px-6 py-4 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm text-[var(--qc-text-secondary)] hover:text-[var(--qc-text)]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2">
            {onConvertNow ? (
              <Button
                size="sm"
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  onConvertNow();
                }}
              >
                Convert video
              </Button>
            ) : (
              <Link
                href="/#converter"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-lg bg-[var(--qc-primary-bg)] text-[var(--qc-primary-text)] font-medium text-xs h-9 px-4"
              >
                Convert video
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
