import "./style.css";
import "./editorial.css";
import "./motion.css";
import "./brand.css";
import "./alloy.css";
import "./direction.css";
import "./sigil.css";
import "./toy.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { profile } from "./data";
export const metadata = {
  metadataBase: new URL(profile.url),
  title: profile.name + " — Product Designer",
  description:
    "Independent UI/UX design, selected case studies and creative experiments.",
  openGraph: { images: ["/0.webp"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={GeistSans.variable + " " + GeistMono.variable}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.theme==='light'?'light':'dark'}catch{}",
          }}
        />
        {children}
      </body>
    </html>
  );
}

