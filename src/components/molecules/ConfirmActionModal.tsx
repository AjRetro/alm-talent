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

  // Monochromatic Luxury Variant tokens (White, Sterling Grey, Obsidian Graphite)
  const variantConfig = {
    danger: {
      iconBg: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]",
      defaultIcon: <AlertTriangle className="w-5 h-5" />,
      confirmBtn: "bg-[#18181B] dark:bg-[#FAFAFA] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] text-white dark:text-[#18181B] shadow-[0_4px_14px_rgba(24,24,27,0.18)] border-transparent",
    },
    warning: {
      iconBg: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]",
      defaultIcon: <AlertCircle className="w-5 h-5" />,
      confirmBtn: "bg-[#18181B] dark:bg-[#FAFAFA] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] text-white dark:text-[#18181B] shadow-[0_4px_14px_rgba(24,24,27,0.18)] border-transparent",
    },
    info: {
      iconBg: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]",
      defaultIcon: <Info className="w-5 h-5" />,
      confirmBtn: "bg-[#18181B] dark:bg-[#FAFAFA] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] text-white dark:text-[#18181B] shadow-[0_4px_14px_rgba(24,24,27,0.18)] border-transparent",
    },
    success: {
      iconBg: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]",
      defaultIcon: <CheckCircle2 className="w-5 h-5" />,
      confirmBtn: "bg-[#18181B] dark:bg-[#FAFAFA] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] text-white dark:text-[#18181B] shadow-[0_4px_14px_rgba(24,24,27,0.18)] border-transparent",
    },
  }[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <div data-lenis-prevent className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={busy ? undefined : onClose}
            className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-md"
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
            className="relative w-full max-w-md bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] rounded-[1.8rem] sm:rounded-[2.2rem] p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(24,24,27,0.12)] border border-[#E4E4E7] dark:border-[#27272A] z-10 overflow-hidden"
          >
            {/* Top Close Button */}
            <button
              onClick={busy ? undefined : onClose}
              disabled={busy}
              className="absolute top-5 right-5 w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center transition-colors disabled:opacity-40"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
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
                  className="font-heading text-base sm:text-lg font-bold text-[#18181B] dark:text-[#FAFAFA] tracking-tight leading-snug"
                >
                  {title}
                </h3>
              </div>
            </div>

            {/* Description */}
            <p
              id="confirm-modal-description"
              className="text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed font-medium mb-6"
            >
              {description}
            </p>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="w-full min-h-[44px] py-3 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] transition-all flex items-center justify-center disabled:opacity-50 active:scale-98"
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
