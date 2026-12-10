import type { Metadata } from "next";
import { prototypes } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: "Prototypes — living cultures and hybrid intelligence" },
};

export default function Home() {
  return (
    <section className="plist" id="prototypes">
      <h1>Prototypes</h1>
      <p className="subline">living cultures and hybrid intelligence</p>
      {prototypes.map((p) => (
        <a key={p.slug} href={`/prototypes/${p.slug}/`}>
          <b>{p.name}</b>
          <span>{p.text}</span>
        </a>
      ))}
    </section>
  );
}
