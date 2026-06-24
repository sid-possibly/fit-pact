"use client";

import { motion } from "framer-motion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { REACTIONS } from "@/lib/constants";
import type { FeedItem } from "@/types/database";
import { formatInUserTimezone } from "@/lib/timezone";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

interface FeedItemCardProps {
  item: FeedItem;
  currentUserId: string;
  onUpdate?: () => void;
}

export function FeedItemCard({
  item,
  currentUserId,
  onUpdate,
}: FeedItemCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleReaction = async (reaction: string) => {
    const supabase = createClient();
    const existing = item.reactions.find(
      (r) => r.user_id === currentUserId && r.reaction === reaction
    );

    if (existing) {
      await supabase
        .from("feed_reactions")
        .delete()
        .eq("id", existing.id);
    } else {
      await supabase.from("feed_reactions").insert({
        feed_item_id: item.id,
        user_id: currentUserId,
        reaction,
      });
    }
    onUpdate?.();
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    const supabase = createClient();
    await supabase.from("comments").insert({
      feed_item_id: item.id,
      user_id: currentUserId,
      content: comment.trim(),
    });
    setComment("");
    setSubmitting(false);
    onUpdate?.();
  };

  const reactionCounts = REACTIONS.map((r) => ({
    reaction: r,
    count: item.reactions.filter((react) => react.reaction === r).length,
    userReacted: item.reactions.some(
      (react) => react.user_id === currentUserId && react.reaction === r
    ),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl p-5 space-y-4"
    >
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback className="bg-primary/20 text-primary">
            {getInitials(item.profile.name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium">{item.profile.name} checked in</p>
          <p className="text-xs text-muted-foreground">
            {formatInUserTimezone(
              item.created_at,
              item.profile.timezone,
              "PPp"
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-muted-foreground">Weight:</span>{" "}
          <span className="font-medium">{item.weight} kg</span>
        </div>
        {item.workout_completed && item.workout_type && (
          <div>
            <span className="text-muted-foreground">Workout:</span>{" "}
            <span className="font-medium">{item.workout_type}</span>
          </div>
        )}
        <div>
          <span className="text-muted-foreground">Protein:</span>{" "}
          <span className="font-medium">{item.protein} g</span>
        </div>
        <div>
          <span className="text-muted-foreground">Sleep:</span>{" "}
          <span className="font-medium">{item.sleep} hours</span>
        </div>
      </div>

      {item.notes && (
        <p className="text-sm text-muted-foreground italic">{item.notes}</p>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        {reactionCounts.map(({ reaction, count, userReacted }) => (
          <button
            key={reaction}
            onClick={() => handleReaction(reaction)}
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm transition-colors ${
              userReacted
                ? "bg-primary/20 ring-1 ring-primary"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            <span>{reaction}</span>
            {count > 0 && <span className="text-xs">{count}</span>}
          </button>
        ))}
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1 px-2 py-1 rounded-full text-sm bg-muted hover:bg-muted/80 transition-colors ml-auto"
        >
          <MessageCircle className="h-4 w-4" />
          {item.comments.length > 0 && (
            <span className="text-xs">{item.comments.length}</span>
          )}
        </button>
      </div>

      {showComments && (
        <div className="space-y-3 pt-2 border-t border-border">
          {item.comments.map((c) => (
            <div key={c.id} className="flex gap-2 text-sm">
              <span className="font-medium">
                {c.profile?.name ?? "User"}:
              </span>
              <span className="text-muted-foreground">{c.content}</span>
            </div>
          ))}
          <div className="flex gap-2">
            <Input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              onKeyDown={(e) => e.key === "Enter" && handleComment()}
            />
            <Button
              size="sm"
              onClick={handleComment}
              disabled={submitting || !comment.trim()}
            >
              Post
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
