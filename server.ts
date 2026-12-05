import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { readFile, appendFile, mkdir } from "node:fs/promises";
import { join, normalize, extname } from "node:path";

interface Product { id: string; name: string; family: string; price: number; hue: number; notes: string }

const ROOT = join(__dirname, "..");
const PUBLIC = join(ROOT, "public");
const DATA = join(ROOT, "data");
const PORT = Number(process.env.PORT) || 3000;

const PRODUCTS: Product[] = [
  { id: "noir-oud", name: "Noir Oud", family: "woody", price: 18900, hue: 270, notes: "Smoked oud, black pepper, cacao husk." },
  { id: "velvet-iris", name: "Velvet Iris", family: "floral", price: 14500, hue: 300, notes: "Orris butter, violet leaf, suede." },
  { id: "amber-meridian", name: "Amber Meridian", family: "amber", price: 16200, hue: 32, notes: "Labdanum, vanilla bean, warm resin." },
  { id: "santal-dusk", name: "Santal Dusk", family: "woody", price: 15800, hue: 18, notes: "Creamy sandalwood, fig, cedar." },
  { id: "citrus-halo", name: "Citrus Halo", family: "fresh", price: 12400, hue: 80, notes: "Bergamot, yuzu, white tea, musk." },
  { id: "rose-eclipse", name: "Rose Eclipse", family: "floral", price: 17600, hue: 345, notes: "Damask rose, saffron, patchouli." }
];

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png"
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function send(res: ServerResponse, code: number, body: string, type = "application/json"): void {
  res.writeHead(code, { "Content-Type": type, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
  res.end(body);
}

function readBody(req: IncomingMessage, limit = 4096): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => {
      size += c.length;
      if (size > limit) { reject(new Error("too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handleLead(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const parsed = JSON.parse(await readBody(req));
    const email = typeof parsed.email === "string" ? parsed.email.trim().toLowerCase() : "";
    if (!EMAIL.test(email) || email.length > 254) return send(res, 400, JSON.stringify({ error: "invalid email" }));
    await mkdir(DATA, { recursive: true });
    await appendFile(join(DATA, "leads.jsonl"), JSON.stringify({ email, at: new Date().toISOString() }) + "\n");
    send(res, 201, JSON.stringify({ ok: true }));
  } catch {
    send(res, 400, JSON.stringify({ error: "bad request" }));
  }
}

async function serveStatic(pathname: string, res: ServerResponse): Promise<void> {
  try {
    const rel = pathname === "/" ? "index.html" : normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, "");
    const file = join(PUBLIC, rel);
    if (!file.startsWith(PUBLIC)) return send(res, 403, "Forbidden", "text/plain");
    const buf = await readFile(file);
    res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream", "X-Content-Type-Options": "nosniff" });
    res.end(buf);
  } catch {
    send(res, 404, "Not found", "text/plain");
  }
}

createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  if (url.pathname === "/api/products" && req.method === "GET") return send(res, 200, JSON.stringify(PRODUCTS));
  if (url.pathname === "/api/leads" && req.method === "POST") { void handleLead(req, res); return; }
  if (req.method === "GET") { void serveStatic(url.pathname, res); return; }
  send(res, 405, JSON.stringify({ error: "method not allowed" }));
}).listen(PORT, () => console.log(`Aurelia is live on http://localhost:${PORT}`));
