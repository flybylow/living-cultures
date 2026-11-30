import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-5 py-6 sm:py-10">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <Link href="/" className="font-arty text-2xl text-clay-900">
          Ward De Muynck
        </Link>
        <nav
          aria-label="Primary"
          className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm font-medium"
        >
          <Link href="/" className="text-clay-700 hover:text-clay-900">
            Home
          </Link>
          <Link href="/prototypes" className="text-clay-700 hover:text-clay-900">
            Prototypes
          </Link>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
