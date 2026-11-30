"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/ui/ThemeProvider";
import { Button } from "@/components/ui/Primitives";

export function Header({ onConvertNow }: { onConvertNow?: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/#features", label: "Features" },
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/#faq", label: "FAQ" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--qc-border)] bg-[var(--qc-surface)]/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Text-based QuickConvert logo with small gradient accent */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-heading font-extrabold text-xl tracking-tight text-[var(--qc-text)]"
          aria-label="QuickConvert Home"
        >
          <span
            className="inline-block w-2.5 h-6 rounded-full qc-gradient-bg"
            aria-hidden="true"
          />
          <span>
            Quick<span className="qc-gradient-text">Convert</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--qc-text-secondary)] hover:text-[var(--qc-purple)] transition-colors"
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
            className="p-2 rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface)] hover:bg-[var(--qc-surface-muted)] text-[var(--qc-text-secondary)] transition-colors cursor-pointer"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {onConvertNow ? (
            <Button size="sm" onClick={onConvertNow} className="hidden sm:inline-flex">
              Convert Now
            </Button>
          ) : (
            <Link
              href="/#converter"
              className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[var(--qc-purple)] hover:bg-[var(--qc-purple-hover)] text-white font-heading font-semibold text-xs px-3.5 py-2 transition-colors"
            >
              Convert Now
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-xl border border-[var(--qc-border)] text-[var(--qc-text-secondary)] hover:bg-[var(--qc-surface-muted)] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--qc-border)] bg-[var(--qc-surface)] px-4 py-3 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-[var(--qc-text-secondary)] hover:text-[var(--qc-purple)]"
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
                Convert Now
              </Button>
            ) : (
              <Link
                href="/#converter"
                onClick={() => setMobileOpen(false)}
                className="block text-center rounded-xl bg-[var(--qc-purple)] text-white font-heading font-semibold text-xs px-4 py-2.5"
              >
                Convert Now
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
