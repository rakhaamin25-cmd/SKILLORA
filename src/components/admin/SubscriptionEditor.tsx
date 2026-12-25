"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";
import type { SubscriptionRecord } from "@/lib/types";

export function SubscriptionEditor({ subscription, onSaved, onCancel }: {
  subscription: SubscriptionRecord;
  onSaved: (value: SubscriptionRecord) => void;
  onCancel: () => void;
}) {
  const [plan, setPlan] = useState(subscription.plan);
  const [status, setStatus] = useState(subscription.status);
  const [seats, setSeats] = useState(subscription.seats);
  const [renewalDate, setRenewalDate] = useState(subscription.renewalDate.slice(0, 10));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/subscriptions", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: subscription.id, plan, status, seats, renewalDate }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save subscription");
      onSaved(result.subscription);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save subscription");
    } finally {
      setBusy(false);
    }
  }
  return <form onSubmit={submit} className="grid gap-3 rounded-xl border border-[#E2DAF4] p-4 sm:grid-cols-2">
    <div><Label htmlFor="subscription-plan">Plan</Label>
      <Select id="subscription-plan" value={plan} onChange={(e) => setPlan(e.target.value as typeof plan)}>
        <option value="starter">Starter</option><option value="campus">Campus</option><option value="enterprise">Enterprise</option>
      </Select></div>
    <div><Label htmlFor="subscription-status">Status</Label>
      <Select id="subscription-status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
        <option value="active">Active</option><option value="trial">Trial</option><option value="past_due">Past due</option>
      </Select></div>
    <div><Label htmlFor="subscription-seats">Seats</Label>
      <Input id="subscription-seats" type="number" min={Math.max(1, subscription.usedSeats)} required value={seats}
        onChange={(e) => setSeats(Number(e.target.value))} /></div>
    <div><Label htmlFor="subscription-renewal">Renewal date</Label>
      <Input id="subscription-renewal" type="date" required value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} /></div>
    {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
    <div className="flex gap-2 sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
      <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button></div>
  </form>;
}
