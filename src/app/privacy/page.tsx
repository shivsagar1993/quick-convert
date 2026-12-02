import React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/Primitives";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-6">
          <div>
            <Link
              href="/"
              className="text-xs font-medium text-[var(--qc-accent-text)] hover:underline"
            >
              ← Back to QuickConvert
            </Link>
            <h1 className="mt-3 font-medium text-2xl sm:text-3xl tracking-[-0.02em] text-[var(--qc-text)]">
              Privacy policy
            </h1>
            <p className="mt-1 text-sm text-[var(--qc-text-muted)]">
              Effective Date: November 30, 2026
            </p>
          </div>

          <Card className="p-6 sm:p-8 space-y-5 text-sm text-[var(--qc-text-secondary)] leading-relaxed">
            <section>
              <h2 className="font-heading font-bold text-base text-[var(--qc-text)] mb-2">
                1. 100% Local Browser Processing
              </h2>
              <p>
                QuickConvert processes all video files entirely inside your web browser using
                FFmpeg.wasm. Your video files are never uploaded to any conversion server,
                cloud bucket, or third-party service.
              </p>
            </section>

            <section>
              <h2 className="font-heading font-bold text-base text-[var(--qc-text)] mb-2">
                2. Zero Analytics, Tracking, or Accounts
              </h2>
              <p>
                At launch, QuickConvert does not use Google Analytics, tracking cookies,
                advertising scripts, user accounts, or server-side conversion history. We only
                store your light/dark theme preference locally in your browser&apos;s{" "}
                <code>localStorage</code>.
              </p>
            </section>

            <section>
              <h2 className="font-heading font-bold text-base text-[var(--qc-text)] mb-2">
                3. Temporary Memory & Cleanup
              </h2>
              <p>
                Source and converted video data exist only in your browser&apos;s temporary
                memory while the tab remains open. Virtual files and object URLs are
                automatically cleaned up on cancellation, reset, reload, or closing the tab.
              </p>
            </section>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
