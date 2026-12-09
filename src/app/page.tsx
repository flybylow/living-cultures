import { projects, site } from "@/content/site";

export default function Home() {
  return (
    <>
      <section className="intro">
        <h1>{site.artist}</h1>
        <p className="line">{site.role}</p>
        <p className="tags">{site.description}</p>
      </section>

      <a className="kicker" href="/projects/" style={{ marginTop: 56, display: "inline-block", textDecoration: "none" }}>
        Projects →
      </a>
      {projects.map((p) => (
        <a key={p.slug} className="pcard" href={`/projects/${p.slug}/`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt="" />
          <div>
            <span className="tags">{p.status}</span>
            <b>{p.title}</b>
            <p>{p.line}</p>
            <span className="more">Open the project →</span>
          </div>
        </a>
      ))}

    </>
  );
}
