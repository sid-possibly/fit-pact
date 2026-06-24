"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Loader2, Save } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { profileSchema, type ProfileFormData } from "@/lib/validations";
import { getInitials } from "@/lib/utils";
import type { Profile } from "@/types/database";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) {
        const p = data as Profile;
        setProfile(p);
        form.reset({
          goal_weight: p.goal_weight ?? undefined,
          daily_calorie_goal: p.daily_calorie_goal ?? undefined,
          daily_protein_goal: p.daily_protein_goal ?? undefined,
          water_goal: p.water_goal ?? undefined,
          sleep_goal: p.sleep_goal ?? undefined,
          timezone: p.timezone,
        });
      }
      setLoading(false);
    }
    load();
  }, [form]);

  const onSubmit = async (data: ProfileFormData) => {
    if (!profile) return;
    const supabase = createClient();

    const { error } = await supabase
      .from("profiles")
      .update(data)
      .eq("id", profile.id);

    if (error) {
      alert(error.message);
      return;
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    router.refresh();
  };

  if (loading || !profile) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold">Profile</h1>
          <p className="text-muted-foreground">Manage your account and goals</p>
        </div>

        <Card className="glass">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary/20 text-primary text-xl">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-semibold">{profile.name}</h2>
                <p className="text-sm text-muted-foreground">{profile.email}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Joined{" "}
                  {new Date(profile.created_at).toLocaleDateString()} ·{" "}
                  {profile.timezone}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Card className="glass">
            <CardContent className="pt-6 text-center">
              <p className="text-sm text-muted-foreground">Starting Weight</p>
              <p className="text-2xl font-bold">
                {profile.starting_weight ?? "—"} kg
              </p>
            </CardContent>
          </Card>
          <Card className="glass">
            <CardContent className="pt-6 text-center">
              <p className="text-sm text-muted-foreground">Goal Weight</p>
              <p className="text-2xl font-bold">
                {profile.goal_weight ?? "—"} kg
              </p>
            </CardContent>
          </Card>
        </div>

        {saved && (
          <div className="bg-primary/10 text-primary rounded-lg p-3 text-center text-sm">
            Profile updated successfully!
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">Goals</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="goal_weight">Goal Weight (kg)</Label>
                <Input
                  id="goal_weight"
                  type="number"
                  step="0.1"
                  {...form.register("goal_weight")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="daily_calorie_goal">Daily Calorie Goal</Label>
                <Input
                  id="daily_calorie_goal"
                  type="number"
                  {...form.register("daily_calorie_goal")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="daily_protein_goal">Daily Protein Goal (g)</Label>
                <Input
                  id="daily_protein_goal"
                  type="number"
                  {...form.register("daily_protein_goal")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="water_goal">Water Goal (L)</Label>
                <Input
                  id="water_goal"
                  type="number"
                  step="0.1"
                  {...form.register("water_goal")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sleep_goal">Sleep Goal (hours)</Label>
                <Input
                  id="sleep_goal"
                  type="number"
                  step="0.5"
                  {...form.register("sleep_goal")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Input
                  id="timezone"
                  placeholder="e.g. Asia/Kolkata"
                  {...form.register("timezone")}
                />
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            size="lg"
            className="w-full gap-2"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </form>
      </motion.div>
    </AppShell>
  );
}
