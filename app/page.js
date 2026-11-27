import { createClient } from "@supabase/supabase-js";
import Nav from "@/components/Nav";
export const revalidate = 60;

async function load() {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const [s, p, c, so, f] = await Promise.all([
    db.from("settings").select("*").eq("id", 1).single(),
    db.from("projects").select("*").eq("published", true).order("sort"),
    db.from("changelog").select("*").order("date", { ascending: false }).limit(8),
    db.from("socials").select("*").order("sort"),
    db.from("faqs").select("*").order("sort"),
  ]);
  const err = [s, p, c, so, f].find((r) => r.error);
  if (err) throw new Error(err.error.message);
  return { s: s.data, projects: p.data, log: c.data, socials: so.data, faqs: f.data };
}

const Title = ({ children, sub }) => (
  <div className="mb-8"><h2 className="text-2xl font-semibold tracking-tight">{children}</h2>
    {sub && <p className="mt-1 text-neutral-500">{sub}</p>}</div>
);

export default async function Home() {
  const { s, projects, log, socials, faqs } = await load();
  const dl = projects.filter((p) => p.download_url);
  return (
    <>
      <Nav />
      <main id="top" className="mx-auto max-w-5xl px-5">
        <section className="pb-20 pt-36 md:pt-44">
          <h1 className="rise max-w-2xl text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">{s.hero_title}</h1>
          <p className="rise mt-5 max-w-xl text-lg text-neutral-600" style={{ animationDelay: ".1s" }}>{s.description}</p>
          <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: ".2s" }}>
            <a href="#projects" className="btn btn-dark">Lihat project</a>
            <a href="#download" className="btn btn-line">Download</a>
          </div>
        </section>

        <section className="grid gap-6 border-t border-neutral-200 py-16 md:grid-cols-[1fr_2fr]">
          <h2 className="text-2xl font-semibold tracking-tight">Tentang</h2>
          <p className="max-w-xl whitespace-pre-line text-neutral-600">{s.about}</p>
        </section>

        <section id="projects" className="border-t border-neutral-200 py-16">
          <Title>Project</Title>
          {projects.length === 0 ? <p className="text-neutral-500">Belum ada project.</p> :
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((p) => (
              <article key={p.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
                {p.image_url && <img src={p.image_url} alt={p.name} loading="lazy" className="aspect-video w-full object-cover" />}
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-3"><h3 className="font-semibold">{p.name}</h3>
                    {p.version && <span className="text-xs text-neutral-500">v{p.version}</span>}</div>
                  <p className="mt-2 text-sm text-neutral-600">{p.summary}</p>
                  {p.download_url && <a href={p.download_url} target="_blank" rel="noopener noreferrer" className="btn btn-dark mt-4">{p.download_label || "Download"}</a>}
                </div>
              </article>))}
          </div>}
        </section>

        <section id="download" className="border-t border-neutral-200 py-16">
          <Title sub="Pilih aplikasi yang ingin kamu pakai.">Download</Title>
          {dl.length === 0 ? <p className="text-neutral-500">Link download belum tersedia.</p> :
          <ul className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
            {dl.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 p-4">
                <div><p className="font-medium">{p.name}</p>{p.version && <p className="text-sm text-neutral-500">Versi {p.version}</p>}</div>
                <a href={p.download_url} target="_blank" rel="noopener noreferrer" className="btn btn-line">{p.download_label || "Download"}</a>
              </li>))}
          </ul>}
        </section>

        <section id="updates" className="border-t border-neutral-200 py-16">
          <Title>Update terbaru</Title>
          {log.length === 0 ? <p className="text-neutral-500">Belum ada update.</p> :
          <ol className="space-y-8 border-l border-neutral-200 pl-6">
            {log.map((c) => (
              <li key={c.id}><p className="text-sm text-neutral-500">{new Date(c.date).toLocaleDateString("id-ID", { dateStyle: "long" })}{c.version && ` · v${c.version}`}</p>
                <h3 className="mt-1 font-medium">{c.title}</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-neutral-600">{c.body}</p></li>))}
          </ol>}
        </section>

        <section className="border-t border-neutral-200 py-16">
          <Title>Ikuti 7rynn</Title>
          <div className="flex flex-wrap gap-3">
            {socials.filter((x) => x.url).map((x) => <a key={x.id} href={x.url} target="_blank" rel="noopener noreferrer" className="btn btn-line">{x.platform}</a>)}
          </div>
        </section>

        <section id="faq" className="border-t border-neutral-200 py-16">
          <Title>FAQ</Title>
          <div className="max-w-2xl divide-y divide-neutral-200 border-y border-neutral-200">
            {faqs.map((q) => (
              <details key={q.id} className="group py-4">
                <summary className="flex cursor-pointer list-none justify-between font-medium">{q.question}<span className="text-neutral-400 transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm text-neutral-600">{q.answer}</p>
              </details>))}
          </div>
        </section>

        <section id="donate" className="border-t border-neutral-200 py-16">
          <div className="glass rounded-2xl border border-neutral-200 bg-neutral-50 p-8">
            <h2 className="text-2xl font-semibold tracking-tight">{s.donate_title}</h2>
            <p className="mt-2 max-w-lg text-neutral-600">{s.donate_note}</p>
            {s.donate_url && <a href={s.donate_url} target="_blank" rel="noopener noreferrer" className="btn btn-dark mt-5">Donasi sekarang</a>}
          </div>
        </section>
      </main>
      <footer className="border-t border-neutral-200 py-8 text-center text-sm text-neutral-500">© {new Date().getFullYear()} 7rynn</footer>
    </>
  );
}
