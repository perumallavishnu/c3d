"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadSimple, FileArrowUp } from "@phosphor-icons/react";

const COLORS = ["White", "Black", "Grey", "Red", "Blue", "Green", "Yellow", "Orange", "Silk gold", "Silk copper", "Wood brown", "Skin tone"];

const inr = (p: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p / 100);

export function QuoteForm({ materials, account }: { materials: { key: string; label: string }[]; account: "ready" | "phone" | "guest" }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [estimate, setEstimate] = useState<{ estimate: number | null; grams: number | null; volumeCm3: number | null; sizeMm: number[] | null } | null>(null);
  const [busy, setBusy] = useState<"estimate" | "submit" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function send(estimateOnly: boolean) {
    if (!formRef.current || !file) {
      setError("Choose a file first.");
      return;
    }
    setError(null);
    setBusy(estimateOnly ? "estimate" : "submit");
    const data = new FormData(formRef.current);
    data.set("file", file);
    if (estimateOnly) data.set("estimateOnly", "1");
    try {
      const res = await fetch("/api/quotes", { method: "POST", body: data });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Upload failed");
      if (estimateOnly) setEstimate(json);
      else router.push(`/account/quotes/${json.id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <form ref={formRef} onSubmit={(e) => { e.preventDefault(); send(false); }} onChange={() => setEstimate(null)} className="grid gap-5">
      <label className={`layers flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border border-dashed p-10 text-center transition-colors focus-within:border-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${file ? "border-ink bg-gold-soft" : "border-ink/30 bg-paper hover:border-ink hover:bg-gold-soft"}`}>
        {file ? <FileArrowUp size={30} /> : <UploadSimple size={30} />}
        <span className="font-semibold">{file ? file.name : "Choose a 3D file"}</span>
        <span className="hint">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB · tap to change` : "STL, 3MF, OBJ or STEP · max 50 MB"}</span>
        <input type="file" accept=".stl,.3mf,.obj,.step,.stp" className="sr-only" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setEstimate(null); }} />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="material">Material</label>
          <select id="material" name="material" className="input" defaultValue="PLA">
            {materials.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="color">Colour</label>
          <select id="color" name="color" className="input">{COLORS.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <div className="field">
          <label htmlFor="quality">Finish</label>
          <select id="quality" name="quality" className="input" defaultValue="standard">
            <option value="draft">Draft (faster, visible layers)</option>
            <option value="standard">Standard</option>
            <option value="fine">Fine (smoothest, slower)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="infill">Strength (infill %)</label>
          <select id="infill" name="infill" className="input" defaultValue="20">
            <option value="10">10% light decor</option>
            <option value="20">20% everyday</option>
            <option value="40">40% strong</option>
            <option value="70">70% functional parts</option>
            <option value="100">100% solid</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="quantity">Quantity</label>
          <input id="quantity" name="quantity" type="number" min={1} max={500} defaultValue={1} className="input" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="notes">Notes (optional)</label>
        <textarea id="notes" name="notes" className="input" maxLength={1000} placeholder="Size in cm, which side faces up, what it is for, deadline." />
      </div>

      {estimate ? (
        <div className="rounded-[var(--radius-card)] bg-gold-soft p-5" aria-live="polite">
          {estimate.estimate ? (
            <>
              <p className="text-sm text-muted">Estimated price</p>
              <p className="num text-[2.2rem] font-semibold tracking-tight">{inr(estimate.estimate)}</p>
              <p className="num mt-1 text-sm text-muted">
                About {estimate.grams} g of filament · {estimate.volumeCm3?.toFixed(1)} cm³
                {estimate.sizeMm ? ` · ${estimate.sizeMm.map((n) => Math.round(n)).join(" × ")} mm` : ""}
              </p>
              <p className="hint mt-2">Shipping extra. Final price confirmed after a person checks the file.</p>
            </>
          ) : (
            <p className="text-sm">Instant estimates work for STL files. Submit this one and we will price it by hand.</p>
          )}
        </div>
      ) : null}

      {error ? <p className="err" role="alert">{error}</p> : null}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <button type="button" className="btn btn-ghost" disabled={!file || busy !== null} onClick={() => send(true)}>{busy === "estimate" ? "Measuring the model" : "See instant estimate"}</button>
        {account === "ready" ? (
          <button className="btn btn-primary" disabled={!file || busy !== null}>{busy === "submit" ? "Uploading" : "Request final quote"}</button>
        ) : (
          <a className="btn btn-primary" href={account === "phone" ? "/onboarding?next=/custom" : "/login?next=/custom"}>
            {account === "phone" ? "Add your phone to send it" : "Sign in to send it"}
          </a>
        )}
      </div>
    </form>
  );
}
