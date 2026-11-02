export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      attempt_answers: {
        Row: {
          answered_at: string;
          attempt_id: string;
          correct_option_id: string;
          explanation: string | null;
          is_correct: boolean;
          points_awarded: number;
          question_id: string;
          question_index: number;
          selected_option_id: string | null;
          time_taken_ms: number;
          timed_out: boolean;
        };
        Insert: {
          answered_at?: string;
          attempt_id: string;
          correct_option_id: string;
          explanation?: string | null;
          is_correct: boolean;
          points_awarded?: number;
          question_id: string;
          question_index: number;
          selected_option_id?: string | null;
          time_taken_ms?: number;
          timed_out?: boolean;
        };
        Update: {
          answered_at?: string;
          attempt_id?: string;
          correct_option_id?: string;
          explanation?: string | null;
          is_correct?: boolean;
          points_awarded?: number;
          question_id?: string;
          question_index?: number;
          selected_option_id?: string | null;
          time_taken_ms?: number;
          timed_out?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "attempt_answers_attempt_id_fkey";
            columns: ["attempt_id"];
            isOneToOne: false;
            referencedRelation: "attempts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attempt_answers_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      attempts: {
        Row: {
          boosters_used: Json;
          correct_count: number;
          current_index: number;
          current_question_started_at: string | null;
          finished_at: string | null;
          id: string;
          lives_remaining: number | null;
          max_lives: number | null;
          mode: string;
          question_ids: string[];
          quiz_id: string;
          rules: Json;
          score: number;
          settings: Json;
          started_at: string;
          status: string;
          user_id: string;
        };
        Insert: {
          boosters_used?: Json;
          correct_count?: number;
          current_index?: number;
          current_question_started_at?: string | null;
          finished_at?: string | null;
          id?: string;
          lives_remaining?: number | null;
          max_lives?: number | null;
          mode: string;
          question_ids: string[];
          quiz_id: string;
          rules: Json;
          score?: number;
          settings?: Json;
          started_at?: string;
          status?: string;
          user_id: string;
        };
        Update: {
          boosters_used?: Json;
          correct_count?: number;
          current_index?: number;
          current_question_started_at?: string | null;
          finished_at?: string | null;
          id?: string;
          lives_remaining?: number | null;
          max_lives?: number | null;
          mode?: string;
          question_ids?: string[];
          quiz_id?: string;
          rules?: Json;
          score?: number;
          settings?: Json;
          started_at?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "attempts_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "quizzes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attempts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          created_at: string;
          description: string;
          icon: string;
          id: string;
          name: string;
          sort_order: number;
        };
        Insert: {
          created_at?: string;
          description?: string;
          icon?: string;
          id: string;
          name: string;
          sort_order?: number;
        };
        Update: {
          created_at?: string;
          description?: string;
          icon?: string;
          id?: string;
          name?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      leaderboard_entries: {
        Row: {
          achieved_at: string;
          best_attempt_id: string;
          best_score: number;
          display_name: string;
          game_id: string;
          mode: string;
          quiz_id: string;
          skin_id: string;
          skin_seed: string;
          user_id: string;
        };
        Insert: {
          achieved_at?: string;
          best_attempt_id: string;
          best_score?: number;
          display_name: string;
          game_id: string;
          mode: string;
          quiz_id: string;
          skin_id: string;
          skin_seed: string;
          user_id: string;
        };
        Update: {
          achieved_at?: string;
          best_attempt_id?: string;
          best_score?: number;
          display_name?: string;
          game_id?: string;
          mode?: string;
          quiz_id?: string;
          skin_id?: string;
          skin_seed?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "leaderboard_entries_best_attempt_id_fkey";
            columns: ["best_attempt_id"];
            isOneToOne: false;
            referencedRelation: "attempts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leaderboard_entries_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "quizzes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leaderboard_entries_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      player_stats: {
        Row: {
          attempts_played: number;
          created_at: string;
          display_name: string;
          game_id: string;
          hard_deaths: number;
          quizzes_completed: number;
          skin_id: string;
          skin_seed: string;
          total_points: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          attempts_played?: number;
          created_at?: string;
          display_name: string;
          game_id: string;
          hard_deaths?: number;
          quizzes_completed?: number;
          skin_id: string;
          skin_seed: string;
          total_points?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          attempts_played?: number;
          created_at?: string;
          display_name?: string;
          game_id?: string;
          hard_deaths?: number;
          quizzes_completed?: number;
          skin_id?: string;
          skin_seed?: string;
          total_points?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "player_stats_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string;
          game_id: string;
          id: string;
          inventory: Json;
          role: string;
          skin_id: string;
          skin_seed: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          display_name: string;
          game_id: string;
          id: string;
          inventory?: Json;
          role?: string;
          skin_id?: string;
          skin_seed: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          game_id?: string;
          id?: string;
          inventory?: Json;
          role?: string;
          skin_id?: string;
          skin_seed?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_skin_id_fkey";
            columns: ["skin_id"];
            isOneToOne: false;
            referencedRelation: "skins";
            referencedColumns: ["id"];
          },
        ];
      };
      question_answers: {
        Row: {
          correct_option_id: string;
          created_at: string;
          explanation: string | null;
          question_id: string;
        };
        Insert: {
          correct_option_id: string;
          created_at?: string;
          explanation?: string | null;
          question_id: string;
        };
        Update: {
          correct_option_id?: string;
          created_at?: string;
          explanation?: string | null;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_answers_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: true;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: {
          created_at: string;
          id: string;
          options: Json;
          position: number;
          prompt: string;
          quiz_id: string;
          settings: Json;
          time_limit_sec: number | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          options: Json;
          position: number;
          prompt: string;
          quiz_id: string;
          settings?: Json;
          time_limit_sec?: number | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          options?: Json;
          position?: number;
          prompt?: string;
          quiz_id?: string;
          settings?: Json;
          time_limit_sec?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "questions_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "quizzes";
            referencedColumns: ["id"];
          },
        ];
      };
      quizzes: {
        Row: {
          category_id: string;
          cover: string;
          created_at: string;
          created_by: string | null;
          default_time_limit_sec: number | null;
          description: string;
          difficulty: string;
          id: string;
          is_official: boolean;
          published_at: string | null;
          question_count: number;
          settings: Json;
          slug: string;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          category_id: string;
          cover?: string;
          created_at?: string;
          created_by?: string | null;
          default_time_limit_sec?: number | null;
          description?: string;
          difficulty: string;
          id?: string;
          is_official?: boolean;
          published_at?: string | null;
          question_count?: number;
          settings?: Json;
          slug: string;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          category_id?: string;
          cover?: string;
          created_at?: string;
          created_by?: string | null;
          default_time_limit_sec?: number | null;
          description?: string;
          difficulty?: string;
          id?: string;
          is_official?: boolean;
          published_at?: string | null;
          question_count?: number;
          settings?: Json;
          slug?: string;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quizzes_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quizzes_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      skins: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          sort_order: number;
          unlock_rule: Json | null;
        };
        Insert: {
          created_at?: string;
          id: string;
          name: string;
          sort_order?: number;
          unlock_rule?: Json | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          sort_order?: number;
          unlock_rule?: Json | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      apply_answer: {
        Args: {
          p_attempt_id: string;
          p_expected_index: number;
          p_is_correct: boolean;
          p_lives_after: number | null;
          p_next_status: string;
          p_points: number;
          p_question_id: string;
          p_selected_option: string | null;
          p_time_taken_ms: number;
          p_timed_out: boolean;
        };
        Returns: {
          current_index: number;
          lives_remaining: number | null;
          score: number;
          status: string;
        }[];
      };
      get_grading_context: {
        Args: { p_attempt_id: string; p_user_id: string };
        Returns: {
          correct_option_id: string;
          current_index: number;
          difficulty: string;
          elapsed_ms: number;
          lives_remaining: number | null;
          question_id: string;
          question_time_limit_sec: number | null;
          quiz_default_time_limit_sec: number | null;
          rules: Json;
          score: number;
          status: string;
          total: number;
        }[];
      };
      is_admin: { Args: never; Returns: boolean };
      save_quiz: {
        Args: { p_payload: Json; p_quiz_id: string };
        Returns: string;
      };
      serve_current_question: {
        Args: { p_attempt_id: string; p_user_id: string };
        Returns: {
          current_index: number;
          difficulty: string;
          elapsed_ms: number | null;
          lives_remaining: number | null;
          max_lives: number | null;
          mode: string;
          options: Json | null;
          prompt: string | null;
          question_id: string | null;
          question_time_limit_sec: number | null;
          quiz_default_time_limit_sec: number | null;
          quiz_id: string;
          quiz_title: string;
          rules: Json;
          score: number;
          status: string;
          total: number;
        }[];
      };
      start_attempt: {
        Args: {
          p_max_lives: number | null;
          p_mode: string;
          p_quiz_id: string;
          p_rules: Json;
          p_shuffle: boolean;
          p_user_id: string;
        };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
