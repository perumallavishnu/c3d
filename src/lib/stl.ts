// Volume of an STL mesh via the signed-tetrahedron method. Works for binary and ASCII files.
// Used for the instant estimate on the custom print page; the owner still confirms by hand.

type V = [number, number, number];

function signed(a: V, b: V, c: V) {
  return (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
}

export function stlStats(buf: Buffer): { volumeCm3: number; triangles: number; size: V } | null {
  let vol = 0;
  let tris = 0;
  const min: V = [Infinity, Infinity, Infinity];
  const max: V = [-Infinity, -Infinity, -Infinity];
  const track = (v: V) => {
    for (let i = 0; i < 3; i++) {
      if (v[i] < min[i]) min[i] = v[i];
      if (v[i] > max[i]) max[i] = v[i];
    }
  };

  const count = buf.length >= 84 ? buf.readUInt32LE(80) : 0;
  const isBinary = buf.length === 84 + count * 50 && count > 0;

  if (isBinary) {
    for (let i = 0; i < count; i++) {
      const o = 84 + i * 50 + 12;
      const a: V = [buf.readFloatLE(o), buf.readFloatLE(o + 4), buf.readFloatLE(o + 8)];
      const b: V = [buf.readFloatLE(o + 12), buf.readFloatLE(o + 16), buf.readFloatLE(o + 20)];
      const c: V = [buf.readFloatLE(o + 24), buf.readFloatLE(o + 28), buf.readFloatLE(o + 32)];
      vol += signed(a, b, c);
      track(a); track(b); track(c);
      tris++;
    }
  } else {
    const text = buf.toString("latin1");
    const re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g;
    const pts: V[] = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      pts.push([Number(m[1]), Number(m[2]), Number(m[3])]);
      if (pts.length === 3) {
        vol += signed(pts[0], pts[1], pts[2]);
        pts.forEach(track);
        pts.length = 0;
        tris++;
      }
    }
  }
  if (!tris || !Number.isFinite(vol)) return null;
  return { volumeCm3: Math.abs(vol) / 1000, triangles: tris, size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]] };
}

export const MATERIALS = {
  PLA: { density: 1.24, ratePerGramPaise: 300, label: "PLA (matte, everyday)" },
  "PLA Silk": { density: 1.24, ratePerGramPaise: 400, label: "PLA Silk (shiny, gold and copper looks)" },
  PETG: { density: 1.27, ratePerGramPaise: 400, label: "PETG (tough, heat and water resistant)" },
  TPU: { density: 1.21, ratePerGramPaise: 700, label: "TPU (flexible, rubbery)" },
} as const;
export type MaterialKey = keyof typeof MATERIALS;

export const QUALITY = { draft: 0.85, standard: 1, fine: 1.35 } as const;

/** Rough price: shells plus infill share of the volume, times material rate, plus a setup fee. */
export function estimatePaise(volumeCm3: number, material: MaterialKey, infill: number, quality: keyof typeof QUALITY, qty: number) {
  const m = MATERIALS[material];
  const solidShare = 0.3 + 0.7 * (infill / 100); // walls and top/bottom are always solid
  const grams = volumeCm3 * m.density * solidShare;
  const perPiece = Math.max(9900, Math.round(grams * m.ratePerGramPaise * QUALITY[quality]));
  const setup = 4900;
  return { grams: Math.round(grams), totalPaise: perPiece * qty + setup };
}
