import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--qc-border)] bg-[var(--qc-surface)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="inline-flex items-center gap-2 font-heading font-extrabold text-lg text-[var(--qc-text)]">
              <span
                className="inline-block w-2 h-5 rounded-full qc-gradient-bg"
                aria-hidden="true"
              />
              <span>
                Quick<span className="qc-gradient-text">Convert</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-[var(--qc-text-secondary)] leading-relaxed max-w-sm">
              Free, privacy-first browser video-to-video converter. All processing runs
              locally on your device using FFmpeg.wasm—your videos never leave your browser.
            </p>
          </div>

          <div>
            <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[var(--qc-text-muted)]">
              Supported Formats
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-[var(--qc-text-secondary)]">
              <li>MP4 (.mp4)</li>
              <li>WebM (.webm)</li>
              <li>MOV (.mov)</li>
              <li>AVI (.avi)</li>
              <li>MKV (.mkv)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[var(--qc-text-muted)]">
              Navigation & Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--qc-text-secondary)]">
              <li>
                <Link href="/#features" className="hover:text-[var(--qc-purple)] transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-[var(--qc-purple)] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[var(--qc-purple)] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--qc-purple)] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--qc-purple)] transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--qc-border)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--qc-text-muted)]">
          <p>© 2026 QuickConvert. Local browser video conversion.</p>
          <p>No uploads • No tracking • No account required</p>
        </div>
      </div>
    </footer>
  );
}
