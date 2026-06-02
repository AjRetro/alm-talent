import { Button as ShadcnButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { VariantProps, cva } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-full font-bold uppercase tracking-widest transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5",
  {
    variants: {
      variant: {
        primary: "bg-midnight text-white hover:bg-black",
        outline: "border-2 border-midnight bg-white text-midnight hover:bg-midnight hover:text-white",
        ghost: "bg-transparent text-midnight hover:bg-black/5",
      },
      size: {
        sm: "px-4 py-2 text-xs",
        md: "px-6 py-2.5 text-sm",
        lg: "px-8 py-3 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <ShadcnButton className={cn(buttonVariants({ variant, size, className }))} {...props} />
}