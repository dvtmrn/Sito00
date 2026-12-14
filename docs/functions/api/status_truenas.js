export async function onRequestGet(context) {
  const endpoint = "https://truestatus.mdv00.workers.dev";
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
    const resp = await fetch(endpoint, {
      method: "GET",
      headers,
      redirect: "manual",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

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
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const rawText = await resp.text().catch(() => "");
    let parsed = {};
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {};
      }
    }

    const onlineStatuses = new Set([200, 204, 301, 302, 307, 308, 401, 403]);
    const isOnline =
      typeof parsed.online === "boolean"
        ? parsed.online
        : onlineStatuses.has(resp.status);

    const body = {
      online: isOnline,
      status: parsed.status ?? resp.status,
    };
    if (parsed.reason) {
      body.reason = parsed.reason;
    }

    return new Response(JSON.stringify(body), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    clearTimeout(timeoutId);
    return new Response(
      JSON.stringify({
        online: false,
        status: null,
        reason:
          err instanceof Error && err.name === "AbortError"
            ? "timeout"
            : "unreachable",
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
