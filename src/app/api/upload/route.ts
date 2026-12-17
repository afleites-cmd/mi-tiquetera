import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSessionUser } from "@/lib/auth";

/**
 * /api/upload
 *  GET  → { blob: true|false }  (si hay Vercel Blob configurado)
 *  POST JSON  → protocolo de subida directa a Vercel Blob desde el navegador
 *               (el archivo no pasa por esta función, así no hay límite de 4,5 MB)
 *  POST multipart (campo "file") → guardado local en public/uploads/ (desarrollo)
 */
const ALLOWED = ["application/pdf", "image/jpeg", "image/png"];
const MAX_BYTES = 25 * 1024 * 1024;

export async function GET() {
  return NextResponse.json({ blob: !!process.env.BLOB_READ_WRITE_TOKEN });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  if (req.headers.get("content-type")?.includes("application/json")) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json({ error: "Vercel Blob no está configurado." }, { status: 500 });
    }
    try {
      const body = (await req.json()) as HandleUploadBody;
      const json = await handleUpload({
        body,
        request: req,
        onBeforeGenerateToken: async () => ({
          allowedContentTypes: ALLOWED,
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId: user.id }),
        }),
        onUploadCompleted: async () => {},
      });
      return NextResponse.json(json);
    } catch (err) {
      console.error("[upload/blob]", err);
      return NextResponse.json({ error: (err as Error).message }, { status: 400 });
    }
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Falta el archivo" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Sólo PDF, JPG o PNG" }, { status: 415 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Archivo mayor a 25 MB" }, { status: 413 });

  const ext = path.extname(file.name).toLowerCase() || { "application/pdf": ".pdf", "image/jpeg": ".jpg", "image/png": ".png" }[file.type]!;
  const name = `${randomUUID()}${ext}`;
  try {
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ url: `/uploads/${name}` });
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json({ error: "No se pudo guardar el archivo." }, { status: 500 });
  }
}
