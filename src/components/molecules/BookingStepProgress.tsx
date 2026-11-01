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
    <div className={`w-full py-1.5 px-2 bg-black/[0.03] dark:bg-white/[0.03] rounded-2xl border border-black/5 dark:border-white/5 ${className}`}>
      <div className="flex items-center justify-between relative">
        {/* Connecting Line */}
        <div className="absolute left-6 right-6 top-3.5 -translate-y-1/2 h-[2px] bg-black/10 dark:bg-white/10 z-0">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-500 ease-out"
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
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black transition-all duration-300 shadow-sm ${
                  isCompleted
                    ? "bg-emerald-500 text-white shadow-emerald-500/20"
                    : isCurrent
                    ? "bg-gradient-to-tr from-amber-500 to-yellow-400 text-midnight ring-4 ring-amber-500/20 scale-105 font-black"
                    : "bg-white dark:bg-midnight text-carbon/40 dark:text-white/30 border border-black/10 dark:border-white/10"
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
                className={`text-[8.5px] uppercase font-black tracking-wider mt-1 transition-colors ${
                  isCurrent
                    ? "text-amber-600 dark:text-amber-400 font-black"
                    : isCompleted
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-carbon/40 dark:text-white/30"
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

