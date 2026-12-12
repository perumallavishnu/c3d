import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import type { ReactElement } from "react";
import { render } from "@react-email/render";

/**
 * Sends through Resend's HTTP API when RESEND_API_KEY is set.
 * Without a key (local dev) the email is saved to storage/outbox so you can open it in a browser.
 */
export async function sendEmail(to: string, subject: string, element: ReactElement) {
  const html = await render(element);
  const text = await render(element, { plainText: true });
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    const dir = path.join(process.cwd(), "storage", "outbox");
    await mkdir(dir, { recursive: true });
    const file = path.join(dir, `${Date.now()}-${subject.replace(/[^a-z0-9]+/gi, "-").slice(0, 60)}.html`);
    await writeFile(file, `<!-- to: ${to} | subject: ${subject} -->\n${html}`);
    console.log(`[email:dev] ${to} | ${subject} -> ${file}`);
    return { ok: true, dev: true };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], reply_to: process.env.EMAIL_REPLY_TO, subject, html, text }),
    });
    if (!res.ok) console.error("[email] send failed", res.status, await res.text());
    return { ok: res.ok };
  } catch (err) {
    // Email must never break checkout. Log and move on.
    console.error("[email] send error", err);
    return { ok: false };
  }
}
