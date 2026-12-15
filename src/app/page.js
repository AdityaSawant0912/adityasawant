import Image from "next/image";
import GenerativeCanvas from "./components/GenerativeCanvas";
import Demo from "./components/Demos";
import { profile, intro, projects, earlier, work, education, talks, contacts } from "./data";

// noreferrer hides us from the target, so links to my own subdomains carry UTM tags instead:
// their Vantage sources then count visits from here under Acquisition.
const utm = (href) => {
  const u = new URL(href);
  if (!u.hostname.endsWith(".adityasawant.dev")) return href;
  u.searchParams.set("utm_source", "adityasawant.dev");
  u.searchParams.set("utm_medium", "portfolio");
  return u.toString();
};

const Out = ({ href, children, ...rest }) => (
  <a href={utm(href)} target="_blank" rel="noreferrer" {...rest}>
    {children}
  </a>
);

export default function Home() {
  return (
    <>
      <nav className="top" aria-label="Main">
        <div className="wrap">
          <a href="#top" className="brand">adityasawant.dev</a>
          <div>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
      </nav>

      <header className="hero" id="top">
        <GenerativeCanvas />
        <div className="wrap hero-in">
          <div>
            <h1>Aditya Sawant</h1>
            <p className="intro">{intro}</p>
            <div className="row">
              <a className="btn solid" href="#projects">Try the projects</a>
              <Out className="btn" href={profile.resume}>Résumé</Out>
            </div>
          </div>
          <aside>
            <Image src={profile.headshot} alt="Aditya Sawant" width={320} height={320} priority />
            <p className="status">{profile.status}</p>
            <p>MS Computer Science, University at Buffalo. Based in {profile.location}.</p>
          </aside>
        </div>
      </header>

      <main className="wrap">
        <section id="projects">
          <h2>Things you can poke at</h2>
          <div className="grid">
            {projects.map((p) => (
              <article key={p.id} className={`card ${p.size} ${p.id}`} data-vantage-type="project" data-vantage-id={p.id}>
                <div className="about">
                  <h3>{p.title}</h3>
                  <p>{p.line}</p>
                  <p className="stack">{p.stack}</p>
                  {p.links.length > 0 && (
                    <div className="links">
                      {p.links.map((l) => (
                        <Out key={l.href} href={l.href} aria-label={`${p.title} ${l.label}`}>{l.label}</Out>
                      ))}
                    </div>
                  )}
                </div>
                <Demo id={p.demo} />
              </article>
            ))}
          </div>

          <ul className="list">
            {earlier.map((e) => (
              <li key={e.title}>
                <strong>{e.href ? <Out href={e.href}>{e.title}</Out> : e.title}</strong>
                <span>{e.note}</span>
                <time>{e.year}</time>
              </li>
            ))}
          </ul>
        </section>

        <section id="experience">
          <h2>Where I&apos;ve worked</h2>
          {work.map((w, i) => (
            <details key={w.company + w.date} open={i === 0}>
              <summary>
                <strong>{w.company}</strong>
                <span>{w.title}</span>
                <time>{w.date}</time>
              </summary>
              <div className="more">
                {w.body.map((b) => (
                  <p key={b}>{b}</p>
                ))}
                <p className="stack">{w.tags.join(", ")}</p>
              </div>
            </details>
          ))}
        </section>

        <section className="pair">
          {[["Education", education], ["Talks", talks]].map(([title, items]) => (
            <div key={title}>
              <h2>{title}</h2>
              {items.map((e) => (
                <article key={e.title}>
                  <h3>{e.titleLink ? <Out href={e.titleLink}>{e.title}</Out> : e.title}</h3>
                  <p className="stack">{e.date}, {e.location}</p>
                  {e.body.map((b) => (
                    <p key={b}>{b}</p>
                  ))}
                </article>
              ))}
            </div>
          ))}
        </section>

        <section id="contact">
          <h2>Say hello</h2>
          <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <div className="links">
            {contacts.slice(1).map((c) => (
              <Out key={c.label} href={c.href}>{c.label}</Out>
            ))}
          </div>
        </section>

        <footer>
          © {new Date().getFullYear()} Aditya Sawant, built with 💖. Visits are measured with my own{" "}
          <Out href="https://vantage.adityasawant.dev">Vantage</Out> analytics, stored on my database and shared with no one.
        </footer>
      </main>
    </>
  );
}
