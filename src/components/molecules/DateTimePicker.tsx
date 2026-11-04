// src/components/molecules/DateTimePicker.tsx
"use client"

import * as React from "react"
import { format, getDaysInMonth, differenceInDays, startOfToday } from "date-fns"
import { Calendar as CalendarIcon, ChevronLeft, Clock } from "lucide-react"
import { DateRange } from "react-day-picker"
import { motion, AnimatePresence } from "framer-motion"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface DateTimePickerProps {
  mode?: "single" | "range"
  variant?: "standard" | "birthdate"
  disablePastDates?: boolean
  showTime?: boolean
  placeholder?: string
  className?: string
  onChange?: (value: Date | DateRange | { date: Date | DateRange; time: string } | undefined) => void
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export default function DateTimePicker({
  mode = "single",
  variant = "standard",
  disablePastDates = true,
  showTime = false,
  placeholder = "Pick a date...",
  className,
  onChange,
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  // --- CONFIRMED STATE ---
  const [date, setDate] = React.useState<Date | undefined>(undefined)
  const [range, setRange] = React.useState<DateRange | undefined>(undefined)
  const [time, setTime] = React.useState<string>("12:00")

  // --- INTERNAL POPOVER STATE (Prevents auto-closing) ---
  const [tempRange, setTempRange] = React.useState<DateRange | undefined>(undefined)

  // Sync temp state when popover opens
  React.useEffect(() => {
    if (isOpen) {
      setTempRange(range)
    }
  }, [isOpen, range])

  // Birthdate specific states
  const [currentView, setCurrentView] = React.useState<"year" | "month" | "day">("year")
  const [selectedYear, setSelectedYear] = React.useState<number>(2006)
  const [selectedMonth, setSelectedMonth] = React.useState<number>(0)

  // Generate birthdate arrays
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

  // --- APPLY & CLEAR LOGIC ---
  const handleApply = () => {
    setRange(tempRange)
    if (onChange) onChange(tempRange)
    setIsOpen(false)
  }

  const handleClear = () => {
    setTempRange(undefined)
    setRange(undefined)
    if (onChange) onChange(undefined)
    setIsOpen(false)
  }

  // Display text uses confirmed state
  const getDisplayText = () => {
    // Standard Range Flow
    if (variant === "standard" && range) {
      if (range.from && range.to) return `${format(range.from, "MMM d")} - ${format(range.to, "MMM d, yyyy")}`
      if (range.from) return format(range.from, "PPP")
    }
    // Birthdate Flow
    if (variant === "birthdate" && date) {
      return format(date, "PPP")
    }
    return placeholder
  }

  // Dynamic Apply Button Text (Calculates 1 Day vs X Days)
  const getApplyButtonText = () => {
    if (!tempRange?.from) return "Apply Filter"
    if (tempRange.from && !tempRange.to) return "Apply (1 Day)"
    if (tempRange.from && tempRange.to) {
      const days = differenceInDays(tempRange.to, tempRange.from) + 1
      return `Apply (${days} Days)`
    }
    return "Apply Filter"
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-medium rounded-xl h-12 bg-white/80 border-black/10 hover:border-black/20 focus:outline-none focus:ring-1 focus:ring-midnight transition-all px-4 text-sm shadow-sm",
              (variant === "standard" && !range) || (variant === "birthdate" && !date) ? "text-nickel" : "text-midnight"
            )}
          >
            <CalendarIcon className="mr-3 h-4 w-4 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />
            <span className="truncate">{getDisplayText()}</span>
          </Button>
        </PopoverTrigger>
        
        <PopoverContent 
          className="w-auto p-0 rounded-[2rem] bg-white/95 backdrop-blur-xl border border-black/5 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] z-50 overflow-hidden" 
          align="start"
        >
          {variant === "birthdate" ? (
            /* --- BIRTHDATE FLOW (Untouched) --- */
            <div className="flex flex-col h-[340px] w-[300px] sm:w-[320px] p-5">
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
                        <button key={y} type="button" onClick={() => { setSelectedYear(y); setCurrentView("month"); }} className={cn("py-3 rounded-xl text-sm font-bold transition-all", selectedYear === y ? "bg-midnight text-white shadow-md" : "bg-frost hover:bg-chrome/30 text-midnight")}>
                          {y}
                        </button>
                      ))}
                    </motion.div>
                  )}
                  {currentView === "month" && (
                    <motion.div key="months" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="grid grid-cols-3 gap-2 pt-2">
                      {MONTHS.map((m, idx) => (
                        <button key={m} type="button" onClick={() => { setSelectedMonth(idx); setCurrentView("day"); }} className={cn("py-4 rounded-xl text-sm font-bold transition-all", selectedMonth === idx && date?.getFullYear() === selectedYear ? "bg-midnight text-white shadow-md" : "bg-frost hover:bg-chrome/30 text-midnight")}>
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
                          <button key={d} type="button" onClick={() => { 
                            const newDate = new Date(selectedYear, selectedMonth, d);
                            setDate(newDate); 
                            setIsOpen(false); 
                            if(onChange) onChange(newDate); 
                          }} className={cn("aspect-square flex items-center justify-center rounded-xl text-sm font-bold transition-all", isSelected ? "bg-midnight text-white shadow-md" : "bg-frost hover:bg-chrome/30 text-midnight")}>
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
            /* --- PURE RANGE FLOW (Roster Filter) --- */
            <div className="flex flex-col min-w-[280px]">
              
              {/* Range Status Header */}
              <div className="px-5 pt-3.5 pb-2.5 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-black/[0.02] dark:bg-white/[0.02]">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-wider text-carbon/60 dark:text-white/50 block">
                    Availability Range
                  </span>
                  <span className="text-xs font-bold text-midnight dark:text-white">
                    {tempRange?.from ? (
                      <>
                        {format(tempRange.from, "MMM d")}
                        {tempRange.to ? ` → ${format(tempRange.to, "MMM d, yyyy")}` : " (Pick end date)"}
                      </>
                    ) : (
                      "Select start date"
                    )}
                  </span>
                </div>
                {tempRange?.from && tempRange?.to && (
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {differenceInDays(tempRange.to, tempRange.from) + 1} {differenceInDays(tempRange.to, tempRange.from) === 0 ? "Day" : "Days"}
                  </span>
                )}
              </div>

              <div className="flex justify-center p-3">
                <Calendar
                  mode="range"
                  selected={tempRange}
                  onSelect={setTempRange}
                  numberOfMonths={1}
                  disabled={variant === "standard" && disablePastDates ? { before: startOfToday() } : undefined}
                  className="p-0"
                />
              </div>

              {/* ACTION FOOTER */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-black/5 dark:border-white/5 bg-[#fafafa]/50 dark:bg-white/[0.02] mt-1">
                <button 
                  onClick={handleClear}
                  className="text-[10px] font-black uppercase tracking-widest text-nickel hover:text-midnight transition-colors px-2 py-1"
                >
                  Clear
                </button>
                <button 
                  onClick={handleApply}
                  className="px-5 py-2.5 bg-midnight dark:bg-white text-white dark:text-midnight text-[10px] font-black uppercase tracking-widest rounded-full hover:shadow-lg transition-all hover:bg-black dark:hover:bg-neutral-100 hover:-translate-y-0.5 shadow-sm"
                >
                  {getApplyButtonText()}
                </button>
              </div>

            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}