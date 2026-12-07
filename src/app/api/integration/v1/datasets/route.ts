import {handle} from "@/features/integration/http";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export const GET=(request:Request)=>handle(request,"datasets");
