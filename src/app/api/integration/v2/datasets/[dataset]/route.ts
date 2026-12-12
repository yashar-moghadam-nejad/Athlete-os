import {handle} from "@/features/integration/v2/http";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(request:Request,{params}:{params:Promise<{dataset:string}>}) {
  return handle(request,"describe",(await params).dataset);
}
