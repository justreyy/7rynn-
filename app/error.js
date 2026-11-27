"use client";
export default function Error({ reset }) {
  return <div className="grid min-h-screen place-items-center px-6 text-center">
    <div><p className="font-semibold">Halaman gagal dimuat</p>
    <p className="mt-1 text-sm text-neutral-500">Periksa koneksi, lalu coba lagi.</p>
    <button onClick={reset} className="btn btn-dark mt-4">Coba lagi</button></div></div>;
}
