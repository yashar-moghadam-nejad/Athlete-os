"use client";

import { useState } from "react";
import { activitySharePath } from "../lib/activity-sharing";

export function ActivityShare({ athleteId, activityId }: { athleteId: string; activityId: string }) {
  const [status, setStatus] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const url = () => new URL(activitySharePath(athleteId, activityId), window.location.origin).href;

  async function copyLink() {
    const link = url();
    setStatus("");
    setManualUrl("");
    try {
      await navigator.clipboard.writeText(link);
      setStatus("لینک کپی شد.");
    } catch {
      setManualUrl(link);
      setStatus("لینک را انتخاب و کپی کنید.");
    }
  }

  async function share() {
    setStatus("");
    setManualUrl("");
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "فعالیت ورزشی | Athlete OS", url: url() });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    await copyLink();
  }

  return <div>
    <div className="toolbar">
      <button type="button" className="button" onClick={share}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
          <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>
        </svg>
        اشتراک‌گذاری
      </button>
      <button type="button" className="button" onClick={copyLink}>کپی لینک</button>
    </div>
    <p className="metric-note" role="status">{status}</p>
    {manualUrl && <label className="field">لینک فعالیت<input dir="ltr" readOnly value={manualUrl} onFocus={event => event.currentTarget.select()} /></label>}
  </div>;
}
