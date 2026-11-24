// src/components/atoms/RememberMeCheckbox.tsx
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
        className={`relative w-4 h-4 rounded-md flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 border ${
          checked
            ? "bg-[#18181B] border-[#18181B] text-white shadow-sm"
            : "bg-white border-[#E4E4E7] group-hover:border-[#18181B]"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "active:scale-95"}`}
      >
        <AnimatePresence initial={false}>
          {checked && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="text-white flex items-center justify-center"
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <label
        htmlFor={id}
        onClick={() => !disabled && onChange(!checked)}
        className={`text-xs font-medium text-[#52525B] group-hover:text-[#18181B] transition-colors cursor-pointer leading-tight ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {label}
      </label>
    </div>
  );
}
