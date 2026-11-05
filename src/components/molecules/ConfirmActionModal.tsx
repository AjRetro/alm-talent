"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, AlertCircle, Info, CheckCircle2, Loader2, X } from "lucide-react";

export interface ConfirmActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "info" | "success";
  icon?: React.ReactNode;
  isLoading?: boolean;
}

export function ConfirmActionModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  icon,
  isLoading = false,
}: ConfirmActionModalProps) {
  const [internalLoading, setInternalLoading] = useState(false);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading && !internalLoading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, internalLoading, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const busy = isLoading || internalLoading;

  const handleConfirm = async () => {
    if (busy) return;
    try {
      setInternalLoading(true);
      await onConfirm();
      onClose();
    } finally {
      setInternalLoading(false);
    }
  };

  // 4-Color Luxury Variant tokens
  const variantConfig = {
    danger: {
      iconBg: "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900/50",
      defaultIcon: <AlertTriangle className="w-5 h-5" />,
      confirmBtn: "bg-danger hover:bg-red-600 text-white shadow-lg shadow-red-500/25 border-transparent",
    },
    warning: {
      iconBg: "bg-slate-100 text-slate-800 border-border dark:bg-slate-800/80 dark:text-slate-200 dark:border-slate-700",
      defaultIcon: <AlertCircle className="w-5 h-5" />,
      confirmBtn: "bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/25 border-transparent",
    },
    info: {
      iconBg: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/50",
      defaultIcon: <Info className="w-5 h-5" />,
      confirmBtn: "bg-brand hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20 border-transparent",
    },
    success: {
      iconBg: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/50",
      defaultIcon: <CheckCircle2 className="w-5 h-5" />,
      confirmBtn: "bg-brand hover:bg-blue-600 text-white shadow-lg shadow-blue-500/25 border-transparent",
    },
  }[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={busy ? undefined : onClose}
            className="fixed inset-0 bg-charcoal/70 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            aria-describedby="confirm-modal-description"
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 320 }}
            className="relative w-full max-w-md bg-surface rounded-[1.8rem] sm:rounded-[2.2rem] p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(30,64,175,0.18)] border border-border z-10 overflow-hidden"
          >
            {/* Top Close Button */}
            <button
              onClick={busy ? undefined : onClose}
              disabled={busy}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/60 text-charcoal flex items-center justify-center transition-colors disabled:opacity-40"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon + Title Block */}
            <div className="flex items-start gap-4 mb-4 pr-6">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 shadow-sm ${variantConfig.iconBg}`}
              >
                {icon || variantConfig.defaultIcon}
              </div>
              <div className="min-w-0 pt-0.5">
                <h3
                  id="confirm-modal-title"
                  className="font-heading text-base sm:text-lg font-bold text-charcoal tracking-tight leading-snug"
                >
                  {title}
                </h3>
              </div>
            </div>

            {/* Description */}
            <p
              id="confirm-modal-description"
              className="text-xs sm:text-sm text-charcoal-muted leading-relaxed font-medium mb-6"
            >
              {description}
            </p>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="w-full min-h-[44px] py-3 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest text-charcoal-muted hover:text-charcoal bg-slate-100 hover:bg-slate-200/60 border border-border transition-all flex items-center justify-center disabled:opacity-50 active:scale-98"
              >
                {cancelLabel}
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={busy}
                className={`w-full min-h-[44px] py-3 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed ${variantConfig.confirmBtn}`}
              >
                {busy ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Please wait...</span>
                  </>
                ) : (
                  <span>{confirmLabel}</span>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
