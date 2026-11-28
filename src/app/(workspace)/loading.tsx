import { Panel } from "../../components/ui";
export default function Loading() { return <Panel><p role="status" className="muted">در حال بارگذاری…</p><div className="skeleton" aria-hidden="true"/><div className="skeleton" aria-hidden="true"/></Panel>; }
