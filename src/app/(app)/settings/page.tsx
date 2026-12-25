"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [consentAnalytics, setConsentAnalytics] = useState(true);
  const [consentWellbeing, setConsentWellbeing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setTitle(user.title ?? "");
      setBio(user.bio ?? "");
      setConsentAnalytics(user.consentAnalytics);
      setConsentWellbeing(user.consentWellbeing);
    }
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, title, bio, consentAnalytics, consentWellbeing }),
      });
      if (!res.ok) {
        toast.error("Failed to update settings");
        return;
      }
      await refreshUser();
      toast.success("Profile and privacy preferences saved!");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Badge>Account & Privacy</Badge>
        <h1 className="font-heading text-3xl font-extrabold mt-1">Settings</h1>
        <p className="text-sm text-[#6C5D85]">Manage your personal profile, learning consent, and private wellbeing preferences.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Personal Profile</CardTitle>
            <CardDescription>Displayed inside multiplayer lobbies and cohort rosters.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Headline / Role Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Computer Science Student" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Bio</Label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Share your learning focus and career interests..." />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#2FA884]" /> Privacy & Consent Controls
            </CardTitle>
            <CardDescription>Data minimization built in: you control how optional reflections are handled.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#2E1A4D]">Aggregated Skill Analytics</p>
                <p className="text-xs text-[#6C5D85]">Include anonymized simulation scores in institutional cohort averages.</p>
              </div>
              <Switch checked={consentAnalytics} onCheckedChange={setConsentAnalytics} />
            </div>
            <div className="flex items-start justify-between gap-4 pt-4 border-t border-[#EFEAF9]">
              <div>
                <p className="text-sm font-bold text-[#2E1A4D]">Enable Optional Wellbeing Check-ins</p>
                <p className="text-xs text-[#6C5D85]">Always private, voluntary, and never shared with facilitators or institutions.</p>
              </div>
              <Switch checked={consentWellbeing} onCheckedChange={setConsentWellbeing} />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Preferences"}
        </Button>
      </form>
    </div>
  );
}
