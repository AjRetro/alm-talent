"use client";

import React from "react";
import { Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface RememberMeCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  label?: string;
  disabled?: boolean;
}

export default function RememberMeCheckbox({
  checked,
  onChange,
  id = "remember-email-checkbox",
  label = "Remember my email on this device",
  disabled = false,
}: RememberMeCheckboxProps) {
  return (
    <div className="flex items-center gap-2.5 select-none py-1 group">
      <button
        type="button"
        id={id}
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative w-4 h-4 rounded-[5px] flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 border ${
          checked
            ? "bg-midnight dark:bg-white border-midnight dark:border-white shadow-sm"
            : "bg-white/80 dark:bg-midnight/80 border-chrome dark:border-white/20 group-hover:border-midnight/50 dark:group-hover:border-white/50"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "active:scale-95"}`}
      >
        <AnimatePresence initial={false}>
          {checked && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="text-white dark:text-midnight flex items-center justify-center"
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <label
        htmlFor={id}
        onClick={() => !disabled && onChange(!checked)}
        className={`text-xs font-semibold text-carbon/80 dark:text-white/70 group-hover:text-midnight dark:group-hover:text-white transition-colors cursor-pointer leading-tight ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {label}
      </label>
    </div>
  );
}

