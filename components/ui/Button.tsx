import React from "react";

type ButtonVariant = "primary" | "ghost" | "destructive" | "outline";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-surface hover:bg-accent-hover active:scale-[0.98] border border-accent hover:border-accent-hover",
  ghost:
    "bg-transparent text-text-primary hover:text-accent border border-transparent hover:border-border",
  destructive:
    "bg-transparent text-error hover:bg-error hover:text-white border border-error",
  outline:
    "bg-transparent text-text-primary hover:bg-surface border border-border hover:border-border-strong",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-body-sm",
  md: "px-5 py-2.5 text-body-md",
  lg: "px-7 py-3.5 text-body-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  className = "",
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      {...props}
      disabled={isDisabled}
      className={[
        "inline-flex items-center justify-center gap-2 font-body font-medium",
        "transition-all duration-150 ease-out",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        "rounded-sm", // 2px radius
        variantStyles[variant],
        sizeStyles[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {loading ? (
        <>
          <span className="inline-block w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
          {children}
        </>
      ) : (
        children
      )}
    </button>
  );
}
