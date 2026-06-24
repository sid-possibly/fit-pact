export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type TableDef<
  Row extends Record<string, unknown>,
  Insert extends Record<string, unknown>,
> = {
  Row: Row;
  Insert: Insert;
  Update: Partial<Insert>;
  Relationships: Relationship[];
};

export interface Database {
  public: {
    Tables: {
      profiles: TableDef<
        {
          id: string;
          email: string;
          name: string;
          avatar_url: string | null;
          starting_weight: number | null;
          goal_weight: number | null;
          daily_calorie_goal: number | null;
          daily_protein_goal: number | null;
          water_goal: number | null;
          sleep_goal: number | null;
          timezone: string;
          created_at: string;
        },
        {
          id: string;
          email: string;
          name: string;
          avatar_url?: string | null;
          starting_weight?: number | null;
          goal_weight?: number | null;
          daily_calorie_goal?: number | null;
          daily_protein_goal?: number | null;
          water_goal?: number | null;
          sleep_goal?: number | null;
          timezone?: string;
          created_at?: string;
        }
      >;
      daily_checkins: TableDef<
        {
          id: string;
          user_id: string;
          date: string;
          weight: number;
          calories: number;
          protein: number;
          workout_completed: boolean;
          workout_type: string | null;
          cardio_completed: boolean;
          cardio_duration: number | null;
          water: number;
          sleep: number;
          mood: string;
          energy: number;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          date: string;
          weight: number;
          calories: number;
          protein: number;
          workout_completed?: boolean;
          workout_type?: string | null;
          cardio_completed?: boolean;
          cardio_duration?: number | null;
          water?: number;
          sleep?: number;
          mood: string;
          energy: number;
          notes?: string | null;
          created_at?: string;
        }
      >;
      progress_photos: TableDef<
        {
          id: string;
          user_id: string;
          photo_url: string;
          photo_type: string;
          weight: number | null;
          uploaded_at: string;
        },
        {
          id?: string;
          user_id: string;
          photo_url: string;
          photo_type: string;
          weight?: number | null;
          uploaded_at?: string;
        }
      >;
      feed_reactions: TableDef<
        {
          id: string;
          feed_item_id: string;
          user_id: string;
          reaction: string;
          created_at: string;
        },
        {
          id?: string;
          feed_item_id: string;
          user_id: string;
          reaction: string;
          created_at?: string;
        }
      >;
      comments: TableDef<
        {
          id: string;
          feed_item_id: string;
          user_id: string;
          content: string;
          created_at: string;
        },
        {
          id?: string;
          feed_item_id: string;
          user_id: string;
          content: string;
          created_at?: string;
        }
      >;
      challenges: TableDef<
        {
          id: string;
          title: string;
          description: string;
          target_value: number;
          challenge_type: string;
          created_at: string;
        },
        {
          id?: string;
          title: string;
          description: string;
          target_value: number;
          challenge_type: string;
          created_at?: string;
        }
      >;
      challenge_progress: TableDef<
        {
          id: string;
          challenge_id: string;
          user_id: string;
          current_value: number;
          status: string;
          updated_at: string;
        },
        {
          id?: string;
          challenge_id: string;
          user_id: string;
          current_value?: number;
          status?: string;
          updated_at?: string;
        }
      >;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
  };
}
