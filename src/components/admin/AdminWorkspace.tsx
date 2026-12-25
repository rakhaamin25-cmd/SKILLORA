"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Building2, Gamepad2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SubscriptionEditor } from "./SubscriptionEditor";
import type { EvaluationRecord, GameItem, GameSession, Institution, SafeUser, SubscriptionRecord } from "@/lib/types";

interface AdminData {
  users: SafeUser[];
  institutions: Institution[];
  games: GameItem[];
  sessions: GameSession[];
  evaluations: EvaluationRecord[];
  subscriptions: SubscriptionRecord[];
}

const links = [["", "Overview"], ["users", "Users"], ["institutions", "Institutions"],
  ["content", "Content"], ["subscriptions", "Subscriptions"], ["analytics", "Analytics"]];

export function AdminWorkspace({ section = "" }: { section?: string }) {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/admin/overview").then((response) => {
      if (!response.ok) throw new Error("Unable to load");
      return response.json();
    }).then(setData).catch(() => setError(true));
  }, []);
  if (error) return <Card className="p-6">Unable to load the administration workspace.</Card>;
  if (!data) return <div className="h-64 rounded-3xl bg-[#EFEAF8] animate-pulse" />;
  const title = links.find(([key]) => key === section)?.[1];
  if (!title) return <Card className="p-6">Section not found. <Link href="/admin">Return to overview</Link></Card>;
  const average = data.evaluations.length
    ? Math.round(data.evaluations.reduce((sum, item) => sum + item.overallScore, 0) / data.evaluations.length) : null;
  return <div className="space-y-6">
    <header><Badge>Administration workspace</Badge><h1 className="mt-2 font-heading text-3xl font-extrabold">{title}</h1></header>
    <nav aria-label="Administration sections" className="flex flex-wrap gap-2">
      {links.map(([key, label]) => <Link key={key} href={key ? `/admin/${key}` : "/admin"}
        className={`rounded-xl px-3 py-2 text-sm font-semibold ${key === section ? "bg-[#7E6AE0] text-white" : "bg-white text-[#321652]"}`}>{label}</Link>)}
    </nav>
    {(!section || section === "analytics") && <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[
        ["Users", data.users.length, Users], ["Institutions", data.institutions.length, Building2],
        ["Games", data.games.length, Gamepad2], ["Average score", average ?? "—", Activity],
      ].map(([label, value, Icon]) => {
        const MetricIcon = Icon as typeof Activity;
        return <Card key={String(label)} className="p-5"><MetricIcon className="mb-3 h-5 w-5 text-[#7E6AE0]" />
          <p className="text-xs text-[#6C5D85]">{String(label)}</p><p className="font-heading text-2xl font-bold">{String(value)}</p></Card>;
      })}
    </div>}
    {section === "analytics" && <Card><CardHeader><CardTitle>Participation</CardTitle></CardHeader>
      <CardContent><p className="text-sm">{data.sessions.length} sessions · {data.evaluations.length} evaluations</p></CardContent></Card>}
    {section === "users" && <Card><CardHeader><CardTitle>User directory</CardTitle></CardHeader>
      <CardContent className="space-y-2">{data.users.map((user) => <div key={user.id} className="flex justify-between rounded-xl bg-[#F5F2FB] p-3 text-sm">
        <b>{user.fullName}</b><span className="capitalize">{user.role.replace("_", " ")}</span></div>)}</CardContent></Card>}
    {section === "institutions" && <Card><CardHeader><CardTitle>Institutions</CardTitle></CardHeader>
      <CardContent className="space-y-2">{data.institutions.map((item) => <div key={item.id} className="rounded-xl bg-[#F5F2FB] p-3 text-sm">
        <b>{item.name}</b><p>{item.city} · {item.plan}</p></div>)}</CardContent></Card>}
    {section === "content" && <Card><CardHeader><CardTitle>Game content</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        <Link href="/facilitator/missions" className="mb-3 inline-block text-sm font-semibold text-[#7E6AE0]">Open Mission Creator →</Link>
        {data.games.map((game) => <div key={game.id} className="rounded-xl bg-[#F5F2FB] p-3 text-sm">
          <Link href={`/games/${game.slug}`} className="font-semibold text-[#321652]">{game.title}</Link> · {game.category}</div>)}
      </CardContent></Card>}
    {section === "subscriptions" && <Card><CardHeader><CardTitle>Subscription overview</CardTitle></CardHeader>
      <CardContent className="space-y-3">{data.subscriptions.map((item) => <div key={item.id} className="rounded-xl bg-[#F5F2FB] p-3 text-sm">
        <b>{item.institutionName}</b><p className="capitalize">{item.plan} · {item.status} · {item.usedSeats}/{item.seats} seats</p>
        {editingSubscription === item.id
          ? <SubscriptionEditor subscription={item} onCancel={() => setEditingSubscription(null)} onSaved={(updated) => {
              setData((previous) => previous && { ...previous, subscriptions: previous.subscriptions.map((s) => s.id === updated.id ? updated : s) });
              setEditingSubscription(null);
            }} />
          : <button className="mt-2 font-semibold text-[#7E6AE0]" onClick={() => setEditingSubscription(item.id)}>Edit subscription</button>}
      </div>)}</CardContent></Card>}
    {!section && <Card className="p-5"><h2 className="font-heading text-lg font-bold">Workspace shortcuts</h2>
      <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-[#7E6AE0]">
        <Link href="/admin/analytics">View analytics →</Link><Link href="/admin/content">Browse content →</Link>
        <Link href="/facilitator/missions">Mission Creator →</Link>
      </div></Card>}
  </div>;
}
