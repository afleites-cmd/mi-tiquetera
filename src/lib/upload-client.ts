import { upload } from "@vercel/blob/client";
import { compressImage } from "./image-client";

const MAX_BYTES = 25 * 1024 * 1024;
const mb = (n: number) => (n / 1024 / 1024).toFixed(1) + " MB";

/**
 * Sube un archivo y devuelve su URL pública.
 * - Imágenes: se convierten a JPEG reducido en el navegador (HEIC/WebP incluidos).
 * - En producción el archivo va directo a Vercel Blob (sin pasar por el límite de 4,5 MB
 *   de las funciones de Vercel); en local pasa por /api/upload.
 */
export async function uploadFile(file: File): Promise<string> {
  const toSend = await compressImage(file);

  if (toSend.type.startsWith("image/") && !["image/jpeg", "image/png"].includes(toSend.type)) {
    throw new Error(
      `Este navegador no puede convertir la foto (${toSend.type || "formato desconocido"}, ${mb(toSend.size)}). Probá sacarla con "Sacar foto" o guardarla como JPG.`,
    );
  }
  if (toSend.size > MAX_BYTES) {
    throw new Error(`El archivo pesa ${mb(toSend.size)}; el máximo es 25 MB.`);
  }

  const modo = await fetch("/api/upload", { method: "GET" }).then((r) => r.json()).catch(() => ({ blob: false }));

  try {
    if (modo.blob) {
      const safe = toSend.name.replace(/[^\w.-]+/g, "_");
      const blob = await upload(`adjuntos/${safe}`, toSend, {
        access: "public",
        handleUploadUrl: "/api/upload",
        contentType: toSend.type,
      });
      return blob.url;
    }
    const fd = new FormData();
    fd.append("file", toSend);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) {
      if (res.status === 413) throw new Error(`El archivo (${mb(toSend.size)}) supera el límite del servidor.`);
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? `No se pudo subir el archivo (error ${res.status}).`);
    }
    return ((await res.json()) as { url: string }).url;
  } catch (err) {
    const msg = (err as Error).message || "";
    throw new Error(msg.startsWith("El archivo") || msg.startsWith("Este navegador") ? msg : `No se pudo subir "${toSend.name}" (${mb(toSend.size)}): ${msg || "error de red"}.`);
  }
}
