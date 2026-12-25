"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { useAuth } from "@/components/providers/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "facilitator" | "institution">("student");
  const [institutionCode, setInstitutionCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          role,
          institutionCode: institutionCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create account");
        return;
      }
      await refreshUser();
      toast.success("Account created! Welcome to SKILLORA.");
      router.push(data.redirectTo || "/dashboard");
    } catch {
      toast.error("Network error during registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo showTagline />
          </div>
          <h1 className="font-heading text-3xl font-extrabold text-[#2E1A4D] pt-2">
            Mulai perjalanan SKILLORA
          </h1>
          <p className="text-sm text-[#6C5D85]">
            Buat akun untuk mulai belajar dan memperoleh XP awal.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Nama lengkap</Label>
                <div className="relative">
                  <User className="h-4 w-4 text-[#968CB0] absolute left-3.5 top-3" />
                  <Input
                    id="fullName"
                    required
                    placeholder="Contoh Arya Mahendra"
                    className="pl-10"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Alamat email</Label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#968CB0] absolute left-3.5 top-3" />
                  <Input
                    id="email"
                    type="email"
                    required
                    placeholder="you@campus.edu"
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
                    minLength={6}
                    placeholder="Minimal 6 karakter"
                    className="pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="role">Peran saya</Label>
                  <Select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as "student" | "facilitator" | "institution")}
                  >
                    <option value="student">Pelajar / Pemain</option>
                    <option value="facilitator">Facilitator</option>
                    <option value="institution">Institusi</option>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="instCode">Kode kampus (opsional)</Label>
                  <div className="relative">
                    <Building2 className="h-4 w-4 text-[#968CB0] absolute left-3 top-3" />
                    <Input
                      id="instCode"
                      placeholder="UND2026"
                      className="pl-9 uppercase"
                      value={institutionCode}
                      onChange={(e) => setInstitutionCode(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? "Membuat akun..." : "Buat Akun"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-[#6C5D85]">
              Sudah punya akun?{" "}
              <Link href="/login" className="font-semibold text-[#7E6AE0] hover:underline">
                Masuk
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
