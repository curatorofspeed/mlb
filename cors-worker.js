// PEN CORRIDOR — CORS proxy Worker
// Deploy at dash.cloudflare.com > Workers > Create > paste this > Deploy.
// Then in lateinning_pen_tracker.html set:
//   const PROXY = "https://YOUR-WORKER.workers.dev/?url=";
//
// Allowlist keeps it from being used as an open proxy.
const ALLOW = ["site.api.espn.com", "statsapi.mlb.com", "api.open-meteo.com"];

export default {
  async fetch(request) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "*",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const target = new URL(request.url).searchParams.get("url");
    if (!target) return new Response("missing ?url=", { status: 400, headers: cors });

    let host;
    try { host = new URL(target).hostname; }
    catch { return new Response("bad url", { status: 400, headers: cors }); }
    if (!ALLOW.includes(host))
      return new Response("host not allowed", { status: 403, headers: cors });

    const upstream = await fetch(target, { headers: { "User-Agent": "pen-corridor" } });
    const body = await upstream.arrayBuffer();
    return new Response(body, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": upstream.headers.get("Content-Type") || "application/json" },
    });
  },
};
