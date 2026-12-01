import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Prototypes",
  description: "Working sketches of the Living Cultures network.",
};

type Prototype = {
  name: string;
  href: string;
  text: string;
  image?: string;
};

const prototypes: Prototype[] = [
  {
    name: "Mushroom Mesh",
    href: "/prototypes/mushroom-mesh/index.html",
    image: "/images/mushrooms.png",
    text: "Nodes firing and passing signals to their neighbours.",
  },
  {
    name: "Ceramic Swarm",
    href: "/prototypes/ceramic-swarm/index.html",
    image: "/images/swarm.png",
    text: "Tap a cell and the signal ripples across the field.",
  },
  {
    name: "Airport Teleport",
    href: "/prototypes/airport-teleport/index.html",
    text: "Brussels departures painted by the live temperature of each destination.",
  },
  {
    name: "Ant Stigmergy",
    href: "/prototypes/ant-stigmergy/index.html",
    image: "/images/ants.png",
    text: "Ants lay scent trails and the colony finds the path on its own.",
  },
];

export default function PrototypesPage() {
  return (
    <article className="pb-16">
      <header>
        <h1 className="font-arty text-4xl leading-tight text-clay-900 sm:text-5xl">
          Prototypes
        </h1>
        <p className="mt-4 text-lg leading-8 text-clay-700">
          Agents following their own local rules, organising into one system.
        </p>
      </header>

      <ul className="mt-10 grid gap-8 sm:grid-cols-2">
        {prototypes.map((p) => (
          <li key={p.href}>
            <a href={p.href} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black/5">
                {p.image ? (
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div
                    className="h-full w-full transition duration-300 group-hover:scale-[1.02]"
                    style={{
                      backgroundColor: "#111317",
                      backgroundImage:
                        "radial-gradient(60% 55% at 72% 32%, rgba(224,169,109,0.55), rgba(224,169,109,0) 60%), radial-gradient(45% 45% at 40% 70%, rgba(90,130,200,0.35), rgba(90,130,200,0) 60%)",
                    }}
                  />
                )}
              </div>
              <h2 className="mt-3 font-arty text-2xl text-clay-900 group-hover:text-clay-700">
                {p.name}
              </h2>
              <p className="mt-1 text-[15px] leading-7 text-clay-700">{p.text}</p>
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
