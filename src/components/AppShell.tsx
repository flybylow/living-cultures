"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function StudioLinks({ className = "" }: { className?: string }) {
  return (
    <div className={["flex items-center gap-3 text-xs", className].join(" ")}>
      <Link href="/" className="font-medium text-clay-600 hover:text-clay-900">
        Project site
      </Link>
      <form action="/api/logout" method="post">
        <button type="submit" className="font-medium text-clay-600 hover:text-clay-900">
          Log out
        </button>
      </form>
    </div>
  );
}

function AppLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/timeline" className="group block">
      <h1
        className={[
          "font-arty font-normal text-clay-900 transition group-hover:text-clay-600",
          compact ? "text-xl" : "text-2xl",
        ].join(" ")}
      >
        Grog
      </h1>
      {!compact ? (
        <p className="mt-1 text-sm text-clay-600">Research log</p>
      ) : null}
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const timelineActive =
    pathname.startsWith("/timeline") || pathname.startsWith("/session");

  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-1 flex-col md:flex-row">
      <aside className="hidden border-r border-clay-200 bg-clay-50/80 md:flex md:w-56 md:flex-col md:px-4 md:py-6">
        <div className="mb-8 px-3">
          <AppLogo />
        </div>
        <nav className="flex flex-col gap-1">
          <Link
            href="/timeline"
            aria-current={timelineActive ? "page" : undefined}
            className={[
              "block rounded-lg px-3 py-2 text-sm font-medium",
              timelineActive
                ? "bg-clay-100 text-clay-900"
                : "text-clay-600 hover:bg-clay-50 hover:text-clay-900",
            ].join(" ")}
          >
            Timeline
          </Link>
        </nav>
        <StudioLinks className="mt-auto px-3 pt-8" />
      </aside>

      <div className="flex min-h-full flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-clay-200 bg-white/90 px-4 py-4 backdrop-blur md:hidden">
          <AppLogo compact />
          <StudioLinks />
        </header>

        <main className="relative z-10 flex-1 px-4 py-5 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
