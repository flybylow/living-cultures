import type { Metadata } from "next";
import {
  aboutBio,
  aboutParagraphs,
  aboutTitle,
  collective,
  collectiveIntro,
  contactEmail,
  places,
  type PublicPerson,
} from "@/content/public-copy";

export const metadata: Metadata = {
  title: "About",
  description: aboutBio,
};

function PersonList({ people }: { people: PublicPerson[] }) {
  return (
    <ul className="mt-6 space-y-6">
      {people.map((person) => (
        <li key={person.name} className="text-[15px] leading-7 text-clay-800">
          <span className="font-medium text-clay-900">{person.name}</span>
          {person.links.length > 0 ? (
            <>
              {" ("}
              {person.links.map((link, index) => (
                <span key={link.href}>
                  {index > 0 ? ", " : null}
                  <a
                    href={link.href}
                    className="underline decoration-clay-300 underline-offset-4 hover:text-clay-900"
                  >
                    {link.label}
                  </a>
                </span>
              ))}
              {")"}
            </>
          ) : null}
          {" — "}
          {person.text}
        </li>
      ))}
    </ul>
  );
}

export default function AboutPage() {
  return (
    <article className="pb-16">
      <h1 className="font-arty text-4xl text-clay-900">About</h1>

      <section className="mt-8">
        <h2 className="font-arty text-2xl text-clay-900">{aboutTitle}</h2>
        <div className="mt-4 space-y-4">
          {aboutParagraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="text-[15px] leading-7 text-clay-800">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-arty text-2xl text-clay-900">Collective</h2>
        <p className="mt-3 text-[15px] leading-7 text-clay-800">{collectiveIntro}</p>
        <PersonList people={collective} />
      </section>

      <section className="mt-12">
        <h2 className="font-arty text-2xl text-clay-900">Places & labs</h2>
        <PersonList people={places} />
      </section>

      <section className="mt-12">
        <h2 className="font-arty text-2xl text-clay-900">Contact</h2>
        <p className="mt-3 text-[15px] leading-7">
          <a
            className="text-clay-800 underline decoration-clay-300 underline-offset-4 hover:text-clay-900"
            href={`mailto:${contactEmail}`}
          >
            {contactEmail}
          </a>
        </p>
      </section>
    </article>
  );
}
