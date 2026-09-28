import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({
  label,
  error,
  hint,
  className = "",
  id,
  ...props
}: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="section-label"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className={[
          "w-full bg-surface text-text-primary font-body",
          "border border-border px-4 py-2.5",
          "placeholder:text-text-secondary",
          "focus:outline-none focus:border-accent",
          "transition-colors duration-150",
          "rounded-sm",
          error ? "border-error" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      />
      {error && (
        <span className="text-body-sm text-error">{error}</span>
      )}
      {hint && !error && (
        <span className="text-body-sm text-text-secondary">{hint}</span>
      )}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({
  label,
  error,
  className = "",
  id,
  ...props
}: TextareaProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="section-label">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        {...props}
        className={[
          "w-full bg-surface text-text-primary font-body",
          "border border-border px-4 py-2.5 resize-none",
          "placeholder:text-text-secondary",
          "focus:outline-none focus:border-accent",
          "transition-colors duration-150",
          "rounded-sm",
          error ? "border-error" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      />
      {error && <span className="text-body-sm text-error">{error}</span>}
    </div>
  );
}
