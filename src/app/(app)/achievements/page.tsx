"use client";

import { useEffect, useState } from "react";
import { Award, Flame, Trophy, Zap } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/primitives";
import { calculateLevel } from "@/lib/utils";
import type { AchievementBadge, NotificationItem } from "@/lib/types";

export default function AchievementsPage() {
  const { user } = useAuth();
  const [badges, setBadges] = useState<AchievementBadge[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [progress, setProgress] = useState<{ xp: number; streakDays: number } | null>(null);

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.json())
      .then((d) => {
        setBadges(d.achievements ?? []);
        setNotifications(d.notifications ?? []);
        setProgress(d.progress ?? null);
      });
  }, []);

  const lv = calculateLevel(progress?.xp ?? user?.xp ?? 0);

  return (
    <div className="space-y-6">
      <div>
        <Badge>XP & Recognition</Badge>
        <h1 className="font-heading text-3xl font-extrabold mt-1">Achievements</h1>
        <p className="text-sm text-[#6C5D85]">Celebrate milestones earned through thoughtful decisions, teamwork, and reflection.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="skillora-gradient text-white">
          <CardContent className="p-6 space-y-2">
            <Trophy className="h-6 w-6 text-[#FFD166]" />
            <p className="text-xs text-white/80 font-semibold uppercase">Current Rank</p>
            <p className="font-heading text-2xl font-extrabold">Level {lv.level} · {lv.title}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-2">
            <Zap className="h-6 w-6 text-[#7E6AE0]" />
            <p className="text-xs text-[#6C5D85] font-semibold uppercase">Lifetime Experience</p>
            <p className="font-heading text-2xl font-extrabold text-[#2E1A4D]">{(progress?.xp ?? user?.xp ?? 0).toLocaleString()} XP</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-2">
            <Flame className="h-6 w-6 text-[#E5A13B]" />
            <p className="text-xs text-[#6C5D85] font-semibold uppercase">Active Streak</p>
            <p className="font-heading text-2xl font-extrabold text-[#2E1A4D]">{progress?.streakDays ?? user?.streakDays ?? 1} Days</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {badges.map((b) => (
          <Card key={b.id} className={b.unlocked ? "border-[#D9CBF3]" : "opacity-70"}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${b.unlocked ? "skillora-gradient text-white" : "bg-[#EFEAF8] text-[#8E83A8]"}`}>
                  <Award className="h-5 w-5" />
                </div>
                <Badge variant={b.unlocked ? "success" : "neutral"}>
                  {b.unlocked ? "Unlocked" : `${b.progress}%`}
                </Badge>
              </div>
              <div>
                <h3 className="font-heading font-bold text-base">{b.title}</h3>
                <p className="text-xs text-[#6C5D85] mt-1">{b.description}</p>
              </div>
              <Progress value={b.progress} />
              <p className="text-[11px] font-semibold text-[#7E6AE0]">Bonus: +{b.xpBonus} XP</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {notifications.length > 0 && (
        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="font-heading font-bold text-lg">Recent Notifications</h2>
            <div className="space-y-2">
              {notifications.map((n) => (
                <div key={n.id} className="rounded-xl border border-[#EFEAF8] bg-[#F5F2FB] p-3.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-[#2E1A4D]">{n.title}</p>
                    <p className="text-xs text-[#6C5D85] mt-0.5">{n.message}</p>
                  </div>
                  <Badge variant={n.type === "success" ? "success" : n.type === "invite" ? "default" : "neutral"}>
                    {n.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
