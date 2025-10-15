// Simple login: checks APP_USER + APP_PASS, sets cookie and redirects back
const enc = new TextEncoder();

async function sha256Hex(text) {
  const buf = enc.encode(text);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2,"0")).join("");
}

function page(errorMsg = "") {
  return `<!doctype html><html lang="nl"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Login</title>
<style>
  :root{--c:#3b82f6}
  body{font-family:system-ui;margin:24px;background:#0b1228;color:#fff}
  form{max-width:360px;background:#0f1733;padding:20px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.25)}
  input,button{font-size:18px;padding:12px;width:100%;margin:8px 0;border-radius:12px;border:0}
  input{background:#0b1228;color:#fff;outline:1px solid #20315e}
  button{background:var(--c);color:#fff}
  .err{color:#ff8a8a}
  .logo{display:block;margin:0 auto 12px auto;width:96px;height:96px;border-radius:20px;background:#0b1228;overflow:hidden}
  .logo img{width:100%;height:100%;object-fit:contain}
</style>
<h1 style="font-size:24px;margin:0 0 12px">Inloggen</h1>
<div class="logo"><img src="/icons/icon-192.png" alt="App icon"></div>
${errorMsg ? `<p class="err">${errorMsg}</p>` : ""}
<form method="POST">
  <input name="username" autocomplete="username" placeholder="Gebruikersnaam" required>
  <input name="password" type="password" autocomplete="current-password" placeholder="Wachtwoord" required>
  <button type="submit">Inloggen</button>
</form>`;
}

export default async (request, context) => {
  if (request.method === "POST") {
    const form = await request.formData();
    const u = (form.get("username") || "").trim();
    const p = (form.get("password") || "").trim();

    const U = Netlify.env.get("APP_USER") || "";
    const P = Netlify.env.get("APP_PASS") || "";

    if (u === U && p === P) {
      const token = await sha256Hex(`${U}:${P}`);
      context.cookies.set({
        name: "auth",
        value: token,
        httpOnly: true,
        secure: true,
        sameSite: "Lax",
        path: "/",
        maxAge: 60 * 60 * 8
      });

      const url = new URL(request.url);
      const next = url.searchParams.get("next") || "/";
      return Response.redirect(next, 302);
    }
    return new Response(page("Onjuiste gegevens."), { headers: { "content-type": "text/html" }, status: 401 });
  }

  return new Response(page(), { headers: { "content-type": "text/html" } });
};
