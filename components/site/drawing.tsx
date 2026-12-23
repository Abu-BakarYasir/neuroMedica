import { drawing, type DrawingName } from "@/lib/site/drawings";

export function Drawing({ name }: { name: DrawingName }) {
  return <div className="art" dangerouslySetInnerHTML={{ __html: drawing(name) }} />;
}
