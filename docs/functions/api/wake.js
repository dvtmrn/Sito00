export async function onRequestPost(context) {
  const secret = context.env.WOL_SECRET;
  if (!secret) {
    return new Response(
      JSON.stringify({ ok: false, message: "WOL_SECRET non configurato su Pages" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const cfClientId = context.env.CF_ACCESS_CLIENT_ID;
  const cfClientSecret = context.env.CF_ACCESS_CLIENT_SECRET;
  if (!cfClientId || !cfClientSecret) {
    return new Response(
      JSON.stringify({
        ok: false,
        message: "CF_ACCESS_CLIENT_ID o CF_ACCESS_CLIENT_SECRET non configurati su Pages",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  try {
    const resp = await fetch("https://wol-true.mdv0.workers.dev", {
      method: "POST",
      headers: {
        "X-Wol-Secret": secret,
        "CF-Access-Client-Id": cfClientId,
        "CF-Access-Client-Secret": cfClientSecret,
        "Content-Type": "application/json",
      },
    });

    const text = await resp.text();
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { ok: resp.ok, message: text || "Risposta non JSON dal Worker" };
    }

    return new Response(JSON.stringify(payload), {
      status: resp.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        message: "Errore durante la chiamata al Worker wol-true",
        detail: err instanceof Error ? err.message : String(err),
      }),
      {
        status: 502,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
