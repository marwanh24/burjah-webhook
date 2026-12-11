// Burjah — مرحّل ويبهوك سلة → طابور الطباعة
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const TOPIC = env.QUEUE_TOPIC || "burjah-print-a6d1e3ad3a1fc9677eb163b3af33d5a3";
    if (request.method === "GET") {
      return Response.json({ ok: true, service: "burjah-hook" });
    }
    if (request.method !== "POST") return new Response("method", { status: 405 });
    let body = {};
    try { body = await request.json(); } catch (_) {}
    const data = body.data ?? body;
    const msg = JSON.stringify({
      event: body.event ?? body.type ?? "order.created",
      id: data.id ?? data.order_id ?? null,
      ref: data.reference_id ?? data.reference ?? null,
      source: typeof data.source === "object" ? data.source?.slug : data.source,
      at: new Date().toISOString(),
    });
    const r = await fetch(`https://ntfy.sh/${TOPIC}`, {
      method: "POST",
      headers: { Title: "salla-event", Priority: "high" },
      body: msg,
    });
    return Response.json({ ok: r.ok, id: data.id ?? null });
  },
};
