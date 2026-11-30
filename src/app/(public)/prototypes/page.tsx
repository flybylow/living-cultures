import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Prototypes",
  description: "Working sketches of the Living Container network.",
};

const prototypes = [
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
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-300 group-hover:scale-[1.02]"
                />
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
