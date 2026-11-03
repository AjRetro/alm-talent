"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, User, X, ChevronDown, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { type RememberedAccount } from "@/hooks/useRememberedEmails";

interface RememberedEmailInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelectAccount: (account: RememberedAccount) => void;
  rememberedAccounts: RememberedAccount[];
  onRemoveAccount: (email: string) => void;
  passwordInputRef?: React.RefObject<HTMLInputElement | null>;
  name?: string;
  id?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export default function RememberedEmailInput({
  value,
  onChange,
  onSelectAccount,
  rememberedAccounts,
  onRemoveAccount,
  passwordInputRef,
  name = "email",
  id = "email",
  required = true,
  placeholder = "name@company.com or username",
  className = "",
  disabled = false,
}: RememberedEmailInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter accounts based on typed query
  const filteredAccounts = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return rememberedAccounts;
    return rememberedAccounts.filter((acc) => acc.email.toLowerCase().includes(q));
  }, [value, rememberedAccounts]);

  // Click-outside listener to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Select account handler: fills email, closes dropdown, jumps focus to password
  const handleSelect = useCallback(
    (account: RememberedAccount) => {
      onSelectAccount(account);
      setIsOpen(false);
      setHighlightedIndex(-1);

      // Fast focus jump to password field for fast demo switching
      if (passwordInputRef?.current) {
        requestAnimationFrame(() => {
          passwordInputRef.current?.focus();
          passwordInputRef.current?.select();
        });
      }
    },
    [onSelectAccount, passwordInputRef]
  );

  // Keyboard navigation state machine
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (!isOpen) {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && filteredAccounts.length > 0) {
        e.preventDefault();
        setIsOpen(true);
        setHighlightedIndex(0);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % filteredAccounts.length);
        break;

      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev - 1 + filteredAccounts.length) % filteredAccounts.length);
        break;

      case "Enter":
        if (highlightedIndex >= 0 && highlightedIndex < filteredAccounts.length) {
          e.preventDefault(); // Prevent accidental form submit while selecting
          handleSelect(filteredAccounts[highlightedIndex]);
        }
        break;

      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;

      case "Tab":
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;

      default:
        break;
    }
  };

  // Helper to determine role badge styling
  const getRoleBadge = (email: string, roleHint?: string) => {
    const raw = (roleHint || "").toUpperCase();
    const cleanEmail = email.toLowerCase();

    if (raw === "CEO" || cleanEmail.startsWith("ceo")) {
      return { label: "CEO", class: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" };
    }
    if (raw === "FINANCE_ADMIN" || raw === "FINANCE" || cleanEmail.startsWith("finance")) {
      return { label: "FINANCE", class: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" };
    }
    if (raw === "COMMS_ADMIN" || raw === "COMMS" || cleanEmail.startsWith("comms")) {
      return { label: "COMMS", class: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20" };
    }
    if (raw === "TALENT" || cleanEmail.startsWith("talent")) {
      return { label: "TALENT", class: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20" };
    }
    return { label: "CLIENT", class: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" };
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          required={required}
          disabled={disabled}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(e) => {
            onChange(e.target.value.toLowerCase());
            if (!isOpen && rememberedAccounts.length > 0) {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            if (filteredAccounts.length > 0) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls="saved-emails-dropdown"
          className={`!bg-white border-chrome focus:border-midnight transition-colors h-11 sm:h-10 text-base sm:text-sm rounded-xl lowercase pr-9 ${className}`}
        />

        {/* Dropdown Indicator Icon */}
        {rememberedAccounts.length > 0 && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Toggle saved accounts list"
            onClick={() => {
              if (!disabled) {
                setIsOpen(!isOpen);
                inputRef.current?.focus();
              }
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-nickel hover:text-midnight dark:hover:text-white p-1 rounded-md transition-colors cursor-pointer"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? "rotate-180 text-midnight" : ""}`} />
          </button>
        )}
      </div>

      {/* Floating Interactive Saved-Email Dropdown */}
      <AnimatePresence>
        {isOpen && filteredAccounts.length > 0 && (
          <motion.div
            id="saved-emails-dropdown"
            role="listbox"
            aria-label="Saved accounts on this device"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-white/95 dark:bg-midnight/95 backdrop-blur-xl border border-chrome/80 dark:border-white/10 rounded-2xl shadow-[0_16px_36px_-6px_rgba(0,0,0,0.18)] dark:shadow-[0_20px_40px_rgba(0,0,0,0.4)] overflow-hidden py-1.5"
          >
            <div className="px-3.5 py-1.5 flex items-center justify-between border-b border-chrome/40 dark:border-white/5 mb-1">
              <span className="text-[9px] font-black uppercase tracking-wider text-carbon/60 dark:text-white/40 flex items-center gap-1.5">
                <Clock className="w-2.5 h-2.5 text-blue-500" /> Saved Accounts
              </span>
              <span className="text-[9px] font-medium text-nickel dark:text-white/40">
                1-tap auto-fill
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-chrome/20 dark:divide-white/5">
              {filteredAccounts.map((account, index) => {
                const isHighlighted = highlightedIndex === index;
                const badge = getRoleBadge(account.email, account.roleHint);

                return (
                  <div
                    key={account.email}
                    role="option"
                    aria-selected={isHighlighted}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => handleSelect(account)}
                    className={`flex items-center justify-between px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors group select-none ${
                      isHighlighted
                        ? "bg-frost dark:bg-white/10 text-midnight dark:text-frost font-bold"
                        : "bg-transparent hover:bg-frost/60 dark:hover:bg-white/5 text-midnight/90 dark:text-white/90"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <div className="w-7 h-7 rounded-full bg-midnight/5 dark:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-center text-carbon dark:text-white shrink-0 group-hover:scale-105 transition-transform">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate leading-tight flex items-center gap-2">
                          <span className="truncate">{account.email}</span>
                          <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0 ${badge.class}`}>
                            {badge.label}
                          </span>
                        </div>
                        {account.displayName && (
                          <p className="text-[10px] text-nickel dark:text-white/50 truncate leading-tight mt-0.5 font-normal">
                            {account.displayName}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Delete Saved Email Button (×) with Event Bubbling Isolation */}
                    <button
                      type="button"
                      aria-label={`Remove ${account.email} from saved list`}
                      title="Remove saved email"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        onRemoveAccount(account.email);
                        // If that was the last item, close dropdown
                        if (filteredAccounts.length <= 1) {
                          setIsOpen(false);
                        }
                      }}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-nickel hover:text-rose-500 hover:bg-rose-500/10 dark:hover:bg-rose-500/20 transition-all shrink-0 ml-2"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
