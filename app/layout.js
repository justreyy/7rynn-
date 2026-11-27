import "./globals.css";
import { Instrument_Sans } from "next/font/google";
const font = Instrument_Sans({ subsets: ["latin"], variable: "--font" });
export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "7rynn — Aplikasi & Project",
  description: "Kumpulan aplikasi dan project buatan 7rynn, lengkap dengan link download dan update terbaru.",
  openGraph: { title: "7rynn", description: "Aplikasi, project, dan link download.", type: "website" },
};
export default function RootLayout({ children }) {
  return <html lang="id"><body className={`${font.variable} font-sans antialiased`}>{children}</body></html>;
}
