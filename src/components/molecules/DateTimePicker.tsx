// src/components/molecules/DateTimePicker.tsx
"use client"

import * as React from "react"
import { format, getDaysInMonth } from "date-fns"
import { Calendar as CalendarIcon, ChevronLeft, Clock } from "lucide-react"
import { DateRange } from "react-day-picker"
import { motion, AnimatePresence } from "framer-motion"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DateTimePickerProps {
  mode?: "single" | "range"
  variant?: "standard" | "birthdate" // The magic switch prop
  showTime?: boolean
  placeholder?: string
  className?: string
  onChange?: (value: Date | DateRange | { date: Date | DateRange; time: string } | undefined) => void
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
]

export default function DateTimePicker({
  mode = "single",
  variant = "standard",
  showTime = false,
  placeholder = "Pick a date...",
  className,
  onChange,
}: DateTimePickerProps) {
  const [date, setDate] = React.useState<Date | undefined>(undefined)
  const [range, setRange] = React.useState<DateRange | undefined>(undefined)
  const [time, setTime] = React.useState<string>("12:00")
  const [isOpen, setIsOpen] = React.useState(false)

  // Sub-states specifically for the birthdate sequence flow
  const [currentView, setCurrentView] = React.useState<"year" | "month" | "day">("year")
  const [selectedYear, setSelectedYear] = React.useState<number>(2006)
  const [selectedMonth, setSelectedMonth] = React.useState<number>(0)

  // Generate birthdate window arrays
  const currentYear = new Date().getFullYear()
  const years = React.useMemo(() => {
    const list = []
    for (let y = currentYear; y >= 1940; y--) list.push(y)
    return list
  }, [currentYear])

  const daysInMonth = React.useMemo(() => {
    const total = getDaysInMonth(new Date(selectedYear, selectedMonth))
    return Array.from({ length: total }, (_, i) => i + 1)
  }, [selectedYear, selectedMonth])

  // Propagate structural shifts outward to your forms/actions
  React.useEffect(() => {
    if (!onChange) return

    const currentSelection = mode === "single" ? date : range
    if (!currentSelection) {
      onChange(undefined)
      return
    }

    if (showTime && variant === "standard") {
      onChange({ date: currentSelection, time })
    } else {
      onChange(currentSelection)
    }
  }, [date, range, time, mode, showTime, variant, onChange])

  // Reset birthdate panel step back to year configuration on entry
  React.useEffect(() => {
    if (isOpen && mode === "single" && variant === "birthdate") {
      setCurrentView("year")
    }
  }, [isOpen, mode, variant])

  const getDisplayText = () => {
    if (mode === "single" && date) {
      return `${format(date, "PPP")}${showTime && variant === "standard" ? ` at ${time}` : ""}`
    }
    if (mode === "range" && range) {
      if (range.from && range.to) return `${format(range.from, "LLL dd")} - ${format(range.to, "LLL dd, yyyy")}`
      if (range.from) return format(range.from, "PPP")
    }
    return placeholder
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-medium rounded-xl h-12 bg-white/80 border-chrome hover:bg-white focus:border-midnight focus:ring-1 focus:ring-midnight transition-all px-4 text-sm text-midnight",
              !(mode === "single" ? date : range) && "text-nickel"
            )}
          >
            <CalendarIcon className="mr-3 h-4 w-4 text-carbon" />
            <span className="truncate">{getDisplayText()}</span>
          </Button>
        </PopoverTrigger>
        
        <PopoverContent 
          className="w-auto p-5 rounded-[2rem] bg-white/95 backdrop-blur-xl border border-white/80 shadow-[0_40px_80px_-20px_rgba(11,17,33,0.15)] z-50" 
          align="start"
        >
          {/* CONDITION A: BIRTHDATE SEQUENTIAL FLOW */}
          {mode === "single" && variant === "birthdate" ? (
            <div className="flex flex-col h-[340px] w-[300px] sm:w-[320px]">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-chrome/40 text-xs font-black uppercase tracking-widest text-carbon">
                <button 
                  type="button"
                  disabled={currentView === "year"}
                  onClick={() => setCurrentView(currentView === "day" ? "month" : "year")}
                  className="flex items-center gap-1 hover:text-midnight transition-colors disabled:opacity-0"
                >
                  <ChevronLeft className="w-3 h-3" /> Back
                </button>
                <span>
                  {currentView === "year" && "Select Birth Year"}
                  {currentView === "month" && `${selectedYear}`}
                  {currentView === "day" && `${MONTHS[selectedMonth]} ${selectedYear}`}
                </span>
                <div className="w-8 h-4 opacity-0" />
              </div>

              <div className="flex-1 overflow-y-auto relative custom-scrollbar pr-1">
                <AnimatePresence mode="wait">
                  {currentView === "year" && (
                    <motion.div key="years" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="grid grid-cols-3 gap-2">
                      {years.map((y) => (
                        <button
                          key={y}
                          type="button"
                          onClick={() => { setSelectedYear(y); setCurrentView("month"); }}
                          className={cn("py-3 rounded-xl text-sm font-bold transition-all", selectedYear === y ? "bg-midnight text-white shadow-md" : "bg-frost hover:bg-chrome/30 text-midnight")}
                        >
                          {y}
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {currentView === "month" && (
                    <motion.div key="months" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="grid grid-cols-3 gap-2 pt-2">
                      {MONTHS.map((m, idx) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => { setSelectedMonth(idx); setCurrentView("day"); }}
                          className={cn("py-4 rounded-xl text-sm font-bold transition-all", selectedMonth === idx && date?.getFullYear() === selectedYear ? "bg-midnight text-white shadow-md" : "bg-frost hover:bg-chrome/30 text-midnight")}
                        >
                          {m}
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {currentView === "day" && (
                    <motion.div key="days" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-5 gap-2 pt-1">
                      {daysInMonth.map((d) => {
                        const isSelected = date?.getDate() === d && date?.getMonth() === selectedMonth && date?.getFullYear() === selectedYear
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => { setDate(new Date(selectedYear, selectedMonth, d)); setIsOpen(false); }}
                            className={cn("aspect-square flex items-center justify-center rounded-xl text-sm font-bold transition-all", isSelected ? "bg-midnight text-white shadow-md" : "bg-frost hover:bg-chrome/30 text-midnight")}
                          >
                            {d}
                          </button>
                        )
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            /* CONDITION B: STANDARD CALENDAR FLOW (Handles Single Standard Dates & Ranges) */
            <div className="flex flex-col">
              <Calendar
                mode={mode as any}
                selected={(mode === "single" ? date : range) as any}
                onSelect={(val: any) => {
                  if (mode === "single") {
                    setDate(val)
                    if (!showTime) setIsOpen(false)
                  } else {
                    setRange(val)
                  }
                }}
                numberOfMonths={mode === "range" ? 2 : 1}
                className="p-0"
              />

              {/* Time Configuration Addon Footer Component (Only applies to standard single views) */}
              {showTime && mode === "single" && date && (
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-chrome/50 animate-in fade-in duration-300 w-[252px]">
                  <div className="flex items-center gap-2 text-xs font-bold text-carbon uppercase tracking-wider">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Event Time</span>
                  </div>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="bg-frost border border-chrome rounded-lg px-3 py-1.5 text-sm font-bold text-midnight outline-none focus:border-midnight focus:ring-1 focus:ring-midnight transition-all"
                  />
                </div>
              )}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}