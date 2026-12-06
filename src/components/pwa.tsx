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
  useEffect(() => {
    const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel("athlete-os-session") : null;
    const restore = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload(); };
    if (channel) channel.onmessage = event => {
      if (event.data === "signed-out" && location.pathname !== "/login") window.location.reload();
    };
    window.addEventListener("pageshow", restore);
    return () => { channel?.close(); window.removeEventListener("pageshow", restore); };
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

export function SignedOut() {
  useEffect(() => {
    if (typeof BroadcastChannel === "function") {
      const channel = new BroadcastChannel("athlete-os-session");
      channel.postMessage("signed-out");
      channel.close();
    }
    // Preserve public offline shells and remove any private entries from app-owned caches.
    if ("caches" in window) void caches.keys().then(keys => Promise.all(keys
      .filter(key => key.startsWith("athlete-os-"))
      .map(async key => {
        if (!key.startsWith("athlete-os-offline-")) return caches.delete(key);
        const cache = await caches.open(key);
        await Promise.all((await cache.keys()).filter(request =>
          request.url !== new URL("/pwa/offline-v1.html", location.origin).href,
        ).map(request => cache.delete(request)));
      }))).catch(() => {});
  }, []);
  return null;
}
