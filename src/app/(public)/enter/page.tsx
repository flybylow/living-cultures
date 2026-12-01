import type { Metadata } from "next";
import { sitePassword, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Enter",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<{ error?: string; next?: string }> };

export default async function EnterPage({ searchParams }: PageProps) {
  const { error, next } = await searchParams;
  const nextPath = safeNextPath(next);
  const password = sitePassword();
  const configured = Boolean(password);
  // Hold: prefilled for local testing so Enter submits without typing. Empty once this is online.
  const prefilledPassword = process.env.NODE_ENV === "production" ? "" : (password ?? "");

  return (
    <div className="mx-auto max-w-sm pb-16">
      <h1 className="font-arty text-4xl text-clay-900">Enter</h1>
      <p className="mt-3 text-sm leading-6 text-clay-600">
        The research log is private.
      </p>

      {configured ? (
        <form method="post" action="/api/enter" className="mt-8 space-y-4">
          <input type="hidden" name="next" value={nextPath} />
          <label className="block text-sm font-medium text-clay-700">
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              defaultValue={prefilledPassword}
              className="mt-1 w-full rounded-lg border border-clay-200 bg-white px-3 py-3 text-base text-clay-900 outline-none ring-clay-300 focus:ring-2"
            />
          </label>
          {error ? (
            <p className="text-sm text-red-700">That password is not right.</p>
          ) : null}
          <button
            type="submit"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-clay-800 px-5 text-sm font-medium text-white hover:bg-clay-900"
          >
            Enter
          </button>
        </form>
      ) : (
        <p className="mt-8 text-sm text-clay-700">
          The studio password is not configured.
        </p>
      )}
    </div>
  );
}
