"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const T = {
  settings: { label: "Website", single: true, fields: [["site_title","Nama situs"],["hero_title","Judul hero"],["description","Deskripsi","area"],["about","Tentang","area"],["donate_title","Judul donasi"],["donate_url","Link donasi"],["donate_note","Catatan donasi","area"]] },
  projects: { label: "Project", title: "name", order: "sort", fields: [["name","Nama"],["summary","Ringkasan","area"],["image_url","Gambar","image"],["version","Versi"],["download_url","Link download"],["download_label","Teks tombol"],["sort","Urutan","number"],["published","Tampilkan","bool"]] },
  changelog: { label: "Changelog", title: "title", order: "date", desc: true, fields: [["version","Versi"],["title","Judul"],["body","Isi","area"],["date","Tanggal","date"]] },
  socials: { label: "Sosial media", title: "platform", order: "sort", fields: [["platform","Platform"],["url","Link"],["sort","Urutan","number"]] },
  faqs: { label: "FAQ", title: "question", order: "sort", fields: [["question","Pertanyaan"],["answer","Jawaban","area"],["sort","Urutan","number"]] },
};
const inp = "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900";

function Editor({ name, cfg, toast }) {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState(null);
  const load = async () => {
    let q = supabase.from(name).select("*");
    q = cfg.single ? q.eq("id", 1) : q.order(cfg.order, { ascending: !cfg.desc });
    const { data, error } = await q;
    if (error) return toast(error.message, true);
    setRows(data); if (cfg.single) setForm(data[0] || { id: 1 });
  };
  useEffect(() => { setForm(null); setRows(null); load(); }, [name]);

  const save = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from(name).upsert(form);
    if (error) return toast(error.message, true);
    toast("Tersimpan"); if (!cfg.single) setForm(null); load();
  };
  const del = async (id) => {
    if (!confirm("Hapus item ini?")) return;
    const { error } = await supabase.from(name).delete().eq("id", id);
    error ? toast(error.message, true) : (toast("Terhapus"), load());
  };
  const upload = async (key, file) => {
    if (!file) return;
    const path = `${Date.now()}-${file.name.replace(/[^\w.]/g, "_")}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) return toast(error.message, true);
    setForm((f) => ({ ...f, [key]: supabase.storage.from("media").getPublicUrl(path).data.publicUrl }));
  };
  if (!rows) return <p className="text-sm text-neutral-500">Memuat…</p>;

  const formEl = form && (
    <form onSubmit={save} className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
      {cfg.fields.map(([k, l, t]) => (
        <label key={k} className="block text-sm"><span className="mb-1 block text-neutral-600">{l}</span>
          {t === "area" ? <textarea rows={3} className={inp} value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          : t === "bool" ? <input type="checkbox" checked={form[k] ?? true} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} />
          : t === "image" ? <div className="space-y-2">{form[k] && <img src={form[k]} alt="" className="h-24 rounded-lg object-cover" />}
              <input type="file" accept="image/*" onChange={(e) => upload(k, e.target.files[0])} />
              <input className={inp} placeholder="atau tempel URL gambar" value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></div>
          : <input className={inp} type={t || "text"} value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: t === "number" ? Number(e.target.value) : e.target.value })} />}
        </label>))}
      <div className="flex gap-2"><button className="btn btn-dark">Simpan</button>
        {!cfg.single && <button type="button" onClick={() => setForm(null)} className="btn btn-line">Batal</button>}</div>
    </form>);

  if (cfg.single) return formEl;
  return (
    <div className="space-y-4">
      {!form && <button onClick={() => setForm({})} className="btn btn-dark">Tambah baru</button>}
      {formEl}
      {rows.length === 0 && !form && <p className="text-sm text-neutral-500">Belum ada data. Klik “Tambah baru”.</p>}
      <ul className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 p-3">
            <span className="truncate text-sm">{r[cfg.title]}</span>
            <span className="flex gap-2"><button onClick={() => setForm(r)} className="btn btn-line !py-1.5">Edit</button>
              <button onClick={() => del(r.id)} className="btn btn-line !py-1.5 text-red-600">Hapus</button></span>
          </li>))}
      </ul>
    </div>);
}

export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [tab, setTab] = useState("settings");
  const [msg, setMsg] = useState(null);
  const [cred, setCred] = useState({ email: "", password: "" });
  const toast = (text, bad) => { setMsg({ text, bad }); setTimeout(() => setMsg(null), 3000); };
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  const login = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword(cred);
    if (error) toast("Email atau password salah", true);
  };
  if (session === undefined) return null;

  if (!session) return (
    <main className="grid min-h-screen place-items-center px-5">
      <form onSubmit={login} className="w-full max-w-sm space-y-3">
        <h1 className="text-xl font-semibold">Masuk admin</h1>
        <input className={inp} type="email" placeholder="Email" required value={cred.email} onChange={(e) => setCred({ ...cred, email: e.target.value })} />
        <input className={inp} type="password" placeholder="Password" required value={cred.password} onChange={(e) => setCred({ ...cred, password: e.target.value })} />
        <button className="btn btn-dark w-full">Masuk</button>
        {msg && <p className="text-sm text-red-600">{msg.text}</p>}
      </form>
    </main>);

  return (
    <main className="mx-auto max-w-3xl px-5 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Admin 7rynn</h1>
        <span className="flex gap-2"><a href="/" className="btn btn-line">Lihat situs</a>
          <button onClick={() => supabase.auth.signOut()} className="btn btn-line">Keluar</button></span>
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto">
        {Object.entries(T).map(([k, v]) => <button key={k} onClick={() => setTab(k)} className={`btn whitespace-nowrap ${tab === k ? "btn-dark" : "btn-line"}`}>{v.label}</button>)}
      </div>
      <Editor name={tab} cfg={T[tab]} toast={toast} />
      {msg && <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 rounded-xl px-4 py-2 text-sm text-white ${msg.bad ? "bg-red-600" : "bg-neutral-900"}`}>{msg.text}</div>}
    </main>);
}
