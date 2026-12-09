import { projects, prototypes } from "@/content/site";

export default function Home() {
  const p = projects[0];
  return (
    <>
      <section className="hero">
        <div>
          <div className="kicker">{p.status}</div>
          <h1>{p.title}</h1>
          <p className="line">{p.line}</p>
          <div className="tags">{p.tags}</div>
          <div className="btns">
            <a className="btn primary" href={`/projects/${p.slug}/`}>View the project</a>
            {p.pdf && <a className="btn" href={p.pdf}>Download PDF</a>}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.image} alt={p.title} />
      </section>

      <h2 id="prototypes">Prototypes</h2>
      <div className="grid">
        {prototypes.map((s) => (
          <a key={s.slug} className="card" href={`/prototypes/${s.slug}/`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.image} alt="" />
            <div>
              <b>{s.name}</b>
              <p>{s.text}</p>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
