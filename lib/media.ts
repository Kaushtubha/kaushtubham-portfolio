import { existsSync } from "node:fs";
import path from "node:path";

/** True when a file under /public exists (server only). */
export function hasMedia(src: string) {
  return existsSync(path.join(process.cwd(), "public", src));
}
