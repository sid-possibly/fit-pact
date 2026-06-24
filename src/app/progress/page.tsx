"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Loader2, Upload, Camera } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import type { ProgressPhoto, Profile } from "@/types/database";

export default function ProgressPage() {
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [photoType, setPhotoType] = useState<"front" | "side" | "back">("front");
  const [weight, setWeight] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const loadPhotos = async () => {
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
    if (profileData) {
      setUser(profileData as Profile);
    }

    const { data } = await supabase
      .from("progress_photos")
      .select("*")
      .eq("user_id", authUser.id)
      .order("uploaded_at", { ascending: false });
    setPhotos((data as ProgressPhoto[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadPhotos();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    const supabase = createClient();
    const fileName = `${user.id}/${Date.now()}-${photoType}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from("progress-photos")
      .upload(fileName, file);

    if (uploadError) {
      alert(uploadError.message);
      setUploading(false);
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("progress-photos").getPublicUrl(fileName);

    await supabase.from("progress_photos").insert({
      user_id: user.id,
      photo_url: publicUrl,
      photo_type: photoType,
      weight: weight ? parseFloat(weight) : null,
    });

    setWeight("");
    setUploading(false);
    loadPhotos();
  };

  const frontPhotos = photos.filter((p) => p.photo_type === "front");
  const latestFront = frontPhotos[0];
  const earliestFront = frontPhotos[frontPhotos.length - 1];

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
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Progress Photos</h1>
          <p className="text-muted-foreground">
            Track your visual transformation over time
          </p>
        </div>

        <Tabs defaultValue="timeline">
          <TabsList>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="compare">Compare</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
          </TabsList>

          <TabsContent value="timeline" className="mt-6">
            {photos.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                No progress photos yet. Upload your first one!
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {photos.map((photo, i) => (
                  <motion.div
                    key={photo.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass rounded-xl overflow-hidden"
                  >
                    <div className="relative aspect-[3/4] bg-muted">
                      <Image
                        src={photo.photo_url}
                        alt={`${photo.photo_type} progress`}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="p-3 text-sm">
                      <p className="font-medium capitalize">{photo.photo_type}</p>
                      <p className="text-muted-foreground">
                        {new Date(photo.uploaded_at).toLocaleDateString()}
                        {photo.weight && ` · ${photo.weight} kg`}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="compare" className="mt-6">
            {earliestFront && latestFront && earliestFront.id !== latestFront.id ? (
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="text-base">Before</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative aspect-[3/4] bg-muted rounded-lg overflow-hidden">
                      <Image
                        src={earliestFront.photo_url}
                        alt="Before"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {new Date(earliestFront.uploaded_at).toLocaleDateString()}
                      {earliestFront.weight && ` · ${earliestFront.weight} kg`}
                    </p>
                  </CardContent>
                </Card>
                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="text-base">Current</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative aspect-[3/4] bg-muted rounded-lg overflow-hidden">
                      <Image
                        src={latestFront.photo_url}
                        alt="Current"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {new Date(latestFront.uploaded_at).toLocaleDateString()}
                      {latestFront.weight && ` · ${latestFront.weight} kg`}
                    </p>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                Upload at least two front photos to compare your progress.
              </div>
            )}
          </TabsContent>

          <TabsContent value="upload" className="mt-6">
            <Card className="glass max-w-md">
              <CardHeader>
                <CardTitle className="text-base">Upload Photo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Photo Type</Label>
                  <div className="flex gap-2">
                    {(["front", "side", "back"] as const).map((type) => (
                      <Button
                        key={type}
                        variant={photoType === type ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPhotoType(type)}
                        className="capitalize"
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="photo-weight">Weight (kg, optional)</Label>
                  <Input
                    id="photo-weight"
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />
                <Button
                  className="w-full gap-2"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Camera className="h-4 w-4" />
                      Choose Photo
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
