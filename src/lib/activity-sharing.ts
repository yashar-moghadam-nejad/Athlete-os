// Only exact, same-origin activity share paths can survive the authentication flow.
// Never accept arbitrary URLs, query strings, encoded paths or redirect chains.
const sharePattern = /^\/share\/activity\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/\d{1,20}$/;

export function activitySharePath(athleteId: string, activityId: string) {
  return `/share/activity/${athleteId}/${activityId}`;
}

export function safeShareReturnTo(value: unknown): string | undefined {
  return typeof value === "string" && sharePattern.exec(value)?.[0] === value ? value : undefined;
}

export function authFlowPath(path: "/login" | "/change-password", returnTo: unknown, params: Record<string, string> = {}) {
  const query = new URLSearchParams(params);
  const target = safeShareReturnTo(returnTo);
  if (target) query.set("returnTo", target);
  return query.size ? path + "?" + query.toString() : path;
}
