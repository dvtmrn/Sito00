export async function onRequestGet(context) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  const headers = {};
  if (context.env.CF_ACCESS_CLIENT_ID && context.env.CF_ACCESS_CLIENT_SECRET) {
    headers["CF-Access-Client-Id"] = context.env.CF_ACCESS_CLIENT_ID;
    headers["CF-Access-Client-Secret"] = context.env.CF_ACCESS_CLIENT_SECRET;
  }

  try {
    const resp = await fetch("https://true.dvtmrn.com", {
      method: "HEAD",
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

    // 200 (UI attiva) o 401/403 di TrueNAS => online; 502/503/530 => tunnel/host spento
    const isOnline = resp.status >= 200 && resp.status < 500;

    return new Response(
      JSON.stringify({
        online: isOnline,
        status: resp.status,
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
