const ALLOWED_TARGETS = new Set(["truenas", "pdl8778"]);

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function resolveTarget(request) {
  const url = new URL(request.url);
  const fromQuery = (url.searchParams.get("target") || "").trim().toLowerCase();
  if (fromQuery) {
    return fromQuery;
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (contentType.includes("application/json")) {
    try {
      const body = await request.clone().json();
      if (body && typeof body.target === "string") {
        const fromBody = body.target.trim().toLowerCase();
        if (fromBody) {
          return fromBody;
        }
      }
    } catch {
      // Body JSON non valido o assente: gestito dal controllo successivo
    }
  }

  return "";
}

export async function onRequestPost(context) {
  const secret = context.env.WOL_SECRET;
  if (!secret) {
    return jsonResponse({ ok: false, message: "WOL_SECRET non configurato su Pages" }, 500);
  }

  const cfClientId = context.env.CF_ACCESS_CLIENT_ID;
  const cfClientSecret = context.env.CF_ACCESS_CLIENT_SECRET;
  if (!cfClientId || !cfClientSecret) {
    return jsonResponse(
      {
        ok: false,
        message: "CF_ACCESS_CLIENT_ID o CF_ACCESS_CLIENT_SECRET non configurati su Pages",
      },
      500
    );
  }

  const target = await resolveTarget(context.request);
  if (!ALLOWED_TARGETS.has(target)) {
    return jsonResponse(
      {
        ok: false,
        message: "Target non valido o mancante. Usa ?target=truenas oppure ?target=pdl8778",
      },
      400
    );
  }

  try {
    const workerUrl = `https://wol-true.mdv0.workers.dev/?target=${encodeURIComponent(target)}`;
    const resp = await fetch(workerUrl, {
      method: "POST",
      headers: {
        "X-Wol-Secret": secret,
        "CF-Access-Client-Id": cfClientId,
        "CF-Access-Client-Secret": cfClientSecret,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ target }),
    });

    const text = await resp.text();
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { ok: resp.ok, message: text || "Risposta non JSON dal Worker" };
    }

    return jsonResponse(payload, resp.status);
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        message: "Errore durante la chiamata al Worker wol-true",
        detail: err instanceof Error ? err.message : String(err),
      },
      502
    );
  }
}
