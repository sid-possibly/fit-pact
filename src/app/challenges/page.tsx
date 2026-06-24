import { AppShell } from "@/components/layout/app-shell";
import { ChallengeCard } from "@/components/challenges/challenge-card";
import {
  getCurrentUser,
  getChallengeProgress,
  initializeChallengesForUser,
} from "@/lib/db/queries";
import { redirect } from "next/navigation";

export default async function ChallengesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await initializeChallengesForUser(user.id);
  const progress = await getChallengeProgress(user.id);

  const active = progress.filter((p) => p.status === "active");
  const completed = progress.filter((p) => p.status === "completed");
  const failed = progress.filter((p) => p.status === "failed");

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Challenges</h1>
          <p className="text-muted-foreground">
            Push yourself with gamified fitness goals
          </p>
        </div>

        {active.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Active</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {active.map((p) => (
                <ChallengeCard key={p.id} progress={p} />
              ))}
            </div>
          </section>
        )}

        {completed.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Completed</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {completed.map((p) => (
                <ChallengeCard key={p.id} progress={p} />
              ))}
            </div>
          </section>
        )}

        {failed.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Failed</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {failed.map((p) => (
                <ChallengeCard key={p.id} progress={p} />
              ))}
            </div>
          </section>
        )}

        {progress.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            No challenges available yet.
          </div>
        )}
      </div>
    </AppShell>
  );
}
