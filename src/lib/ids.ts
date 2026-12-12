import { randomInt } from "crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I confusion

function stamp() {
  const d = new Date();
  return `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function code(n: number) {
  let s = "";
  for (let i = 0; i < n; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}
/** Non-sequential so nobody can guess other people's order numbers. */
export const orderNumber = () => `C3D-${stamp()}-${code(5)}`;
export const quoteNumber = () => `Q-${stamp()}-${code(4)}`;
