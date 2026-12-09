import { projects, prototypes } from "@/content/site";

export default function Home() {
  const p = projects[0];
  return (
    <section className="hero">
      <div>
        <div className="kicker">{p.status}</div>
        <h1>{p.title}</h1>
        <p className="line">{p.line}</p>
        <div className="btns">
          <a className="btn primary" href={`/projects/${p.slug}/`}>Open the project</a>
          {p.pdf && <a className="btn" href={p.pdf}>PDF</a>}
        </div>
        <p id="prototypes" className="tags" style={{ marginTop: 40 }}>
          Prototypes:{" "}
          {prototypes.map((s, i) => (
            <span key={s.slug}>
              {i > 0 && " · "}
              <a href={`/prototypes/${s.slug}/`}>{s.name}</a>
            </span>
          ))}
        </p>
      </div>
      <a href={`/projects/${p.slug}/`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.image} alt={p.title} />
      </a>
    </section>
  );
}
