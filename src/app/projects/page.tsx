import type { Metadata } from "next";
import { projects } from "@/content/site";

export const metadata: Metadata = { title: "Projects" };

export default function Projects() {
  return (
    <>
      <div className="kicker">Projects</div>
      <h2 style={{ marginTop: 12 }}>Work in progress</h2>
      <div className="grid">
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
    </>
  );
}
