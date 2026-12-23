import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";

/** The signed-in user, fresh from the database (role and phone are never trusted from the cookie). */
export async function getUser() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await db.user.findUnique({ where: { id } });
  // A blocked account is treated as signed out everywhere, even with a valid cookie.
  if (!user || user.blockedAt) return null;
  return user;
}

export async function requireUser(next = "/") {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Signed in AND has given name + phone. */
export async function requireCustomer(next = "/") {
  const user = await requireUser(next);
  if (!user.name || !user.phone) redirect(`/onboarding?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await getUser();
  if (!user || user.role !== "ADMIN") redirect("/");
  return user;
}

/** For server actions: throws instead of redirecting so a forged request fails loudly. */
export async function assertAdmin() {
  const user = await getUser();
  if (!user || user.role !== "ADMIN") throw new Error("Not allowed");
  return user;
}
