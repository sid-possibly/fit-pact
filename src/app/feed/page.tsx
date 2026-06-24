"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { FeedItemCard } from "@/components/feed/feed-item-card";
import { createClient } from "@/lib/supabase/client";
import type { FeedItem } from "@/types/database";

export default function FeedPage() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const loadFeed = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const { data: checkins } = await supabase
      .from("daily_checkins")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    if (!checkins || checkins.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }

    const checkinIds = checkins.map((c) => c.id);

    const [{ data: profiles }, { data: reactions }, { data: comments }] =
      await Promise.all([
        supabase.from("profiles").select("*"),
        supabase
          .from("feed_reactions")
          .select("*")
          .in("feed_item_id", checkinIds),
        supabase
          .from("comments")
          .select("*")
          .in("feed_item_id", checkinIds),
      ]);

    const profileMap = new Map(profiles?.map((p) => [p.id, p]) ?? []);

    const feedItems: FeedItem[] = checkins.map((checkin) => ({
      ...checkin,
      profile: profileMap.get(checkin.user_id)!,
      reactions:
        reactions?.filter((r) => r.feed_item_id === checkin.id) ?? [],
      comments:
        comments
          ?.filter((c) => c.feed_item_id === checkin.id)
          .map((c) => ({
            ...c,
            profile: profileMap.get(c.user_id),
          })) ?? [],
    })) as FeedItem[];

    setItems(feedItems);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadFeed();

    const supabase = createClient();
    const channel = supabase
      .channel("feed-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "daily_checkins" },
        () => loadFeed()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "feed_reactions" },
        () => loadFeed()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "comments" },
        () => loadFeed()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadFeed]);

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Activity Feed</h1>
          <p className="text-muted-foreground">
            See what your accountability partner is up to
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 text-muted-foreground"
          >
            <p>No check-ins yet. Be the first to log today!</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <FeedItemCard
                  item={item}
                  currentUserId={userId}
                  onUpdate={loadFeed}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
