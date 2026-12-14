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
    const resp = await fetch("https://truestatus.mdv0.workers.dev", {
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
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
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

    const hasParsedObj = typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
    const isOnline =
      hasParsedObj && typeof parsed.online === "boolean"
        ? parsed.online
        : resp.status >= 200 && resp.status < 500;

    const payload = hasParsedObj
      ? Object.assign({ status: resp.status }, parsed, { online: isOnline })
      : { online: isOnline, status: resp.status, data: parsed };

    return new Response(JSON.stringify(payload), {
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
