import { routes, profile } from "./data";
export default function sitemap() {
  return ["", ...routes].map((r) => ({
    url: new URL("/" + r + (r ? "/" : ""), profile.url).href,
  }));
}
export const dynamic = "force-static";
