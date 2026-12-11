// Burjah — مرحّل ويبهوك سلة إلى طابور الطباعة
// يستقبل order.created من سلة، ويرسل معرّف الطلب إلى موضوع ntfy خاص.
const TOPIC = Deno.env.get("QUEUE_TOPIC") ?? "burjah-print-a6d1e3ad3a1fc9677eb163b3af33d5a3";
const SECRET = Deno.env.get("HOOK_SECRET") ?? "";

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);
  if (req.method === "GET") {
    return new Response(JSON.stringify({ ok: true, service: "burjah-webhook" }), {
      headers: { "content-type": "application/json" },
    });
  }
  if (req.method !== "POST") return new Response("method", { status: 405 });
  if (SECRET && url.searchParams.get("k") !== SECRET) return new Response("forbidden", { status: 403 });

  let body: any = {};
  try { body = await req.json(); } catch { /* ignore */ }

  const event = body?.event ?? body?.type ?? "order.created";
  const data = body?.data ?? body;
  const id = data?.id ?? data?.order_id ?? null;
  const ref = data?.reference_id ?? data?.reference ?? null;
  const source = typeof data?.source === "object" ? data?.source?.slug : data?.source;

  const msg = JSON.stringify({ event, id, ref, source, at: new Date().toISOString() });
  const r = await fetch(`https://ntfy.sh/${TOPIC}`, {
    method: "POST",
    headers: { Title: "salla-event", Priority: "high" },
    body: msg,
  });
  return new Response(JSON.stringify({ ok: r.ok, event, id }), {
    headers: { "content-type": "application/json" },
  });
});
