import React from "react";
import Link from "next/link";
import { Film } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--qc-border)] bg-[var(--qc-surface)]">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="inline-flex items-center gap-2 font-medium text-base text-[var(--qc-text)]">
              <Film className="w-4 h-4 text-[var(--qc-text-muted)]" strokeWidth={1.5} aria-hidden="true" />
              <span>QuickConvert</span>
            </div>
            <p className="mt-3 text-sm text-[var(--qc-text-secondary)] leading-relaxed max-w-sm">
              Private video converter that runs right in your browser. Your media files never leave
              your device.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium text-[var(--qc-text-muted)]">
              Supported formats
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs text-[var(--qc-text-secondary)]">
              <li>MP4 (.mp4)</li>
              <li>WebM (.webm)</li>
              <li>MOV (.mov)</li>
              <li>AVI (.avi)</li>
              <li>MKV (.mkv)</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium text-[var(--qc-text-muted)]">
              Navigation &amp; legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--qc-text-secondary)]">
              <li>
                <Link href="/#features" className="hover:text-[var(--qc-text)] transition-colors duration-150">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-[var(--qc-text)] transition-colors duration-150">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[var(--qc-text)] transition-colors duration-150">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--qc-text)] transition-colors duration-150">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--qc-text)] transition-colors duration-150">
                  Terms of service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--qc-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--qc-text-muted)]">
          <p>© 2026 QuickConvert</p>
          <p className="font-mono">No uploads · No tracking · No account required</p>
        </div>
      </div>
    </footer>
  );
}
