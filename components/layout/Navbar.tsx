"use client";

interface NavbarProps {
  title?: string;
  actions?: React.ReactNode;
}

export function Navbar({ title, actions }: NavbarProps) {
  return (
    <header className="h-14 border-b border-border bg-surface flex items-center justify-between px-8 sticky top-0 z-10">
      {title && (
        <h1 className="font-heading text-heading-sm font-semibold text-text-primary">
          {title}
        </h1>
      )}
      {actions && (
        <div className="flex items-center gap-3 ml-auto">
          {actions}
        </div>
      )}
    </header>
  );
}
