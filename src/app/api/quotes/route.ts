import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { rateLimit } from "@/lib/ratelimit";
import { putFile, sniffModel } from "@/lib/storage";
import { stlStats, estimatePaise, MATERIALS, QUALITY, type MaterialKey } from "@/lib/stl";
import { quoteNumber } from "@/lib/ids";
import { sendEmail } from "@/lib/email/send";
import { QuoteReceivedEmail, AdminNewQuoteEmail } from "@/lib/email/templates";

const MAX_BYTES = 50 * 1024 * 1024;

const fields = z.object({
  material: z.enum(Object.keys(MATERIALS) as [MaterialKey, ...MaterialKey[]]),
  color: z.string().trim().min(2).max(30),
  quality: z.enum(Object.keys(QUALITY) as ["draft", "standard", "fine"]),
  infill: z.coerce.number().int().min(10).max(100),
  quantity: z.coerce.number().int().min(1).max(500),
  notes: z.string().trim().max(1000).optional(),
  estimateOnly: z.string().optional(),
});

// Uploads use a route (not a server action) so files up to 50 MB work. Same-origin check blocks CSRF.
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== new URL(req.url).host) return NextResponse.json({ error: "Bad origin" }, { status: 403 });

  const user = await getUser();

  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_BYTES + 1024 * 64) return NextResponse.json({ error: "File is larger than 50 MB." }, { status: 413 });

  const form = await req.formData();
  const parsed = fields.safeParse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
  if (!parsed.success) return NextResponse.json({ error: "Check the print options." }, { status: 400 });
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Choose a file." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File is larger than 50 MB." }, { status: 413 });

  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = sniffModel(file.name, bytes);
  if (!kind) return NextResponse.json({ error: "Upload an STL, 3MF, OBJ or STEP file." }, { status: 400 });

  const o = parsed.data;
  const stats = kind.ext === "stl" ? stlStats(bytes) : null;
  const estimate = stats ? estimatePaise(stats.volumeCm3, o.material, o.infill, o.quality, o.quantity) : null;

  // Instant price preview without saving anything.
  // Guests may measure a file (nothing is stored); saving a quote needs an account with a phone.
  if (o.estimateOnly === "1") {
    const who = user?.id ?? `ip:${(req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown"}`;
    if (!(await rateLimit(`estimate:${who}`, user ? 40 : 15, 3600))) return NextResponse.json({ error: "Too many estimates. Try later." }, { status: 429 });
    return NextResponse.json({ estimate: estimate?.totalPaise ?? null, grams: estimate?.grams ?? null, volumeCm3: stats?.volumeCm3 ?? null, sizeMm: stats?.size ?? null });
  }

  if (!user) return NextResponse.json({ error: "Sign in to send this file for a quote." }, { status: 401 });
  if (!user.name || !user.phone) return NextResponse.json({ error: "Add your name and phone first." }, { status: 403 });
  if (!(await rateLimit(`quote:${user.id}`, 10, 3600))) return NextResponse.json({ error: "Too many uploads this hour." }, { status: 429 });

  const key = await putFile("private", kind.ext, bytes, kind.type);
  const quote = await db.quote.create({
    data: {
      number: quoteNumber(),
      userId: user.id,
      fileKey: key,
      fileName: file.name.replace(/[^\w.\- ]+/g, "_").slice(0, 120),
      fileBytes: file.size,
      volumeCm3: stats?.volumeCm3 ?? null,
      material: o.material,
      color: o.color,
      quality: o.quality,
      infillPercent: o.infill,
      quantity: o.quantity,
      notes: o.notes || null,
      estimatePaise: estimate?.totalPaise ?? null,
    },
  });

  await sendEmail(user.email, `We got your model (${quote.number})`, QuoteReceivedEmail({ quote }));
  const admin = (process.env.ADMIN_EMAILS ?? "").split(",")[0]?.trim();
  if (admin) await sendEmail(admin, `New quote request ${quote.number}`, AdminNewQuoteEmail({ quote, customer: user }));

  return NextResponse.json({ ok: true, id: quote.id, number: quote.number });
}
