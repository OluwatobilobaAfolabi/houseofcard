import { readFile } from "node:fs/promises";
import path from "node:path";
import { faceNames, sampleToursOn, type FaceName } from "@/content/tours";

/** Serves the stand-in tour on your own computer only. */
export async function GET(_request: Request, { params }: { params: Promise<{ face: string }> }) {
  const { face } = await params;
  if (!sampleToursOn() || !faceNames.includes(face as FaceName)) return new Response("Not found", { status: 404 });
  const file = await readFile(path.join(process.cwd(), "dev-assets", "sample-tour", `${face}.jpg`)).catch(() => null);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file), { headers: { "Content-Type": "image/jpeg" } });
}
