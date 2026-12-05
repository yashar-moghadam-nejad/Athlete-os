import type { SVGProps } from "react";
const paths: Record<string, string> = {
  brand: "M3 17 10 5l4 7 3-5 4 10M6 17h12",
  dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  activities: "M3 12h4l3-8 4 16 3-8h4",
  performance: "M3 3v18h18M6 16l5-5 4 3 6-7M17 7h4v4",
  recovery: "M20 14A8 8 0 0 1 10 4 8 8 0 1 0 20 14Z",
  health: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
  body: "M5 3h14v18H5z M9 7h6 M12 7v3",
  races: "M4 22V3 M4 3c5-4 10 4 16 0v10c-6 4-11-4-16 0",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2",
  more: "M4 6h16 M4 12h16 M4 18h16",
  running: "M14 3h.01 M13 7l-3 5 4 3 2 6 M10 12l-4 5H2 M7 9l4-3 5 4h5",
  cycling: "M5 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M19 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M5 18l5-9 5 9H5 M10 9h6l3 9 M8 6h4 M16 5h3",
  swimming: "M2 19q3-3 6 0t6 0t6 0 M2 23q3-3 6 0t6 0t6 0 M4 14l6-6 5 5 M10 8l5-5 4 3 M18 11h.01",
  gym: "M3 8v8 M7 5v14 M7 12h10 M17 5v14 M21 8v8",
  other: "M3 12h4l3-8 4 16 3-8h4",
};
export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: string }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name] ?? paths.other}/></svg>;
}
