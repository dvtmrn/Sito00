export async function onRequestGet(context) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  const headers = {
    Accept: "application/json",
  };

  if (context.env.CF_ACCESS_CLIENT_ID && context.env.CF_ACCESS_CLIENT_SECRET) {
    headers["CF-Access-Client-Id"] = context.env.CF_ACCESS_CLIENT_ID;
    headers["CF-Access-Client-Secret"] = context.env.CF_ACCESS_CLIENT_SECRET;
  }

  try {
    const resp = await fetch("https://glances.mdv0.workers.dev", {
      method: "GET",
      headers,
      redirect: "manual",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    // Se Access risponde ancora 302 verso il login, il token non sta passando Access
    const location = resp.headers.get("location") || "";
    if (resp.status === 302 && location.includes("cloudflareaccess.com")) {
      return new Response(
        JSON.stringify({
          online: false,
          status: resp.status,
          error: "access_redirect",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
        }
      );
    }

    // 200 (dati Glances OK) o 401/403 applicativi => online; 502/503/530/5xx => host/tunnel spento o errore gateway
    const isOnline = resp.status >= 200 && resp.status < 500;

    let data = null;
    const contentType = resp.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      data = await resp.json().catch(() => null);
    } else {
      const rawText = await resp.text().catch(() => "");
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = rawText;
        }
      }
    }

    return new Response(
      JSON.stringify({
        online: isOnline,
        status: resp.status,
        data,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    clearTimeout(timeoutId);
    return new Response(
      JSON.stringify({
        online: false,
        reason: err instanceof Error && err.name === "AbortError" ? "timeout" : "unreachable",
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
