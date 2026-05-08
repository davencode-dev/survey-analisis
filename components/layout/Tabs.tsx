"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type TabsProps = {
  commentsCount: number;
};

const items = [
  { href: "/comments", label: "Comentarios", showBadge: true },
  { href: "/add", label: "Añadir", showBadge: false },
  { href: "/report", label: "Informe", showBadge: false },
] as const;

export function Tabs({ commentsCount }: TabsProps) {
  const pathname = usePathname();

  return (
    <nav className="max-w-3xl mx-auto px-5 mt-6 mb-2">
      <div className="flex gap-1 border-b border-stone-300">
        {items.map((it) => {
          const active =
            pathname === it.href ||
            (it.href === "/comments" && pathname.startsWith("/comments"));
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`relative px-4 py-2.5 text-sm font-medium tracking-wide transition-colors ${
                active ? "text-stone-900" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              {it.label}
              {it.showBadge && commentsCount > 0 && (
                <span
                  className={`ml-2 text-[10px] font-mono num-tabular px-1.5 py-0.5 rounded ${
                    active
                      ? "bg-amber-700 text-amber-50"
                      : "bg-stone-200 text-stone-600"
                  }`}
                >
                  {commentsCount}
                </span>
              )}
              {active && (
                <span className="absolute -bottom-px left-0 right-0 h-0.5 bg-amber-700" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
