import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "tbh🙌 — Say it all. Stay unknown.",
  description: "Anonymous confessions, honest answers and games with your people."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}