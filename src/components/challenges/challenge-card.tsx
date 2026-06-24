"use client";

import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ChallengeProgress } from "@/types/database";
import { Trophy, Target, CheckCircle2, XCircle } from "lucide-react";

interface ChallengeCardProps {
  progress: ChallengeProgress;
}

export function ChallengeCard({ progress }: ChallengeCardProps) {
  const challenge = progress.challenge;
  if (!challenge) return null;

  const percent = Math.min(
    (progress.current_value / challenge.target_value) * 100,
    100
  );

  const statusIcon = {
    active: Target,
    completed: CheckCircle2,
    failed: XCircle,
  }[progress.status];

  const StatusIcon = statusIcon;

  const statusColor = {
    active: "text-primary",
    completed: "text-primary",
    failed: "text-destructive",
  }[progress.status];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="glass">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">{challenge.title}</CardTitle>
            </div>
            <StatusIcon className={`h-5 w-5 ${statusColor}`} />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {challenge.description}
          </p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>
                {progress.current_value} / {challenge.target_value}
              </span>
              <span className="text-muted-foreground">
                {Math.round(percent)}%
              </span>
            </div>
            <Progress value={percent} />
          </div>
          <p className="text-xs text-muted-foreground capitalize">
            Status: {progress.status}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
