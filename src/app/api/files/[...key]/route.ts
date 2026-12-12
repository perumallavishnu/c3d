import { NextResponse } from "next/server";
import { getFile } from "@/lib/storage";
import { getUser } from "@/lib/session";
import { db } from "@/lib/db";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", stl: "model/stl", "3mf": "model/3mf", obj: "model/obj", step: "model/step" };

export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (key.startsWith("private/")) {
    const user = await getUser();
    if (!user) return new NextResponse("Not found", { status: 404 });
    if (user.role !== "ADMIN") {
      const owns = await db.quote.findFirst({ where: { fileKey: key, userId: user.id }, select: { id: true } });
      if (!owns) return new NextResponse("Not found", { status: 404 });
    }
  }
  try {
    const bytes = await getFile(key);
    const ext = key.split(".").pop() ?? "";
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": TYPES[ext] ?? "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": key.startsWith("public/") ? "public, max-age=31536000, immutable" : "private, no-store",
        ...(key.startsWith("private/") ? { "Content-Disposition": `attachment; filename="model.${ext}"` } : {}),
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
