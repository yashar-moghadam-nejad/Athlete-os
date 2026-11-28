export const dynamic = "force-dynamic";
export function GET() { return Response.json({ status: "ok", service: "athlete-os" }, { headers: { "Cache-Control": "no-store" } }); }
