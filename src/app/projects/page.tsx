import type { Metadata } from "next";
import { projects, prototypes, site } from "@/content/site";

export const metadata: Metadata = { title: "Projects" };

export default function Projects() {
  return (
    <>
      <section className="intro">
        <div className="kicker">Projects</div>
        <p className="line">{site.role}</p>
        <p className="tags">{site.description}</p>
      </section>
      <div className="grid" style={{ marginTop: 36 }}>
        {projects.map((p) => (
          <a key={p.slug} className="card" href={`/projects/${p.slug}/`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt="" />
            <div>
              <b>{p.title}</b>
              <p>{p.tags}</p>
            </div>
          </a>
        ))}
      </div>
      <footer className="foot-protos" style={{ marginTop: 48 }}>
        <span>Prototypes</span>
        {prototypes.map((s) => (
          <a key={s.slug} href={`/prototypes/${s.slug}/`}>{s.name}</a>
        ))}
      </footer>
    </>
  );
}
