"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "New Product" },
  { href: "/products", label: "Products" },
  { href: "/campaigns", label: "Campaigns" },
  { href: "/integrations", label: "Integrations" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed top-0 left-0 h-full w-56 border-r border-border bg-surface flex flex-col z-10">
      {/* Brand */}
      <div className="px-7 py-7 border-b border-border">
        <Link href="/" className="block">
          <span className="font-heading text-heading-sm font-700 tracking-tight text-text-primary">
            Drop<span className="text-accent">Launch</span>
          </span>
        </Link>
        <p className="text-label text-text-secondary mt-1 uppercase tracking-wider">
          Beta
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "block px-3 py-2.5 text-body-md transition-colors duration-100 rounded-sm",
                isActive
                  ? "text-accent font-medium bg-accent/5"
                  : "text-text-secondary hover:text-text-primary hover:bg-background",
              ].join(" ")}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-7 py-5 border-t border-border">
        <p className="text-label text-text-secondary uppercase tracking-wider">
          v0.1.0
        </p>
      </div>
    </aside>
  );
}
