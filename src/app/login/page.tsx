"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, Sparkles, ShieldCheck, Users, GraduationCap, Building2 } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/AuthProvider";

const DEMO_ACCOUNTS = [
  { role: "Student", email: "student@skillora.demo", desc: "Play games, assessments & skill radar", icon: GraduationCap, color: "text-[#7E6AE0] bg-[#EFEAF9]" },
  { role: "Facilitator", email: "facilitator@skillora.demo", desc: "Live rooms, Mission Creator & rubrics", icon: Users, color: "text-[#2FA884] bg-[#E8F7F2]" },
  { role: "Institution", email: "institution@skillora.demo", desc: "Aggregate campus analytics & cohorts", icon: Building2, color: "text-[#A4670F] bg-[#FFF6E6]" },
  { role: "Super Admin", email: "admin@skillora.demo", desc: "Users, content, plans & audit logs", icon: ShieldCheck, color: "text-[#A82A3F] bg-[#FDECF0]" },
];

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitLogin(loginEmail: string, loginPass: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Sign in failed");
        return;
      }
      await refreshUser();
      toast.success(`Welcome back, ${data.user.fullName}!`);
      router.push(data.redirectTo || "/dashboard");
    } catch {
      toast.error("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitLogin(email, password);
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-[46%] skillora-gradient text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#F28AB2]/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#8B7BEA]/30 blur-3xl" />

        <div className="relative z-10">
          <BrandLogo dark showTagline />
        </div>

        <div className="relative z-10 space-y-5 max-w-md">
          <Badge className="bg-white/15 text-white border border-white/20 backdrop-blur-sm">
            <Sparkles className="h-3 w-3" /> Platform Simulasi Digital
          </Badge>
          <h1 className="font-heading text-4xl font-extrabold leading-tight">
            Latih keputusan dunia nyata sebelum memulai karier.
          </h1>
          <p className="text-white/80 leading-relaxed">
            Mainkan skenario, roleplay, Quiz Battle, dan board game bersama teman.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-sm text-white/75">
          <span>Game Interaktif</span>
          <span>•</span>
          <span>Ruang Langsung</span>
          <span>•</span>
          <span>Profil Skill</span>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden mb-4">
            <BrandLogo showTagline />
          </div>

          <div>
            <h2 className="font-heading text-3xl font-extrabold text-[#2E1A4D]">Selamat datang kembali</h2>
            <p className="mt-1.5 text-sm text-[#6C5D85]">
              Masuk untuk melanjutkan permainan dan melihat perkembangan skill.
            </p>
          </div>

          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Alamat email</Label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-[#968CB0] absolute left-3.5 top-3" />
                    <Input
                      id="email"
                      type="email"
                      required
                      placeholder="you@university.ac.id"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">Kata sandi</Label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-[#968CB0] absolute left-3.5 top-3" />
                    <Input
                      id="password"
                      type="password"
                      required
                      placeholder="Masukkan kata sandi"
                      className="pl-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? "Memproses..." : "Masuk"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              <p className="mt-5 text-center text-sm text-[#6C5D85]">
                Baru di SKILLORA?{" "}
                <Link href="/register" className="font-semibold text-[#7E6AE0] hover:underline">
                  Buat akun
                </Link>
              </p>
            </CardContent>
          </Card>

          {/* Clearly Labeled Demo Preview Logins */}
          <div className="rounded-2xl border border-[#E4D9F7] bg-[#F6F3FC] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#321652]">
                Akses Demo
              </span>
              <Badge variant="outline" className="text-[10px]">
                Kata sandi: Skillora2026!
              </Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword("Skillora2026!");
                      submitLogin(acc.email, "Skillora2026!");
                    }}
                    className="flex items-start gap-2.5 rounded-xl border border-[#E2DAF4] bg-white p-2.5 text-left transition-all hover:border-[#7E6AE0] hover:shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${acc.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#2E1A4D]">{acc.role}</p>
                      <p className="text-[10px] leading-snug text-[#6C5D85]">{acc.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
