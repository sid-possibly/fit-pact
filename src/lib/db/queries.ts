import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ALLOWED_EMAILS } from "@/lib/constants";
import type {
  ChallengeProgress,
  Comment,
  DailyCheckin,
  FeedItem,
  FeedReaction,
  Profile,
  ProgressPhoto,
} from "@/types/database";
import { subDays, format } from "date-fns";

export async function getCurrentUser(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (existingProfile) {
    return existingProfile as Profile;
  }

  const email = user.email?.trim().toLowerCase();
  if (
    !email ||
    !ALLOWED_EMAILS.includes(email as (typeof ALLOWED_EMAILS)[number])
  ) {
    return null;
  }

  const admin = createAdminClient();
  const { data: createdProfile, error } = await admin
    .from("profiles")
    .insert({
      id: user.id,
      email,
      name:
        (user.user_metadata?.name as string | undefined) ??
        email.split("@")[0],
      timezone: (user.user_metadata?.timezone as string | undefined) ?? "UTC",
    })
    .select()
    .single();

  if (error) {
    const { data: profileAfterRace } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    return (profileAfterRace as Profile | null) ?? null;
  }

  return createdProfile as Profile;
}

export async function getAllProfiles(): Promise<Profile[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*");
  return (data as Profile[]) ?? [];
}

export async function getPartnerProfile(
  userId: string
): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .neq("id", userId)
    .single();
  return data as Profile | null;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Profile>
): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();
  return data as Profile | null;
}

export async function getCheckins(
  userId: string,
  days?: number
): Promise<DailyCheckin[]> {
  const supabase = await createClient();
  let query = supabase
    .from("daily_checkins")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });

  if (days && days > 0) {
    const since = format(subDays(new Date(), days), "yyyy-MM-dd");
    query = query.gte("date", since);
  }

  const { data } = await query;
  return (data as DailyCheckin[]) ?? [];
}

export async function getTodayCheckin(
  userId: string,
  date: string
): Promise<DailyCheckin | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("daily_checkins")
    .select("*")
    .eq("user_id", userId)
    .eq("date", date)
    .single();
  return data as DailyCheckin | null;
}

export async function upsertCheckin(
  checkin: Omit<DailyCheckin, "id" | "created_at"> & { id?: string }
): Promise<DailyCheckin | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("daily_checkins")
    .upsert(checkin, { onConflict: "user_id,date" })
    .select()
    .single();
  return data as DailyCheckin | null;
}

export async function getFeedItems(limit = 20): Promise<FeedItem[]> {
  const supabase = await createClient();

  const { data: checkins } = await supabase
    .from("daily_checkins")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!checkins || checkins.length === 0) return [];

  const checkinIds = checkins.map((c) => c.id);

  const [{ data: profiles }, { data: reactions }, { data: comments }] =
    await Promise.all([
      supabase.from("profiles").select("*"),
      supabase
        .from("feed_reactions")
        .select("*")
        .in("feed_item_id", checkinIds),
      supabase.from("comments").select("*").in("feed_item_id", checkinIds),
    ]);

  const profileMap = new Map(
    (profiles as Profile[])?.map((p) => [p.id, p]) ?? []
  );

  const commentProfileIds = [
    ...new Set((comments as Comment[])?.map((c) => c.user_id) ?? []),
  ];
  const commentProfiles =
    commentProfileIds.length > 0
      ? profileMap
      : new Map<string, Profile>();

  return checkins.map((checkin) => ({
    ...(checkin as DailyCheckin),
    profile: profileMap.get(checkin.user_id)!,
    reactions:
      (reactions as FeedReaction[])?.filter(
        (r) => r.feed_item_id === checkin.id
      ) ?? [],
    comments:
      (comments as Comment[])
        ?.filter((c) => c.feed_item_id === checkin.id)
        .map((c) => ({
          ...c,
          profile: profileMap.get(c.user_id),
        })) ?? [],
  }));
}

export async function addReaction(
  feedItemId: string,
  userId: string,
  reaction: string
): Promise<void> {
  const supabase = await createClient();
  await supabase.from("feed_reactions").upsert(
    { feed_item_id: feedItemId, user_id: userId, reaction },
    { onConflict: "feed_item_id,user_id,reaction" }
  );
}

export async function removeReaction(
  feedItemId: string,
  userId: string,
  reaction: string
): Promise<void> {
  const supabase = await createClient();
  await supabase
    .from("feed_reactions")
    .delete()
    .eq("feed_item_id", feedItemId)
    .eq("user_id", userId)
    .eq("reaction", reaction);
}

export async function addComment(
  feedItemId: string,
  userId: string,
  content: string
): Promise<Comment | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("comments")
    .insert({ feed_item_id: feedItemId, user_id: userId, content })
    .select()
    .single();
  return data as Comment | null;
}

export async function getProgressPhotos(
  userId: string
): Promise<ProgressPhoto[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("progress_photos")
    .select("*")
    .eq("user_id", userId)
    .order("uploaded_at", { ascending: false });
  return (data as ProgressPhoto[]) ?? [];
}

export async function uploadProgressPhoto(
  userId: string,
  file: File,
  photoType: string,
  weight?: number
): Promise<ProgressPhoto | null> {
  const supabase = await createClient();
  const fileName = `${userId}/${Date.now()}-${photoType}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("progress-photos")
    .upload(fileName, file);

  if (uploadError) return null;

  const {
    data: { publicUrl },
  } = supabase.storage.from("progress-photos").getPublicUrl(fileName);

  const { data } = await supabase
    .from("progress_photos")
    .insert({
      user_id: userId,
      photo_url: publicUrl,
      photo_type: photoType,
      weight: weight ?? null,
    })
    .select()
    .single();

  return data as ProgressPhoto | null;
}

export async function getChallengeProgress(
  userId: string
): Promise<ChallengeProgress[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("challenge_progress")
    .select("*, challenge:challenges(*)")
    .eq("user_id", userId);
  return (data as ChallengeProgress[]) ?? [];
}

export async function initializeChallengesForUser(
  userId: string
): Promise<void> {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("challenge_progress")
    .select("id")
    .eq("user_id", userId)
    .limit(1);

  if (existing && existing.length > 0) return;

  const { data: challenges } = await supabase.from("challenges").select("id");
  if (!challenges) return;

  await supabase.from("challenge_progress").insert(
    challenges.map((c) => ({
      challenge_id: c.id,
      user_id: userId,
      current_value: 0,
      status: "active",
    }))
  );
}
