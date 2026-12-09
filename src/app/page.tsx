import { projects, prototypes, site } from "@/content/site";

export default function Home() {
  return (
    <>
      <section className="intro">
        <h1>{site.artist}</h1>
        <p className="line">{site.role}</p>
        <p className="tags">{site.description}</p>
      </section>

      <div className="kicker" style={{ marginTop: 56 }}>Current project</div>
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

      <p id="prototypes" className="tags" style={{ marginTop: 40 }}>
        Prototypes:{" "}
        {prototypes.map((s, i) => (
          <span key={s.slug}>
            {i > 0 && " · "}
            <a href={`/prototypes/${s.slug}/`}>{s.name}</a>
          </span>
        ))}
      </p>
    </>
  );
}
