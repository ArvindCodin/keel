import { useEffect, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/cn";
import { usePlan } from "@/lib/plan/store";

const links = [
  { to: "/", label: "Today" },
  { to: "/plan", label: "Plan" },
  { to: "/gates", label: "Gates" },
  { to: "/skills", label: "Skills" },
  { to: "/dsa", label: "DSA" },
  { to: "/projects", label: "Projects" },
  { to: "/credentials", label: "Credentials" },
  { to: "/career", label: "Career" },
  { to: "/journal", label: "Log" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    void usePlan.persist.rehydrate();
  }, []);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-3xl items-center gap-6 px-5">
          <Link to="/" className="shrink-0 py-3 font-display text-lg tracking-tight text-ink">
            Keel
          </Link>
          <nav className="flex min-w-0 flex-1 gap-1 overflow-x-auto" aria-label="Sections">
            {links.map((l) => {
              const on = pathname === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "shrink-0 border-b px-2 py-3 text-sm transition-colors duration-150",
                    on ? "border-primary text-ink" : "border-transparent text-muted hover:text-ink",
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-16">{children}</main>
    </div>
  );
}
