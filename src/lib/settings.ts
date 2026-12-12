import "server-only";
import { db } from "@/lib/db";

export async function getSettings() {
  return db.storeSetting.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}
