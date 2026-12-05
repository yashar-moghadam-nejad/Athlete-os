"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type InstallPrompt = Event & { prompt(): Promise<unknown> };
const InstallContext = createContext<(() => Promise<void>) | null>(null);

export function PwaProvider({ children }: { children: ReactNode }) {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    const offer = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    const installed = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
  useEffect(() => {
    if (!window.isSecureContext || !("serviceWorker" in navigator)) return;
    let active = true;
    const cleanup: (() => void)[] = [];
    void navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).then(registration => {
      if (!active) return;
      const watch = () => {
        const worker = registration.installing;
        if (!worker) return;
        const update = () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) setWaiting(registration.waiting ?? worker);
        };
        worker.addEventListener("statechange", update);
        cleanup.push(() => worker.removeEventListener("statechange", update));
      };
      if (registration.waiting && navigator.serviceWorker.controller) setWaiting(registration.waiting);
      watch();
      registration.addEventListener("updatefound", watch);
      cleanup.push(() => registration.removeEventListener("updatefound", watch));
    }).catch(() => { /* Online use remains available if service workers are disabled. */ });
    return () => { active = false; cleanup.forEach(remove => remove()); };
  }, []);
  async function install() {
    if (!prompt) return;
    setPrompt(null);
    await prompt.prompt();
  }
  function update() {
    if (!waiting) return;
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
    waiting.postMessage("activate-update");
    setWaiting(null);
  }
  return <InstallContext.Provider value={prompt ? install : null}>
    {waiting && <div className="pwa-update" role="status">به‌روزرسانی آماده است <button type="button" className="button" onClick={update}>بازخوانی و به‌روزرسانی</button></div>}
    {children}
  </InstallContext.Provider>;
}

export function InstallButton() {
  const install = useContext(InstallContext);
  return install && <button type="button" className="button primary" onClick={() => void install().catch(() => {})}>نصب برنامه</button>;
}
