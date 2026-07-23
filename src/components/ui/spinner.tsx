"use client";

export function Spinner({ size = "md", className = "" }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const sizes = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-2",
    lg: "h-8 w-8 border-[3px]",
  };
  return (
    <div
      className={`animate-spin rounded-full border-border border-t-primary ${sizes[size]} ${className}`}
    />
  );
}
