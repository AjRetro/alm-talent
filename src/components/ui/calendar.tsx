"use client"

import * as React from "react"
import {
  DayPicker,
  getDefaultClassNames,
  type DayButton,
  type Locale,
} from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon } from "lucide-react"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  locale,
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar bg-background p-2 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(7)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      locale={locale}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code, { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
        nav: cn(
          "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative rounded-(--cell-radius)",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute inset-0 bg-popover opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "font-medium select-none",
          captionLayout === "label"
            ? "text-sm"
            : "flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
          defaultClassNames.caption_label
        ),
        month_grid: "w-full border-collapse border-spacing-0",
        weekdays: cn("flex w-full mb-1", defaultClassNames.weekdays),
        weekday: cn(
          "flex-1 text-[0.7rem] font-black uppercase tracking-wider text-neutral-400 dark:text-neutral-500 text-center select-none py-1",
          defaultClassNames.weekday
        ),
        week: cn("flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-(--cell-size) select-none",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[0.8rem] text-muted-foreground select-none",
          defaultClassNames.week_number
        ),
        day: cn(
          "relative p-0 text-center select-none flex-1 flex items-center justify-center",
          defaultClassNames.day
        ),
        range_start: "relative p-0",
        range_middle: "relative p-0",
        range_end: "relative p-0",
        today: cn(
          "text-foreground",
          defaultClassNames.today
        ),
        outside: cn(
          "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-4", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon className={cn("size-4", className)} {...props} />
            )
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          )
        },
        DayButton: ({ ...props }) => (
          <CalendarDayButton locale={locale} {...props} />
        ),
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const isRangeStart = Boolean(modifiers.range_start)
  const isRangeEnd = Boolean(modifiers.range_end)
  const isRangeMiddle = Boolean(modifiers.range_middle)
  const isSelectedSingle = Boolean(
    modifiers.selected && !isRangeStart && !isRangeEnd && !isRangeMiddle
  )
  const isSameDayRange = isRangeStart && isRangeEnd

  return (
    <div className="relative w-full h-full min-w-8 min-h-8 flex items-center justify-center isolate">
      {/* ─── CONNECTING LINE & RIBBON BETWEEN RANGE DATES (e.g. Oct 1 to Oct 3) ─── */}
      {/* Start Date: Ribbon extends from horizontal center (50%) to right edge (100%) */}
      {isRangeStart && !isSameDayRange && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-1/2 right-0 bg-neutral-200 dark:bg-white/20 z-0 pointer-events-none flex items-center"
        >
          <span className="w-full h-[2px] bg-neutral-400 dark:bg-white/45 block" />
        </span>
      )}

      {/* Middle Dates: Ribbon extends 100% across the cell seamlessly */}
      {isRangeMiddle && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-0 right-0 bg-neutral-200 dark:bg-white/20 z-0 pointer-events-none flex items-center"
        >
          <span className="w-full h-[2px] bg-neutral-400 dark:bg-white/45 block" />
        </span>
      )}

      {/* End Date: Ribbon enters from left edge (0%) and connects to horizontal center (50%) */}
      {isRangeEnd && !isSameDayRange && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-0 right-1/2 bg-neutral-200 dark:bg-white/20 z-0 pointer-events-none flex items-center"
        >
          <span className="w-full h-[2px] bg-neutral-400 dark:bg-white/45 block" />
        </span>
      )}

      {/* Interactive Day Button */}
      <Button
        ref={ref}
        variant="ghost"
        size="icon"
        data-day={day.date.toLocaleDateString(locale?.code)}
        data-selected-single={isSelectedSingle}
        data-range-start={isRangeStart}
        data-range-end={isRangeEnd}
        data-range-middle={isRangeMiddle}
        className={cn(
          "relative z-10 flex aspect-square size-8 items-center justify-center text-xs font-semibold transition-all select-none p-0",
          // Selected single day or range endpoints (e.g. Oct 1 and Oct 3)
          (isSelectedSingle || isRangeStart || isRangeEnd) &&
            "rounded-full bg-midnight text-white dark:bg-white dark:text-midnight font-black shadow-md hover:bg-black dark:hover:bg-neutral-100",
          // Middle range days (e.g. Oct 2): Transparent button with bold text so the connecting track and center line show through
          isRangeMiddle &&
            "rounded-none bg-transparent text-midnight dark:text-white font-black hover:bg-neutral-300/40 dark:hover:bg-white/10",
          // Default unselected days
          !modifiers.selected && !isRangeStart && !isRangeEnd && !isRangeMiddle &&
            "rounded-full text-midnight dark:text-frost hover:bg-black/5 dark:hover:bg-white/5",
          // Outside days
          modifiers.outside &&
            "text-neutral-300 dark:text-neutral-600 opacity-30 hover:opacity-100",
          // Today
          modifiers.today && !modifiers.selected &&
            "border border-midnight/30 dark:border-white/30 font-bold",
          // Disabled
          modifiers.disabled &&
            "text-neutral-300 dark:text-neutral-700 opacity-25 cursor-not-allowed hover:bg-transparent",
          className
        )}
        {...props}
      />
    </div>
  )
}

export { Calendar, CalendarDayButton }
