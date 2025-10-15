// Root gate with whitelist for PWA + login
const enc = new TextEncoder();
async function sha256Hex(text) {
  const buf = enc.encode(text);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2,"0")).join("");
}

export default async (request, context) => {
  const { pathname, search } = new URL(request.url);

  const PUBLIC_EXACT = new Set([
    "/login",
    "/manifest.webmanifest",
    "/favicon.ico",
    "/robots.txt",
    "/sitemap.xml",
    "/logout"
  ]);
  const isPublic =
    PUBLIC_EXACT.has(pathname) ||
    pathname.startsWith("/icons/") ||
    pathname === "/sw.js";

  if (isPublic) return context.next();

  const auth = context.cookies.get("auth")?.value || "";
  const U = Netlify.env.get("APP_USER") || "";
  const P = Netlify.env.get("APP_PASS") || "";
  const expected = await sha256Hex(`${U}:${P}`);

  if (auth === expected) return context.next();

  return Response.redirect(`/login?next=${encodeURIComponent(pathname + search)}`, 302);
};
