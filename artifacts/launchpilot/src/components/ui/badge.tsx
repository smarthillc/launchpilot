import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "border-transparent bg-blue-500/20 text-blue-400 border border-blue-500/30",
    secondary: "border-transparent bg-slate-700 text-slate-100",
    destructive: "border-transparent bg-red-500/20 text-red-400 border border-red-500/30",
    outline: "text-slate-100 border-slate-700",
    success: "border-transparent bg-green-500/20 text-green-400 border border-green-500/30",
    warning: "border-transparent bg-amber-500/20 text-amber-400 border border-amber-500/30",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
