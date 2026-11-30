import type { Metadata } from "next";
import Link from "next/link";
import { projectOneLine, projectTitle } from "@/content/public-copy";

export const metadata: Metadata = {
  title: { absolute: projectTitle },
  description: projectOneLine,
};

export default function ProjectPage() {
  return (
    <article className="pb-16">
      <header>
        <h1 className="font-arty text-4xl leading-tight text-clay-900 sm:text-5xl">
          {projectTitle}
        </h1>
        <p className="mt-4 text-lg leading-8 text-clay-700">{projectOneLine}</p>
      </header>

      <section className="mt-10 space-y-4 text-[15px] leading-7 text-clay-800">
        <p>
          An installation of ceramic vessels, each with its own microcontroller. The
          vessels do not move. They communicate through light and sound, so the field
          behaves as one living system with no central control.
        </p>
        <p>
          In the research phase, living cultures grow inside raw, unfired clay, and the
          signals they give off become what the network reads and translates. Each vessel
          is fired only once the life inside it has ended, and the fired surface becomes
          its record.
        </p>
      </section>

      <section className="mt-10 text-[15px] leading-7 text-clay-700">
        <p>
          This page is a first sketch. More on the work, the science and the people is
          coming soon. For now, the{" "}
          <Link
            href="/prototypes"
            className="font-medium text-clay-900 underline underline-offset-4"
          >
            prototypes
          </Link>{" "}
          show the network in motion.
        </p>
      </section>
    </article>
  );
}
