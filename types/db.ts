// Database types for the public schema.
// Para regenerar a partir del proyecto Supabase real:
//   npx supabase gen types typescript --project-id <ref> --schema public > types/db.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AreaId = "team" | "section" | "company";
export type ImportanceValue = 1 | 2 | 3;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          text: string;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          text: string;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          text?: string;
          created_by?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      importance_votes: {
        Row: {
          comment_id: string;
          user_id: string;
          value: ImportanceValue;
          updated_at: string;
        };
        Insert: {
          comment_id: string;
          user_id: string;
          value: ImportanceValue;
          updated_at?: string;
        };
        Update: {
          comment_id?: string;
          user_id?: string;
          value?: ImportanceValue;
          updated_at?: string;
        };
        Relationships: [];
      };
      area_votes: {
        Row: {
          comment_id: string;
          user_id: string;
          area: AreaId;
          updated_at: string;
        };
        Insert: {
          comment_id: string;
          user_id: string;
          area: AreaId;
          updated_at?: string;
        };
        Update: {
          comment_id?: string;
          user_id?: string;
          area?: AreaId;
          updated_at?: string;
        };
        Relationships: [];
      };
      proposed_actions: {
        Row: {
          id: string;
          comment_id: string;
          text: string;
          proposed_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          comment_id: string;
          text: string;
          proposed_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          comment_id?: string;
          text?: string;
          proposed_by?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      action_votes: {
        Row: {
          action_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          action_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          action_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      examples: {
        Row: {
          id: string;
          comment_id: string;
          text: string;
          added_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          comment_id: string;
          text: string;
          added_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          comment_id?: string;
          text?: string;
          added_by?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_: string]: never };
    Functions: { [_: string]: never };
    Enums: { [_: string]: never };
    CompositeTypes: { [_: string]: never };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
