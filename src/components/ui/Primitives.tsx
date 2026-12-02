"use client";

import React, { useId, useState } from "react";
import { ChevronDown, AlertCircle, AlertTriangle, Info, CheckCircle2 } from "lucide-react";

/* ==========================================================================
   Button Primitive
   ========================================================================== */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-[background-color,border-color,color,transform] duration-150 ease-[var(--qc-ease)] cursor-pointer touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[var(--qc-primary-bg)] hover:bg-[var(--qc-primary-hover)] text-[var(--qc-primary-text)] shadow-[var(--qc-shadow-sm)]",
    secondary:
      "bg-[var(--qc-surface-muted)] hover:bg-[var(--qc-border-strong)] text-[var(--qc-text)] border border-[var(--qc-border)]",
    outline:
      "bg-transparent hover:bg-[var(--qc-surface-muted)] text-[var(--qc-text)] border border-[var(--qc-border-strong)]",
    ghost: "bg-transparent hover:bg-[var(--qc-surface-muted)] text-[var(--qc-text-secondary)]",
    danger:
      "bg-[var(--qc-error)] hover:opacity-90 text-white",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "text-xs px-3 h-8",
    md: "text-sm px-4 h-10",
    lg: "text-sm px-5 h-11",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* ==========================================================================
   Card Primitive
   ========================================================================== */
export function Card({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl bg-[var(--qc-surface)] border border-[var(--qc-border)] shadow-[var(--qc-shadow-sm)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

/* ==========================================================================
   Badge Primitive
   ========================================================================== */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "accent" | "success" | "warning" | "error" | "info";
}

export function Badge({
  tone = "neutral",
  className = "",
  children,
  ...props
}: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
    neutral:
      "bg-[var(--qc-surface-muted)] text-[var(--qc-text-secondary)] border border-[var(--qc-border)]",
    accent:
      "bg-[var(--qc-accent-soft)] text-[var(--qc-accent-text)] border border-[var(--qc-accent)]/25",
    success:
      "bg-[var(--qc-success-bg)] text-[var(--qc-success)] border border-[var(--qc-success-border)]",
    warning:
      "bg-[var(--qc-warning-bg)] text-[var(--qc-warning)] border border-[var(--qc-warning-border)]",
    error:
      "bg-[var(--qc-error-bg)] text-[var(--qc-error)] border border-[var(--qc-error-border)]",
    info:
      "bg-[var(--qc-info-bg)] text-[var(--qc-info)] border border-[var(--qc-info-border)]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-mono leading-5 tabular-nums ${tones[tone]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

/* ==========================================================================
   Alert Primitive
   ========================================================================== */
export interface AlertProps {
  tone: "info" | "warning" | "error" | "success";
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function Alert({
  tone,
  title,
  description,
  actions,
  className = "",
}: AlertProps) {
  const styles: Record<AlertProps["tone"], string> = {
    info: "bg-[var(--qc-info-bg)] border-[var(--qc-info-border)] text-[var(--qc-text)]",
    warning: "bg-[var(--qc-warning-bg)] border-[var(--qc-warning-border)] text-[var(--qc-text)]",
    error: "bg-[var(--qc-error-bg)] border-[var(--qc-error-border)] text-[var(--qc-text)]",
    success: "bg-[var(--qc-success-bg)] border-[var(--qc-success-border)] text-[var(--qc-text)]",
  };

  const icons: Record<AlertProps["tone"], React.ReactNode> = {
    info: <Info className="w-4 h-4 text-[var(--qc-info)] shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />,
    warning: <AlertTriangle className="w-4 h-4 text-[var(--qc-warning)] shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />,
    error: <AlertCircle className="w-4 h-4 text-[var(--qc-error)] shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />,
    success: <CheckCircle2 className="w-4 h-4 text-[var(--qc-success)] shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />,
  };

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border p-4 flex items-start gap-3 ${styles[tone]} ${className}`}
    >
      {icons[tone]}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">{title}</p>
        {description && (
          <p className="text-sm text-[var(--qc-text-secondary)] mt-1 leading-relaxed">
            {description}
          </p>
        )}
        {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

/* ==========================================================================
   ProgressBar Primitive (Supports real percentage OR indeterminate)
   ========================================================================== */
export function ProgressBar({
  value,
  label,
}: {
  value: number | null;
  label: string;
}) {
  const isIndeterminate = value === null || Number.isNaN(value);
  const clamped = isIndeterminate ? 0 : Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={isIndeterminate ? undefined : clamped}
      className="w-full h-2 rounded-full bg-[var(--qc-surface-muted)] border border-[var(--qc-border)] overflow-hidden"
    >
      {isIndeterminate ? (
        <div
          className="h-full w-1/3 rounded-full bg-[var(--qc-accent)]/60"
          style={{ transform: "translateX(100%)" }}
        />
      ) : (
        <div
          className="h-full w-full rounded-full bg-[var(--qc-accent)] origin-left transition-transform duration-300 ease-[var(--qc-ease)]"
          style={{ transform: `scaleX(${clamped / 100})` }}
        />
      )}
    </div>
  );
}

/* ==========================================================================
   Collapsible / Accordion Primitive
   ========================================================================== */
export function Collapsible({
  title,
  subtitle,
  badge,
  defaultOpen = false,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div
      className={`rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface)] overflow-hidden ${className}`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--qc-surface-muted)]/60 transition-colors duration-150 cursor-pointer"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-[var(--qc-text)]">
              {title}
            </span>
            {badge}
          </div>
          {subtitle && (
            <p className="text-xs text-[var(--qc-text-muted)] mt-0.5">{subtitle}</p>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[var(--qc-text-muted)] shrink-0 transition-transform duration-200 ease-[var(--qc-ease)] ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div id={panelId} className="px-4 pb-4 pt-3 border-t border-[var(--qc-border)]">
          {children}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   Select & Field Label Primitives
   ========================================================================== */
export function FieldLabel({
  htmlFor,
  label,
  hint,
}: {
  htmlFor: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium text-[var(--qc-text-secondary)]"
      >
        {label}
      </label>
      {hint && <span className="text-xs font-mono tabular-nums text-[var(--qc-text-muted)]">{hint}</span>}
    </div>
  );
}

export function SelectControl({
  id,
  value,
  onChange,
  disabled,
  children,
  className = "",
}: {
  id: string;
  value: string | number;
  onChange: (value: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <select
      id={id}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-lg border border-[var(--qc-border-strong)] bg-[var(--qc-surface)] px-3 h-10 text-sm text-[var(--qc-text)] focus:border-[var(--qc-accent)] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </select>
  );
}
