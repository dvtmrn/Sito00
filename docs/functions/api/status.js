export async function onRequestGet() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const resp = await fetch("https://true.dvtmrn.com", {
      method: "HEAD",
      redirect: "manual",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    // 200 (UI attiva), 302/401/403 (protetta da Access/Login) => il server risponde
    // 502/503/521/522/523/524/530 => tunnel o origine non raggiungibili (server spento)
    const isOnline = resp.status < 500;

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
