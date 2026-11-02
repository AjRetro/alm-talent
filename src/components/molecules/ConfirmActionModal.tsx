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

  // Variant design tokens
  const variantConfig = {
    danger: {
      iconBg: "bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20",
      defaultIcon: <AlertTriangle className="w-5 h-5" />,
      confirmBtn: "bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/25 border-transparent",
    },
    warning: {
      iconBg: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20",
      defaultIcon: <AlertCircle className="w-5 h-5" />,
      confirmBtn: "bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-600/25 border-transparent",
    },
    info: {
      iconBg: "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20",
      defaultIcon: <Info className="w-5 h-5" />,
      confirmBtn: "bg-midnight dark:bg-white text-white dark:text-midnight hover:bg-carbon dark:hover:bg-white/90 shadow-lg shadow-midnight/20 border-transparent",
    },
    success: {
      iconBg: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20",
      defaultIcon: <CheckCircle2 className="w-5 h-5" />,
      confirmBtn: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25 border-transparent",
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
            className="fixed inset-0 bg-midnight/70 dark:bg-black/80 backdrop-blur-md"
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
            className="relative w-full max-w-md bg-white dark:bg-midnight rounded-[1.8rem] sm:rounded-[2.2rem] p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] border border-black/10 dark:border-white/10 z-10 overflow-hidden"
          >
            {/* Top Close Button */}
            <button
              onClick={busy ? undefined : onClose}
              disabled={busy}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-midnight dark:text-white flex items-center justify-center transition-colors disabled:opacity-40"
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
                  className="text-base sm:text-lg font-black text-midnight dark:text-white tracking-tight leading-snug"
                >
                  {title}
                </h3>
              </div>
            </div>

            {/* Description (Non-tech friendly explanation) */}
            <p
              id="confirm-modal-description"
              className="text-xs sm:text-sm text-carbon dark:text-white/70 leading-relaxed font-medium mb-6"
            >
              {description}
            </p>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="w-full min-h-[44px] py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/70 hover:text-midnight dark:hover:text-white bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/5 dark:border-white/5 transition-all flex items-center justify-center disabled:opacity-50 active:scale-98"
              >
                {cancelLabel}
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={busy}
                className={`w-full min-h-[44px] py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed ${variantConfig.confirmBtn}`}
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

