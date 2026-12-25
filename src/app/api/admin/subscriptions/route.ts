import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { readLearningStore, saveLearningRecords } from "@/lib/repositories/learning";

const subscriptionSchema = z.object({
  id: z.string().min(1),
  plan: z.enum(["starter", "campus", "enterprise"]),
  seats: z.number().int().min(1).max(1000000),
  status: z.enum(["active", "trial", "past_due"]),
  renewalDate: z.string().date(),
});

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Administrator account required" }, { status: 403 });
  }
  const parsed = subscriptionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid subscription" }, { status: 400 });
  }
  const store = await readLearningStore(["subscription"]);
  const subscription = store.subscriptions.find((item) => item.id === parsed.data.id);
  if (!subscription) return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
  if (parsed.data.seats < subscription.usedSeats) {
    return NextResponse.json({ error: "Seat count cannot be below seats in use" }, { status: 400 });
  }
  Object.assign(subscription, parsed.data);
  const institution = store.institutions.find((item) => item.id === subscription.institutionId);
  if (institution) institution.plan = subscription.plan;
  await saveLearningRecords(store, [{ kind: "subscription", id: subscription.id,
    ownerId: subscription.institutionId, value: subscription }]);
  return NextResponse.json({ subscription });
}
