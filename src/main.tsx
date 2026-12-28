import { useEffect, useRef, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { projects, services, steps } from "./content";
import { Preview } from "./Preview";
import { Artwork } from "./Artwork";
import "./font.css";
import "./style.css";
import "./hero.css";

function Arrow({ down = false }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={down ? "M12 3v17m-7-7 7 7 7-7" : "M5 19 19 5M6 5h13v13"} />
    </svg>
  );
}
function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Zockle home">
      <img src="/z.svg" width="44" height="44" alt="" />
      zockle
    </a>
  );
}
function Header() {
  const [open, toggle] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          toggle(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
    >
      <Brand />
      <button
        className="menu"
        aria-expanded={open}
        aria-controls="nav"
        ref={trigger}
        onClick={() => toggle(!open)}
      >
        {open ? "Close" : "Menu"}
        <span />
      </button>
      <nav
        id="nav"
        className={open ? "open" : ""}
        onClick={() => toggle(false)}
      >
        <a href="#top">Home</a>
        <a href="#work">Work</a>
        <a href="#services">Services</a>
        <a href="#studio">Studio</a>
      </nav>
      <a className="pill outline" href="#contact" onClick={() => toggle(false)}>
        Start a project <Arrow />
      </a>
    </header>
  );
}
function Logo() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current!;
    const image = host.querySelector("img")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let version = 0;
    async function update() {
      const id = ++version;
      dispose?.();
      dispose = undefined;
      if (reduced.matches) return;
      try {
        const [module] = await Promise.all([import("./glass"), image.decode()]);
        if (id !== version) return;
        dispose = module.mountGlass(host, image);
      } catch (error) {
        console.warn("Using the static Zockle logo.", error);
      }
    }
    update();
    reduced.addEventListener("change", update);
    return () => {
      version++;
      dispose?.();
      reduced.removeEventListener("change", update);
    };
  }, []);
  return (
    <div ref={ref} className="glass" aria-hidden="true">
      <img
        fetchPriority="high"
        alt=""
        src="/zockle.png"
        width="1254"
        height="1254"
      />
    </div>
  );
}
function Landscape() {
  return (
    <div className="sky" aria-hidden="true">
      <svg className="paths" viewBox="0 0 1500 800" preserveAspectRatio="none">
        <defs>
          <linearGradient id="orbit-ink" x2="1" y2="0.28">
            <stop stopColor="#2772b0" stopOpacity="0" />
            <stop offset=".34" stopColor="#5193bd" />
            <stop offset=".67" stopColor="#05578b" />
            <stop offset="1" stopColor="#3592d8" stopOpacity="0" />
          </linearGradient>
          <path
            id="flare"
            d="M0-16 Q1 -2 4 -1 L13 0 Q1 1 1 5 L0 16 Q-1 2 -4 1 L-13 0 Q-1 -1 -1 -5Z"
          />
        </defs>
        <g fill="none" stroke="url(#orbit-ink)" strokeWidth=".85" opacity=".48">
          <ellipse
            cx="750"
            cy="338"
            rx="592"
            ry="196"
            transform="rotate(-21 750 338)"
          />
          <ellipse
            cx="750"
            cy="338"
            rx="625"
            ry="214"
            transform="rotate(-21 750 338)"
            strokeWidth="1.5"
            strokeDasharray="1 7"
          />
          <ellipse
            cx="750"
            cy="338"
            rx="480"
            ry="241"
            transform="rotate(27 750 338)"
            opacity=".46"
          />
        </g>
        <g fill="#096d9e">
          <use href="#flare" transform="translate(515 117) scale(.85)" />
          <use href="#flare" transform="translate(1108 547) scale(.72)" />
          <use href="#flare" transform="translate(263 442) scale(.58)" />
          <use href="#flare" transform="translate(1319 76) scale(.52)" />
        </g>
      </svg>
      <div className="dust" />
      <i className="moon near" />
      <i className="moon far" />
      <i className="moon tiny" />
      <svg
        className="landscape"
        viewBox="0 0 1500 300"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="wave-ink" x2="0" y2="1">
            <stop stopColor="#087bbb" />
            <stop offset=".58" stopColor="#489ade" />
            <stop offset="1" stopColor="#e4f4ff" />
          </linearGradient>
        </defs>
        {Array.from({ length: 48 }, (_, i) => (
          <path
            key={i}
            d={`M-20 ${22 + i * 5} C220 ${346 - i * 2.9} 414 ${76 + i * 5} 620 ${178 + i * 1.5} S1030 ${266 - i * 1.8} 1190 ${155 + i * 2.7} S1360 ${-6 + i * 5.2} 1520 ${65 + i * 3}`}
          />
        ))}
      </svg>
    </div>
  );
}
function Hero({ showStudy }: { showStudy: (i: number) => void }) {
  return (
    <section className="hero" id="top">
      <Header />
      <div className="intro" id="main">
        <Landscape />
        <div className="axis" aria-hidden="true">
          <i />
          <i />
        </div>
        <div className="discipline">Web development studio</div>
        <h1>
          <span>
            No idea <br />
            too wild
          </span>{" "}
          <span>
            No build <br />
            too big
          </span>
        </h1>
        <div className="sculpture">
          <div className="guide" aria-hidden="true" />
          <Logo />
          <div className="plinth" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className="copy">
          <p>
            We design and build websites and custom web applications, from the
            first sketch to launch.
          </p>
          <a href="#work">
            Explore our work <Arrow down />
          </a>
        </div>
        <button
          className="feature"
          onClick={() => showStudy(0)}
          aria-label={
            "Featured work, " + projects[0].name + " · Open concept study"
          }
        >
          <Artwork />
          <span className="feature-title">
            <small>Featured work</small>
            {projects[0].name}
          </span>
          <Arrow />
        </button>
      </div>
    </section>
  );
}
function Showcase() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, select] = useState<number | null>(null);
  const active = projects[index ?? 0];
  function showStudy(i: number) {
    select(i);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  return (
    <>
      <Hero showStudy={showStudy} />
      <section id="work" className="wrap">
        <h2 className="work-title reveal">
          Selected <img src="/spark.svg" alt="" width="128" height="128" /> Work
        </h2>
        <div className="gallery">
          {projects.map((p, i) => (
            <article key={p.name} aria-label={p.name} className="reveal">
              <Preview theme={p.theme} blocked={index !== null} />
              <div className="project-meta">
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.type} · Concept study</p>
                </div>
                <button
                  className="study-link"
                  aria-label={"View " + p.name + " concept study"}
                  onClick={() => showStudy(i)}
                >
                  View study <Arrow />
                </button>
              </div>
            </article>
          ))}
        </div>
        <dialog
          ref={dialog}
          onClose={() => select(null)}
          aria-labelledby="project"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          <div className="detail">
            <button
              className="close"
              aria-label="Close study"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
            <span>{active.type} · Concept study</span>
            <h2 id="project">{active.name}</h2>
            {index !== null && <Preview theme={active.theme} />}
            <h3>The challenge</h3>
            <p>{active.problem}</p>
            <h3>Design approach</h3>
            <p>{active.design}</p>
            <a
              href="#contact"
              className="pill"
              onClick={() => dialog.current?.close()}
            >
              Start a project <Arrow />
            </a>
          </div>
        </dialog>
      </section>
    </>
  );
}
function Contact() {
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;
  const [status, setStatus] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!endpoint) {
      const file = new Blob(
        [
          data.get("name") +
            " <" +
            data.get("email") +
            ">\n\n" +
            data.get("brief"),
        ],
        { type: "text/plain" },
      );
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = "Zockle-project-brief.txt";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      setStatus("Your brief is ready to save. Nothing was sent.");
      return;
    }
    setStatus("Sending…");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw Error();
      form.reset();
      setStatus("Thanks for sharing your project. Your brief has been sent.");
    } catch {
      setStatus("Your brief could not be sent. Please try again.");
    }
  }
  return (
    <section className="wrap split" id="contact">
      <h2>
        Start a<br />
        project
        <Arrow />
      </h2>
      <form onSubmit={submit}>
        <label>
          Your name
          <input name="name" autoComplete="name" required pattern=".*\S.*" />
        </label>
        <label>
          Email address
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          What would you like to build?
          <textarea
            name="brief"
            rows={3}
            required
            onChange={(e) =>
              e.target.setCustomValidity(
                e.target.value.trim() ? "" : "Please describe your project.",
              )
            }
          />
        </label>
        {!endpoint && (
          <p>
            Preview only. Save a copy of your brief while email delivery is
            unavailable.
          </p>
        )}
        <button className="pill" disabled={status === "Sending…"}>
          {endpoint ? "Send brief" : "Save brief"} <Arrow down={!endpoint} />
        </button>
        <div role="status">{status}</div>
      </form>
    </section>
  );
}
function App() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("entered");
          observer.unobserve(entry.target);
        }
      }),
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <a className="skip" href="#main">
        Skip navigation
      </a>
      <main>
        <Showcase />
        <section className="wrap split" id="services">
          <h2>Services</h2>
          <div>
            {services.map(([title, text]) => (
              <div className="service reveal" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="wrap split process">
          <h2>Our process</h2>
          <div>
            {steps.map(([title, text], i) => (
              <details key={title} open={i === 0}>
                <summary>{title}</summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="wrap split" id="studio">
          <h2>The studio</h2>
          <p className="reveal">
            We’re Zockle. We design the pages people see and build the software
            behind them. That means we can take a booking flow all the way from
            the first sketch to the confirmation email.
          </p>
        </section>
        <Contact />
      </main>
      <footer>
        <Brand />
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
