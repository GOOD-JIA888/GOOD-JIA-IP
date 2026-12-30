import Site from "../site";
import { routes, profile } from "../data";
export function generateStaticParams() {
  return [{ path: [] }, ...routes.map((r) => ({ path: r.split("/") }))];
}
type Props = { params: Promise<{ path?: string[] }> };
export async function generateMetadata({ params }: Props) {
  return {
    title: [(await params).path?.join(" / "), profile.name, "Product Designer"]
      .filter(Boolean)
      .join(" — "),
  };
}
export default async function Page({ params }: Props) {
  return <Site page={(await params).path?.join("/") || ""} />;
}
