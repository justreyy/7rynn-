"use client";
import { useState } from "react";
const links = [["Project","#projects"],["Download","#download"],["Update","#updates"],["FAQ","#faq"],["Donasi","#donate"]];
export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="glass fixed inset-x-0 top-0 z-50 border-b border-neutral-200/70">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <a href="#top" className="text-lg font-semibold tracking-tight">7rynn</a>
        <div className="hidden gap-7 text-sm text-neutral-600 md:flex">
          {links.map(([l, h]) => <a key={h} href={h} className="hover:text-black">{l}</a>)}
        </div>
        <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="btn btn-line !px-3 md:hidden">{open ? "Tutup" : "Menu"}</button>
      </nav>
      {open && <div className="glass border-t border-neutral-200/70 px-5 py-3 md:hidden">
        {links.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="block py-3 text-neutral-700">{l}</a>)}
      </div>}
    </header>
  );
}
