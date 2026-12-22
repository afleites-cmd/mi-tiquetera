"use client";

import { useEffect, useState } from "react";

function b64ToUint8(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

/** Activar/desactivar las notificaciones push en este dispositivo. */
export function Notificaciones({ compacto = false }: { compacto?: boolean }) {
  const [estado, setEstado] = useState<"cargando" | "no-soportado" | "sin-config" | "bloqueado" | "activo" | "inactivo" | "ios-instalar">("cargando");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [publicKey, setPublicKey] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (typeof window === "undefined") return;
      const esIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) { setEstado(esIos && !standalone ? "ios-instalar" : "no-soportado"); return; }
      const cfg = await fetch("/api/push").then((r) => r.json()).catch(() => ({ configurado: false }));
      if (!cfg.configurado) { setEstado("sin-config"); return; }
      setPublicKey(cfg.publicKey);
      if (Notification.permission === "denied") { setEstado("bloqueado"); return; }
      const reg = await navigator.serviceWorker.register("/sw.js");
      const sub = await reg.pushManager.getSubscription();
      setEstado(sub ? "activo" : "inactivo");
    })().catch(() => setEstado("no-soportado"));
  }, []);

  async function activar() {
    setBusy(true); setMsg(null);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { setEstado("bloqueado"); return; }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToUint8(publicKey!) });
      const res = await fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription: sub.toJSON(), userAgent: navigator.userAgent.slice(0, 300) }) });
      if (!res.ok) throw new Error("No se pudo guardar la suscripción");
      setEstado("activo"); setMsg("Notificaciones activadas en este dispositivo.");
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }

  async function desactivar() {
    setBusy(true); setMsg(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) { await fetch("/api/push", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) }); await sub.unsubscribe(); }
      setEstado("inactivo"); setMsg("Notificaciones desactivadas en este dispositivo.");
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }

  async function probar() {
    setBusy(true); setMsg(null);
    const r = await fetch("/api/push", { method: "PUT" });
    const b = await r.json().catch(() => ({}));
    setMsg(r.ok ? "Enviada: tiene que aparecer en unos segundos." : b.error ?? "No se pudo enviar.");
    setBusy(false);
  }

  const btn = "rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50";
  if (estado === "cargando") return null;
  if (compacto && estado !== "inactivo") return null;

  return (
    <section className={`rounded-xl border p-4 ${compacto ? "border-blue-200 bg-blue-50" : "border-gray-200 bg-white shadow-sm"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Notificaciones en este dispositivo</h2>
          <p className="text-sm text-gray-600">
            {estado === "activo" && "Activadas: vas a recibir avisos de lo que te toca (tickets, presupuestos, pedidos…)."}
            {estado === "inactivo" && "Activalas para enterarte en el momento de tickets nuevos, aprobaciones, pedidos y pagos."}
            {estado === "bloqueado" && "Las notificaciones están bloqueadas en el navegador. Permitilas desde la configuración del sitio y volvé a intentar."}
            {estado === "ios-instalar" && "En iPhone, primero agregá la app a la pantalla de inicio (Compartir → Agregar a inicio) y abrila desde ahí."}
            {estado === "no-soportado" && "Este navegador no permite notificaciones."}
            {estado === "sin-config" && "Las notificaciones todavía no están configuradas en el servidor (faltan las claves VAPID)."}
          </p>
        </div>
        <div className="flex gap-2">
          {estado === "inactivo" && <button onClick={activar} disabled={busy} className={`${btn} bg-blue-600 text-white hover:bg-blue-700`}>Activar notificaciones</button>}
          {estado === "activo" && <><button onClick={probar} disabled={busy} className={`${btn} border bg-white hover:bg-gray-50`}>Enviar prueba</button><button onClick={desactivar} disabled={busy} className={`${btn} border bg-white text-gray-600 hover:bg-gray-50`}>Desactivar</button></>}
        </div>
      </div>
      {msg && <p className="mt-2 text-sm text-gray-700">{msg}</p>}
    </section>
  );
}
