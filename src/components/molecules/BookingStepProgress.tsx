"use client";

import React from "react";
import { Check, Sparkles, Calendar, ShieldCheck, FileText } from "lucide-react";

interface BookingStepProgressProps {
  currentStep: 1 | 2 | 3;
  className?: string;
}

export function BookingStepProgress({ currentStep, className = "" }: BookingStepProgressProps) {
  const steps = [
    { number: 1, label: "Event Details", icon: Calendar },
    { number: 2, label: "Review Draft", icon: FileText },
    { number: 3, label: "Escrow & Confirm", icon: ShieldCheck },
  ];

  return (
    <div className={`w-full py-1.5 px-2 bg-slate-100 dark:bg-white/[0.03] rounded-2xl border border-border/50 dark:border-white/10 ${className}`}>
      <div className="flex items-center justify-between relative">
        {/* Connecting Line */}
        <div className="absolute left-6 right-6 top-3.5 -translate-y-1/2 h-[2px] bg-slate-100/60 dark:bg-white/10 z-0">
          <div
            className="h-full bg-brand transition-all duration-500 ease-out"
            style={{
              width: currentStep === 1 ? "0%" : currentStep === 2 ? "50%" : "100%",
            }}
          />
        </div>

        {/* Steps */}
        {steps.map((step) => {
          const isCompleted = step.number < currentStep || (currentStep === 3 && step.number === 3);
          const isCurrent = step.number === currentStep;

          return (
            <div key={step.number} className="flex flex-col items-center relative z-10">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300 shadow-sm ${
                  isCompleted
                    ? "bg-brand text-white shadow-blue-500/20"
                    : isCurrent
                    ? "bg-charcoal text-white ring-4 ring-blue-500/25 scale-105 font-bold"
                    : "bg-surface dark:bg-charcoal text-charcoal/40 dark:text-white/40 border border-border dark:border-white/10"
                }`}
              >
                {isCompleted ? (
                  currentStep === 3 && step.number === 3 ? (
                    <Sparkles size={12} className="text-white" />
                  ) : (
                    <Check size={12} className="stroke-[3]" />
                  )
                ) : (
                  step.number
                )}
              </div>
              <span
                className={`text-[8.5px] uppercase font-bold tracking-wider mt-1 transition-colors ${
                  isCurrent
                    ? "text-charcoal dark:text-white font-extrabold"
                    : isCompleted
                    ? "text-brand font-bold"
                    : "text-charcoal/40 dark:text-white/40"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
