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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { checkinSchema, type CheckinFormData } from "@/lib/validations";
import { MOODS } from "@/lib/constants";
import { getTodayInTimezone } from "@/lib/timezone";
import type { DailyCheckin, Profile } from "@/types/database";

export default function CheckInPage() {
  const router = useRouter();
  const [user, setUser] = useState<Profile | null>(null);
  const [existing, setExisting] = useState<DailyCheckin | null>(null);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  const form = useForm<CheckinFormData>({
    resolver: zodResolver(checkinSchema),
    defaultValues: {
      workout_completed: false,
      cardio_completed: false,
      mood: "Good",
      energy: 5,
      water: 0,
      sleep: 7,
    },
  });

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return;

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();

      if (!profileData) return;
      const profile = profileData as Profile;
      setUser(profile);

      const today = getTodayInTimezone(profile.timezone);
      const { data: checkin } = await supabase
        .from("daily_checkins")
        .select("*")
        .eq("user_id", authUser.id)
        .eq("date", today)
        .maybeSingle();

      if (checkin) {
        const existingCheckin = checkin as DailyCheckin;
        setExisting(existingCheckin);
        form.reset({
          weight: Number(existingCheckin.weight),
          calories: existingCheckin.calories,
          protein: existingCheckin.protein,
          workout_completed: existingCheckin.workout_completed,
          workout_type: existingCheckin.workout_type ?? "",
          cardio_completed: existingCheckin.cardio_completed,
          cardio_duration: existingCheckin.cardio_duration ?? undefined,
          water: Number(existingCheckin.water),
          sleep: Number(existingCheckin.sleep),
          mood: existingCheckin.mood as CheckinFormData["mood"],
          energy: existingCheckin.energy,
          notes: existingCheckin.notes ?? "",
        });
      }
      setLoading(false);
    }
    load();
  }, [form]);

  const onSubmit = async (data: CheckinFormData) => {
    if (!user) return;
    const supabase = createClient();
    const today = getTodayInTimezone(user.timezone);

    const payload = {
      user_id: user.id,
      date: today,
      weight: data.weight,
      calories: data.calories,
      protein: data.protein,
      workout_completed: data.workout_completed,
      workout_type: data.workout_completed ? data.workout_type : null,
      cardio_completed: data.cardio_completed,
      cardio_duration: data.cardio_completed ? data.cardio_duration : null,
      water: data.water,
      sleep: data.sleep,
      mood: data.mood,
      energy: data.energy,
      notes: data.notes || null,
    };

    const { error } = await supabase
      .from("daily_checkins")
      .upsert(payload, { onConflict: "user_id,date" });

    if (error) {
      alert(error.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 1500);
  };

  if (loading) {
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
          <h1 className="text-2xl font-bold">Daily Check-In</h1>
          <p className="text-muted-foreground">
            {existing ? "Update today's entry" : "Log your fitness data for today"}
          </p>
        </div>

        {success && (
          <div className="bg-primary/10 text-primary rounded-lg p-4 text-center">
            Check-in saved successfully!
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">Body Metrics</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  {...form.register("weight")}
                />
                {form.formState.errors.weight && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.weight.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="calories">Calories</Label>
                <Input
                  id="calories"
                  type="number"
                  {...form.register("calories")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="protein">Protein (g)</Label>
                <Input
                  id="protein"
                  type="number"
                  {...form.register("protein")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="water">Water (L)</Label>
                <Input
                  id="water"
                  type="number"
                  step="0.1"
                  {...form.register("water")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sleep">Sleep (hours)</Label>
                <Input
                  id="sleep"
                  type="number"
                  step="0.5"
                  {...form.register("sleep")}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">Workout</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="workout">Workout Completed</Label>
                <Switch
                  id="workout"
                  checked={form.watch("workout_completed")}
                  onCheckedChange={(v) =>
                    form.setValue("workout_completed", v)
                  }
                />
              </div>
              {form.watch("workout_completed") && (
                <div className="space-y-2">
                  <Label htmlFor="workout_type">Workout Type</Label>
                  <Input
                    id="workout_type"
                    placeholder="e.g. Chest + Triceps"
                    {...form.register("workout_type")}
                  />
                </div>
              )}
              <div className="flex items-center justify-between">
                <Label htmlFor="cardio">Cardio Completed</Label>
                <Switch
                  id="cardio"
                  checked={form.watch("cardio_completed")}
                  onCheckedChange={(v) => form.setValue("cardio_completed", v)}
                />
              </div>
              {form.watch("cardio_completed") && (
                <div className="space-y-2">
                  <Label htmlFor="cardio_duration">Duration (minutes)</Label>
                  <Input
                    id="cardio_duration"
                    type="number"
                    {...form.register("cardio_duration")}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">Wellbeing</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Mood</Label>
                <Select
                  value={form.watch("mood")}
                  onValueChange={(v) =>
                    form.setValue("mood", v as CheckinFormData["mood"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MOODS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="energy">Energy Level (1-10)</Label>
                <Input
                  id="energy"
                  type="number"
                  min={1}
                  max={10}
                  {...form.register("energy")}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="How was your day?"
                  {...form.register("notes")}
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
                {existing ? "Update Check-In" : "Submit Check-In"}
              </>
            )}
          </Button>
        </form>
      </motion.div>
    </AppShell>
  );
}
