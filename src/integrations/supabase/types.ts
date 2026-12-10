export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      _feed_v3_backup: {
        Row: {
          def: string | null
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          def?: string | null
          saved_at?: string | null
        }
        Update: {
          def?: string | null
          saved_at?: string | null
        }
        Relationships: []
      }
      _feed_v3_backup_20260923: {
        Row: {
          def: string | null
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          def?: string | null
          saved_at?: string | null
        }
        Update: {
          def?: string | null
          saved_at?: string | null
        }
        Relationships: []
      }
      _feed_v3_backup_20261126: {
        Row: {
          def: string | null
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          def?: string | null
          saved_at?: string | null
        }
        Update: {
          def?: string | null
          saved_at?: string | null
        }
        Relationships: []
      }
      _fn_backup_20261117: {
        Row: {
          def: string
          fn: string
          saved_at: string
        }
        ComputedFields: never
        Insert: {
          def: string
          fn: string
          saved_at?: string
        }
        Update: {
          def?: string
          fn?: string
          saved_at?: string
        }
        Relationships: []
      }
      _new_post_notif_backup_20261125: {
        Row: {
          def: string | null
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          def?: string | null
          saved_at?: string | null
        }
        Update: {
          def?: string | null
          saved_at?: string | null
        }
        Relationships: []
      }
      _par_race_test: {
        Row: {
          actual_gross: number | null
          adjusted_gross: number | null
          distance_yards: number | null
          hole_alias: string | null
          hole_no: number | null
          id: number | null
          par: number | null
          played: boolean | null
          score_id: string | null
          stroke_index: number | null
          strokes_allowed: number | null
        }
        ComputedFields: never
        Insert: {
          actual_gross?: number | null
          adjusted_gross?: number | null
          distance_yards?: number | null
          hole_alias?: string | null
          hole_no?: number | null
          id?: number | null
          par?: number | null
          played?: boolean | null
          score_id?: string | null
          stroke_index?: number | null
          strokes_allowed?: number | null
        }
        Update: {
          actual_gross?: number | null
          adjusted_gross?: number | null
          distance_yards?: number | null
          hole_alias?: string | null
          hole_no?: number | null
          id?: number | null
          par?: number | null
          played?: boolean | null
          score_id?: string | null
          stroke_index?: number | null
          strokes_allowed?: number | null
        }
        Relationships: []
      }
      _round_post_fn_backup: {
        Row: {
          def: string | null
          proname: unknown
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          def?: string | null
          proname?: unknown
          saved_at?: string | null
        }
        Update: {
          def?: string | null
          proname?: unknown
          saved_at?: string | null
        }
        Relationships: []
      }
      achievements: {
        Row: {
          category: string
          code: string
          created_at: string | null
          description: string
          icon_key: string | null
          id: string
          is_active: boolean | null
          name: string
          points: number | null
          sort_order: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          created_at?: string | null
          description: string
          icon_key?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          points?: number | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          category?: string
          code?: string
          created_at?: string | null
          description?: string
          icon_key?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          points?: number | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      admin_action_requests: {
        Row: {
          action_type: string
          created_at: string
          id: string
          payload: Json | null
          related_report_id: string | null
          requested_by: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          target_email: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          created_at?: string
          id?: string
          payload?: Json | null
          related_report_id?: string | null
          requested_by: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_email?: string | null
          target_user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          id?: string
          payload?: Json | null
          related_report_id?: string | null
          requested_by?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_email?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          admin_user_id: string
          created_at: string
          details: Json | null
          id: string
          ip_address: string | null
          target_email: string | null
          target_user_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_user_id: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          target_email?: string | null
          target_user_id?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          admin_user_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          target_email?: string | null
          target_user_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      admin_email_notifications: {
        Row: {
          created_at: string
          error: string | null
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
          type: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          type?: string
        }
        Relationships: []
      }
      admin_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string | null
          expires_at: string
          id: string
          invited_by: string
          invited_user_id: string | null
          notes: string | null
          role: string | null
          status: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email?: string | null
          expires_at?: string
          id?: string
          invited_by: string
          invited_user_id?: string | null
          notes?: string | null
          role?: string | null
          status?: string
          token: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string | null
          expires_at?: string
          id?: string
          invited_by?: string
          invited_user_id?: string | null
          notes?: string | null
          role?: string | null
          status?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_memberships: {
        Row: {
          created_at: string | null
          expires_at: string | null
          granted_by: string | null
          notes: string | null
          role: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          granted_by?: string | null
          notes?: string | null
          role: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          granted_by?: string | null
          notes?: string | null
          role?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          audience: string
          created_at: string
          id: string
          link: string | null
          message: string
          metadata: Json | null
          read_by: string[] | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          created_at?: string
          id?: string
          link?: string | null
          message: string
          metadata?: Json | null
          read_by?: string[] | null
          title: string
          type: string
        }
        Update: {
          audience?: string
          created_at?: string
          id?: string
          link?: string | null
          message?: string
          metadata?: Json | null
          read_by?: string[] | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      admin_profiles: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_role_audit: {
        Row: {
          action: string
          actor_user_id: string
          created_at: string | null
          id: number
          notes: string | null
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id: string
          created_at?: string | null
          id?: number
          notes?: string | null
          target_user_id: string
        }
        Update: {
          action?: string
          actor_user_id?: string
          created_at?: string | null
          id?: number
          notes?: string | null
          target_user_id?: string
        }
        Relationships: []
      }
      ai_caption_usage: {
        Row: {
          count: number
          created_at: string
          id: string
          updated_at: string
          usage_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          created_at?: string
          id?: string
          updated_at?: string
          usage_date?: string
          user_id: string
        }
        Update: {
          count?: number
          created_at?: string
          id?: string
          updated_at?: string
          usage_date?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_prediction_accuracy: {
        Row: {
          accuracy_grade: string | null
          average_fit_score_actual: number | null
          average_fit_score_predicted: number | null
          average_pick_position: number | null
          best_pick_player_id: string | null
          best_pick_player_name: string | null
          best_pick_position: number | null
          claude_picks: Json | null
          consensus_method: string | null
          created_at: string | null
          gemini_picks: Json | null
          gpt_picks: Json | null
          id: string
          model_version: string | null
          pick_results: NonNullable<Json>
          picks_in_top_10: number | null
          picks_in_top_20: number | null
          picks_in_top_5: number | null
          picks_made_cut: number | null
          picks_missed_cut: number | null
          prediction_id: string | null
          prompt_version: string | null
          scored_at: string | null
          season_year: number | null
          tour_code: string | null
          tournament_id: string | null
          tournament_name: string | null
        }
        ComputedFields: never
        Insert: {
          accuracy_grade?: string | null
          average_fit_score_actual?: number | null
          average_fit_score_predicted?: number | null
          average_pick_position?: number | null
          best_pick_player_id?: string | null
          best_pick_player_name?: string | null
          best_pick_position?: number | null
          claude_picks?: Json | null
          consensus_method?: string | null
          created_at?: string | null
          gemini_picks?: Json | null
          gpt_picks?: Json | null
          id?: string
          model_version?: string | null
          pick_results?: NonNullable<Json>
          picks_in_top_10?: number | null
          picks_in_top_20?: number | null
          picks_in_top_5?: number | null
          picks_made_cut?: number | null
          picks_missed_cut?: number | null
          prediction_id?: string | null
          prompt_version?: string | null
          scored_at?: string | null
          season_year?: number | null
          tour_code?: string | null
          tournament_id?: string | null
          tournament_name?: string | null
        }
        Update: {
          accuracy_grade?: string | null
          average_fit_score_actual?: number | null
          average_fit_score_predicted?: number | null
          average_pick_position?: number | null
          best_pick_player_id?: string | null
          best_pick_player_name?: string | null
          best_pick_position?: number | null
          claude_picks?: Json | null
          consensus_method?: string | null
          created_at?: string | null
          gemini_picks?: Json | null
          gpt_picks?: Json | null
          id?: string
          model_version?: string | null
          pick_results?: NonNullable<Json>
          picks_in_top_10?: number | null
          picks_in_top_20?: number | null
          picks_in_top_5?: number | null
          picks_made_cut?: number | null
          picks_missed_cut?: number | null
          prediction_id?: string | null
          prompt_version?: string | null
          scored_at?: string | null
          season_year?: number | null
          tour_code?: string | null
          tournament_id?: string | null
          tournament_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_prediction_accuracy_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "ai_predictions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_prediction_accuracy_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "ai_prediction_accuracy_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_predictions: {
        Row: {
          confidence: number | null
          consensus_data: Json | null
          course_analysis: Json | null
          dark_horses: Json | null
          expires_at: string | null
          generated_at: string | null
          id: string
          logic_version: number
          model_version: string
          predictions: NonNullable<Json>
          prompt_version: string | null
          research_context: Json | null
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          consensus_data?: Json | null
          course_analysis?: Json | null
          dark_horses?: Json | null
          expires_at?: string | null
          generated_at?: string | null
          id?: string
          logic_version?: number
          model_version: string
          predictions: NonNullable<Json>
          prompt_version?: string | null
          research_context?: Json | null
          tournament_id: string
        }
        Update: {
          confidence?: number | null
          consensus_data?: Json | null
          course_analysis?: Json | null
          dark_horses?: Json | null
          expires_at?: string | null
          generated_at?: string | null
          id?: string
          logic_version?: number
          model_version?: string
          predictions?: NonNullable<Json>
          prompt_version?: string | null
          research_context?: Json | null
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_predictions_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "ai_predictions_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      amateur_career_moments: {
        Row: {
          created_at: string
          id: string
          is_win: boolean
          text: string
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_win?: boolean
          text: string
          user_id: string
          year: number
        }
        Update: {
          created_at?: string
          id?: string
          is_win?: boolean
          text?: string
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "amateur_career_moments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "amateur_rank_links"
            referencedColumns: ["user_id"]
          },
        ]
      }
      amateur_events: {
        Row: {
          counting: boolean
          country: string | null
          event_name: string
          event_type: string | null
          event_week: string | null
          finish: string | null
          format: string | null
          points: number | null
          updated_at: string
          user_id: string
          wagr_event_id: number
          week_year: string
        }
        ComputedFields: never
        Insert: {
          counting?: boolean
          country?: string | null
          event_name: string
          event_type?: string | null
          event_week?: string | null
          finish?: string | null
          format?: string | null
          points?: number | null
          updated_at?: string
          user_id: string
          wagr_event_id: number
          week_year: string
        }
        Update: {
          counting?: boolean
          country?: string | null
          event_name?: string
          event_type?: string | null
          event_week?: string | null
          finish?: string | null
          format?: string | null
          points?: number | null
          updated_at?: string
          user_id?: string
          wagr_event_id?: number
          week_year?: string
        }
        Relationships: [
          {
            foreignKeyName: "amateur_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "amateur_rank_links"
            referencedColumns: ["user_id"]
          },
        ]
      }
      amateur_rank_history: {
        Row: {
          event_id: number | null
          event_name: string | null
          finish: string | null
          id: number
          points: number | null
          rank: number
          user_id: string
          week: number
        }
        ComputedFields: never
        Insert: {
          event_id?: number | null
          event_name?: string | null
          finish?: string | null
          id?: never
          points?: number | null
          rank: number
          user_id: string
          week: number
        }
        Update: {
          event_id?: number | null
          event_name?: string | null
          finish?: string | null
          id?: never
          points?: number | null
          rank?: number
          user_id?: string
          week?: number
        }
        Relationships: [
          {
            foreignKeyName: "amateur_rank_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "amateur_rank_links"
            referencedColumns: ["user_id"]
          },
        ]
      }
      amateur_rank_links: {
        Row: {
          last_error: string | null
          last_synced_at: string | null
          requested_at: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
          wagr_country: string | null
          wagr_name: string | null
          wagr_player_id: number
          wagr_slug: string
        }
        ComputedFields: never
        Insert: {
          last_error?: string | null
          last_synced_at?: string | null
          requested_at?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
          wagr_country?: string | null
          wagr_name?: string | null
          wagr_player_id: number
          wagr_slug: string
        }
        Update: {
          last_error?: string | null
          last_synced_at?: string | null
          requested_at?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
          wagr_country?: string | null
          wagr_name?: string | null
          wagr_player_id?: number
          wagr_slug?: string
        }
        Relationships: []
      }
      amateur_rank_summary: {
        Row: {
          best_rank: number | null
          counting_events: number | null
          divisor: number | null
          fetched_at: string
          points_average: number | null
          rank: number | null
          rank_week: number | null
          top10s: number | null
          user_id: string
          wins: number | null
        }
        ComputedFields: never
        Insert: {
          best_rank?: number | null
          counting_events?: number | null
          divisor?: number | null
          fetched_at?: string
          points_average?: number | null
          rank?: number | null
          rank_week?: number | null
          top10s?: number | null
          user_id: string
          wins?: number | null
        }
        Update: {
          best_rank?: number | null
          counting_events?: number | null
          divisor?: number | null
          fetched_at?: string
          points_average?: number | null
          rank?: number | null
          rank_week?: number | null
          top10s?: number | null
          user_id?: string
          wins?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "amateur_rank_summary_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "amateur_rank_links"
            referencedColumns: ["user_id"]
          },
        ]
      }
      amateur_stories: {
        Row: {
          body_blocks: NonNullable<Json>
          categories: string[]
          created_at: string
          headline: string
          id: string
          image_credit: string | null
          image_url: string | null
          kicker: string | null
          published_at: string | null
          slug: string
          source_text: string | null
          standfirst: string | null
          tournament_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_blocks?: NonNullable<Json>
          categories?: string[]
          created_at?: string
          headline: string
          id?: string
          image_credit?: string | null
          image_url?: string | null
          kicker?: string | null
          published_at?: string | null
          slug: string
          source_text?: string | null
          standfirst?: string | null
          tournament_name?: string | null
          updated_at?: string
        }
        Update: {
          body_blocks?: NonNullable<Json>
          categories?: string[]
          created_at?: string
          headline?: string
          id?: string
          image_credit?: string | null
          image_url?: string | null
          kicker?: string | null
          published_at?: string | null
          slug?: string
          source_text?: string | null
          standfirst?: string | null
          tournament_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string
          id: string
          ip: unknown
          name: string
          props: NonNullable<Json>
          ua: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip?: unknown
          name: string
          props?: NonNullable<Json>
          ua?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip?: unknown
          name?: string
          props?: NonNullable<Json>
          ua?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      app_config: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      badges: {
        Row: {
          category: Database["public"]["Enums"]["badge_category"]
          created_at: string | null
          criteria_type: string
          criteria_value: number
          description: string
          display_name: string
          emoji: string
          id: string
          is_active: boolean | null
          name: string
          tier: Database["public"]["Enums"]["badge_tier"]
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["badge_category"]
          created_at?: string | null
          criteria_type: string
          criteria_value: number
          description: string
          display_name: string
          emoji: string
          id?: string
          is_active?: boolean | null
          name: string
          tier: Database["public"]["Enums"]["badge_tier"]
          updated_at?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["badge_category"]
          created_at?: string | null
          criteria_type?: string
          criteria_value?: number
          description?: string
          display_name?: string
          emoji?: string
          id?: string
          is_active?: boolean | null
          name?: string
          tier?: Database["public"]["Enums"]["badge_tier"]
          updated_at?: string | null
        }
        Relationships: []
      }
      beta_waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
      blocked_actors: {
        Row: {
          blocked_actor_id: string
          blocked_actor_type: string
          blocker_actor_id: string
          blocker_actor_type: string
          created_at: string
          created_by_user: string
        }
        ComputedFields: never
        Insert: {
          blocked_actor_id: string
          blocked_actor_type: string
          blocker_actor_id: string
          blocker_actor_type: string
          created_at?: string
          created_by_user?: string
        }
        Update: {
          blocked_actor_id?: string
          blocked_actor_type?: string
          blocker_actor_id?: string
          blocker_actor_type?: string
          created_at?: string
          created_by_user?: string
        }
        Relationships: []
      }
      business_access_requests: {
        Row: {
          business_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          message: string | null
          requested_role: string
          requester_user_profile_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          message?: string | null
          requested_role?: string
          requester_user_profile_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          message?: string | null
          requested_role?: string
          requester_user_profile_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_access_requests_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_access_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_access_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_access_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_access_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_access_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_access_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_access_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_access_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_access_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_access_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_access_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_access_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      business_accounts: {
        Row: {
          address_label: string | null
          address_line1: string | null
          address_line2: string | null
          amenities: string[] | null
          booking_url: string | null
          category: string | null
          city: string | null
          club_id: string | null
          club_key: string | null
          club_name: string | null
          coach_levels_public: boolean
          coach_results_public: boolean
          country: string | null
          cover_image_url: string | null
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          description: string | null
          email: string | null
          founded_year: number | null
          id: string
          is_deleted: boolean
          is_system_account: boolean
          is_verified: boolean | null
          last_verification_action: string | null
          lat: number | null
          listing_status: string
          lng: number | null
          location: string | null
          location_precision: string | null
          location_updated_at: string | null
          logo_url: string | null
          mapbox_place_id: string | null
          name: string
          notification_preferences: NonNullable<Json>
          opening_hours: Json | null
          phone: string | null
          postcode: string | null
          primary_action: string | null
          region: string | null
          show_opening_hours: boolean
          slug: string | null
          social_links: Json | null
          updated_at: string | null
          verification_cooldown_until: string | null
          verification_recheck_at: string | null
          verification_recheck_due_at: string | null
          verification_recheck_reason: string | null
          verification_recheck_state: string | null
          verified_at: string | null
          verified_by: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address_label?: string | null
          address_line1?: string | null
          address_line2?: string | null
          amenities?: string[] | null
          booking_url?: string | null
          category?: string | null
          city?: string | null
          club_id?: string | null
          club_key?: string | null
          club_name?: string | null
          coach_levels_public?: boolean
          coach_results_public?: boolean
          country?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          email?: string | null
          founded_year?: number | null
          id?: string
          is_deleted?: boolean
          is_system_account?: boolean
          is_verified?: boolean | null
          last_verification_action?: string | null
          lat?: number | null
          listing_status?: string
          lng?: number | null
          location?: string | null
          location_precision?: string | null
          location_updated_at?: string | null
          logo_url?: string | null
          mapbox_place_id?: string | null
          name: string
          notification_preferences?: NonNullable<Json>
          opening_hours?: Json | null
          phone?: string | null
          postcode?: string | null
          primary_action?: string | null
          region?: string | null
          show_opening_hours?: boolean
          slug?: string | null
          social_links?: Json | null
          updated_at?: string | null
          verification_cooldown_until?: string | null
          verification_recheck_at?: string | null
          verification_recheck_due_at?: string | null
          verification_recheck_reason?: string | null
          verification_recheck_state?: string | null
          verified_at?: string | null
          verified_by?: string | null
          website?: string | null
        }
        Update: {
          address_label?: string | null
          address_line1?: string | null
          address_line2?: string | null
          amenities?: string[] | null
          booking_url?: string | null
          category?: string | null
          city?: string | null
          club_id?: string | null
          club_key?: string | null
          club_name?: string | null
          coach_levels_public?: boolean
          coach_results_public?: boolean
          country?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          email?: string | null
          founded_year?: number | null
          id?: string
          is_deleted?: boolean
          is_system_account?: boolean
          is_verified?: boolean | null
          last_verification_action?: string | null
          lat?: number | null
          listing_status?: string
          lng?: number | null
          location?: string | null
          location_precision?: string | null
          location_updated_at?: string | null
          logo_url?: string | null
          mapbox_place_id?: string | null
          name?: string
          notification_preferences?: NonNullable<Json>
          opening_hours?: Json | null
          phone?: string | null
          postcode?: string | null
          primary_action?: string | null
          region?: string | null
          show_opening_hours?: boolean
          slug?: string | null
          social_links?: Json | null
          updated_at?: string | null
          verification_cooldown_until?: string | null
          verification_recheck_at?: string | null
          verification_recheck_due_at?: string | null
          verification_recheck_reason?: string | null
          verification_recheck_state?: string | null
          verified_at?: string | null
          verified_by?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_accounts_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      business_activity_log: {
        Row: {
          actor_user_id: string | null
          business_id: string
          created_at: string
          id: string
          metadata: NonNullable<Json>
          type: string
        }
        ComputedFields: never
        Insert: {
          actor_user_id?: string | null
          business_id: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          type: string
        }
        Update: {
          actor_user_id?: string | null
          business_id?: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_activity_log_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      business_analytics_events: {
        Row: {
          action_type: string | null
          business_id: string
          content_id: string | null
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          source: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          business_id: string
          content_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          source?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string | null
          business_id?: string
          content_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          source?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_analytics_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      business_claimed_courses: {
        Row: {
          business_id: string
          course_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          course_id: string
          created_at?: string
          id?: string
        }
        Update: {
          business_id?: string
          course_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_claimed_courses_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_claimed_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "business_claimed_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_claimed_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      business_daily_metrics: {
        Row: {
          actions_call: number
          actions_directions: number
          actions_message: number
          actions_total: number
          actions_website: number
          business_id: string
          engagements: number
          golfers_reached: number
          impressions: number
          metric_date: string
          new_followers: number
          profile_visits: number
          reviews_count: number
        }
        ComputedFields: never
        Insert: {
          actions_call?: number
          actions_directions?: number
          actions_message?: number
          actions_total?: number
          actions_website?: number
          business_id: string
          engagements?: number
          golfers_reached?: number
          impressions?: number
          metric_date: string
          new_followers?: number
          profile_visits?: number
          reviews_count?: number
        }
        Update: {
          actions_call?: number
          actions_directions?: number
          actions_message?: number
          actions_total?: number
          actions_website?: number
          business_id?: string
          engagements?: number
          golfers_reached?: number
          impressions?: number
          metric_date?: string
          new_followers?: number
          profile_visits?: number
          reviews_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "business_daily_metrics_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      business_domain_verifications: {
        Row: {
          business_id: string
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          id: string
          request_id: string
          status: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          code_hash: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          request_id: string
          status?: string
          verified_at?: string | null
        }
        Update: {
          business_id?: string
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          request_id?: string
          status?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_domain_verifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_domain_verifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "business_verification_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      business_follows: {
        Row: {
          business_id: string
          created_at: string
          follower_actor_id: string
          follower_actor_type: string
          follower_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          follower_actor_id: string
          follower_actor_type?: string
          follower_id: string
          id?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          follower_actor_id?: string
          follower_actor_type?: string
          follower_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_follows_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      business_invites: {
        Row: {
          business_id: string
          created_at: string
          expires_at: string
          id: string
          invited_by: string
          invitee_email: string
          invitee_user_id: string | null
          role: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          expires_at?: string
          id?: string
          invited_by: string
          invitee_email: string
          invitee_user_id?: string | null
          role?: string
          status?: string
          token?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          invited_by?: string
          invitee_email?: string
          invitee_user_id?: string | null
          role?: string
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_invites_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_invites_invitee_user_id_fkey"
            columns: ["invitee_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_invites_invitee_user_id_fkey"
            columns: ["invitee_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_invites_invitee_user_id_fkey"
            columns: ["invitee_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_invites_invitee_user_id_fkey"
            columns: ["invitee_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_invites_invitee_user_id_fkey"
            columns: ["invitee_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_invites_invitee_user_id_fkey"
            columns: ["invitee_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      business_members: {
        Row: {
          business_id: string
          created_at: string | null
          id: string
          is_public: boolean
          job_title: string | null
          role: string
          user_profile_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string | null
          id?: string
          is_public?: boolean
          job_title?: string | null
          role: string
          user_profile_id: string
        }
        Update: {
          business_id?: string
          created_at?: string | null
          id?: string
          is_public?: boolean
          job_title?: string | null
          role?: string
          user_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      business_profile_events: {
        Row: {
          business_id: string
          created_at: string
          event_type: string
          id: string
          path: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          event_type: string
          id?: string
          path?: string | null
          user_id?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          event_type?: string
          id?: string
          path?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      business_profile_people: {
        Row: {
          business_id: string
          created_at: string
          id: string
          invited_by: string | null
          job_title: string | null
          responded_at: string | null
          status: string
          user_profile_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          invited_by?: string | null
          job_title?: string | null
          responded_at?: string | null
          status?: string
          user_profile_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          invited_by?: string | null
          job_title?: string | null
          responded_at?: string | null
          status?: string
          user_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_profile_people_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_people_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_profile_people_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_people_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_people_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_people_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_people_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_people_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_profile_people_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_people_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_people_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_people_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_people_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      business_tag_visibility: {
        Row: {
          business_id: string
          created_at: string
          hidden_at: string | null
          hidden_by: string | null
          id: string
          is_hidden: boolean
          post_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          hidden_at?: string | null
          hidden_by?: string | null
          id?: string
          is_hidden?: boolean
          post_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          hidden_at?: string | null
          hidden_by?: string | null
          id?: string
          is_hidden?: boolean
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_tag_visibility_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_tag_visibility_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_tag_visibility_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "business_tag_visibility_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      business_team_members: {
        Row: {
          business_id: string
          created_at: string
          created_by: string | null
          display_title: string | null
          id: string
          role: Database["public"]["Enums"]["business_team_role"]
          user_profile_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          created_by?: string | null
          display_title?: string | null
          id?: string
          role?: Database["public"]["Enums"]["business_team_role"]
          user_profile_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          created_by?: string | null
          display_title?: string | null
          id?: string
          role?: Database["public"]["Enums"]["business_team_role"]
          user_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_team_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_team_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_team_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_team_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_team_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_team_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_team_members_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      business_verification_approvals: {
        Row: {
          created_at: string
          id: string
          note: string | null
          request_id: string
          reviewer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          request_id: string
          reviewer_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          request_id?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_verification_approvals_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "business_verification_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      business_verification_requests: {
        Row: {
          admin_note: string | null
          approval_count: number
          business_id: string
          contact_email: string | null
          contact_role: string | null
          created_at: string
          domain: string | null
          domain_confirmed: boolean
          domain_confirmed_at: string | null
          id: string
          note: string | null
          proof_document_url: string | null
          proof_metadata: Json | null
          proof_method: string | null
          proof_value: string | null
          requested_by: string
          required_approvals: number
          requires_domain_check: boolean
          review_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          approval_count?: number
          business_id: string
          contact_email?: string | null
          contact_role?: string | null
          created_at?: string
          domain?: string | null
          domain_confirmed?: boolean
          domain_confirmed_at?: string | null
          id?: string
          note?: string | null
          proof_document_url?: string | null
          proof_metadata?: Json | null
          proof_method?: string | null
          proof_value?: string | null
          requested_by: string
          required_approvals?: number
          requires_domain_check?: boolean
          review_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          admin_note?: string | null
          approval_count?: number
          business_id?: string
          contact_email?: string | null
          contact_role?: string | null
          created_at?: string
          domain?: string | null
          domain_confirmed?: boolean
          domain_confirmed_at?: string | null
          id?: string
          note?: string | null
          proof_document_url?: string | null
          proof_metadata?: Json | null
          proof_method?: string | null
          proof_value?: string | null
          requested_by?: string
          required_approvals?: number
          requires_domain_check?: boolean
          review_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_verification_requests_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      caddie_logs: {
        Row: {
          audio_url: string | null
          content: string
          course_name: string | null
          created_at: string
          id: string
          location_lat: number | null
          location_lng: number | null
          location_name: string | null
          tags: string[] | null
          transcription: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          content: string
          course_name?: string | null
          created_at?: string
          id?: string
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          tags?: string[] | null
          transcription?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          audio_url?: string | null
          content?: string
          course_name?: string | null
          created_at?: string
          id?: string
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          tags?: string[] | null
          transcription?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      challenge_requirements: {
        Row: {
          challenge_id: string
          created_at: string | null
          id: string
          metric: string
          target: number
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          created_at?: string | null
          id?: string
          metric: string
          target: number
        }
        Update: {
          challenge_id?: string
          created_at?: string | null
          id?: string
          metric?: string
          target?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_requirements_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          auto_generated: boolean | null
          category: string
          created_at: string | null
          created_by: string | null
          description: string
          end_at: string
          id: string
          is_active: boolean | null
          shop_currency_reward: number | null
          start_at: string
          title: string
          type: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          auto_generated?: boolean | null
          category: string
          created_at?: string | null
          created_by?: string | null
          description: string
          end_at: string
          id?: string
          is_active?: boolean | null
          shop_currency_reward?: number | null
          start_at: string
          title: string
          type: string
          xp_reward: number
        }
        Update: {
          auto_generated?: boolean | null
          category?: string
          created_at?: string | null
          created_by?: string | null
          description?: string
          end_at?: string
          id?: string
          is_active?: boolean | null
          shop_currency_reward?: number | null
          start_at?: string
          title?: string
          type?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      championship_dispatches: {
        Row: {
          body: string
          created_at: string
          expires_at: string
          id: string
          kind: string
          season_id: string | null
          subject_display_name: string | null
          subject_user_id: string | null
          surfaced_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          expires_at?: string
          id?: string
          kind: string
          season_id?: string | null
          subject_display_name?: string | null
          subject_user_id?: string | null
          surfaced_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          expires_at?: string
          id?: string
          kind?: string
          season_id?: string | null
          subject_display_name?: string | null
          subject_user_id?: string | null
          surfaced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "championship_dispatches_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "championship_dispatches_subject_user_id_fkey"
            columns: ["subject_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "championship_dispatches_subject_user_id_fkey"
            columns: ["subject_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "championship_dispatches_subject_user_id_fkey"
            columns: ["subject_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "championship_dispatches_subject_user_id_fkey"
            columns: ["subject_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "championship_dispatches_subject_user_id_fkey"
            columns: ["subject_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "championship_dispatches_subject_user_id_fkey"
            columns: ["subject_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      championship_editorial_daily: {
        Row: {
          created_at: string
          date: string
          eyebrow: string
          generated_by: string
          headline: string
          headline_two: string
          id: string
          season_id: string | null
          snapshot_data: Json | null
          standfirst: string
          story_type: string
          surface: string
          time_filter: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string
          eyebrow: string
          generated_by?: string
          headline: string
          headline_two?: string
          id?: string
          season_id?: string | null
          snapshot_data?: Json | null
          standfirst: string
          story_type: string
          surface?: string
          time_filter: string
        }
        Update: {
          created_at?: string
          date?: string
          eyebrow?: string
          generated_by?: string
          headline?: string
          headline_two?: string
          id?: string
          season_id?: string | null
          snapshot_data?: Json | null
          standfirst?: string
          story_type?: string
          surface?: string
          time_filter?: string
        }
        Relationships: [
          {
            foreignKeyName: "championship_editorial_daily_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      championship_seasons: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          end_date: string
          icon: string | null
          id: string
          name: string
          prize_claimed: boolean | null
          prize_description: string | null
          season_number: number
          season_winner_courses: number | null
          season_winner_user_id: string | null
          sponsor_logo_url: string | null
          sponsor_name: string | null
          sponsor_url: string | null
          start_date: string
          status: string
          tagline: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          end_date: string
          icon?: string | null
          id?: string
          name: string
          prize_claimed?: boolean | null
          prize_description?: string | null
          season_number: number
          season_winner_courses?: number | null
          season_winner_user_id?: string | null
          sponsor_logo_url?: string | null
          sponsor_name?: string | null
          sponsor_url?: string | null
          start_date: string
          status?: string
          tagline?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string
          icon?: string | null
          id?: string
          name?: string
          prize_claimed?: boolean | null
          prize_description?: string | null
          season_number?: number
          season_winner_courses?: number | null
          season_winner_user_id?: string | null
          sponsor_logo_url?: string | null
          sponsor_name?: string | null
          sponsor_url?: string | null
          start_date?: string
          status?: string
          tagline?: string | null
        }
        Relationships: []
      }
      club_page_requests: {
        Row: {
          created_at: string
          id: string
          manager_email: string | null
          requested_club_id: string | null
          requested_club_key: string
          requested_club_name: string
          requester_user_profile_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          manager_email?: string | null
          requested_club_id?: string | null
          requested_club_key: string
          requested_club_name: string
          requester_user_profile_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          manager_email?: string | null
          requested_club_id?: string | null
          requested_club_key?: string
          requested_club_name?: string
          requester_user_profile_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_page_requests_requested_club_id_fkey"
            columns: ["requested_club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_page_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "club_page_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "club_page_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "club_page_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_page_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_page_requests_requester_user_profile_id_fkey"
            columns: ["requester_user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      coach_feedback: {
        Row: {
          attachments: Json | null
          author: string
          coach_id: string
          created_at: string
          id: string
          message: string
          share_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          author?: string
          coach_id: string
          created_at?: string
          id?: string
          message: string
          share_id: string
        }
        Update: {
          attachments?: Json | null
          author?: string
          coach_id?: string
          created_at?: string
          id?: string
          message?: string
          share_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_coach_feedback_coach"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "coach_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_coach_feedback_share"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "swing_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      coach_links: {
        Row: {
          asked_end: string | null
          asked_start: string | null
          business_id: string | null
          coach_user_id: string | null
          created_at: string
          end_index: number | null
          ended_at: string | null
          ended_by: string | null
          id: string
          period_set: boolean
          proposed_at: string | null
          proposed_by: string | null
          proposed_end: string | null
          proposed_start: string | null
          reopens: string | null
          requested_at: string
          requested_by: string
          requested_end: string | null
          requested_start: string | null
          responded_at: string | null
          responded_by: string | null
          share_name: boolean
          show_on_profile: boolean
          show_to_golfers: boolean
          start_index: number
          started_at: string
          status: string
          suggested_at: string | null
          suggested_by: string | null
          user_id: string
          coach_link_change: number | null
          coach_link_measured: boolean | null
        }
        ComputedFields: "coach_link_change" | "coach_link_measured"
        Insert: {
          asked_end?: string | null
          asked_start?: string | null
          business_id?: string | null
          coach_user_id?: string | null
          created_at?: string
          end_index?: number | null
          ended_at?: string | null
          ended_by?: string | null
          id?: string
          period_set?: boolean
          proposed_at?: string | null
          proposed_by?: string | null
          proposed_end?: string | null
          proposed_start?: string | null
          reopens?: string | null
          requested_at?: string
          requested_by?: string
          requested_end?: string | null
          requested_start?: string | null
          responded_at?: string | null
          responded_by?: string | null
          share_name?: boolean
          show_on_profile?: boolean
          show_to_golfers?: boolean
          start_index: number
          started_at?: string
          status?: string
          suggested_at?: string | null
          suggested_by?: string | null
          user_id: string
        }
        Update: {
          asked_end?: string | null
          asked_start?: string | null
          business_id?: string | null
          coach_user_id?: string | null
          created_at?: string
          end_index?: number | null
          ended_at?: string | null
          ended_by?: string | null
          id?: string
          period_set?: boolean
          proposed_at?: string | null
          proposed_by?: string | null
          proposed_end?: string | null
          proposed_start?: string | null
          reopens?: string | null
          requested_at?: string
          requested_by?: string
          requested_end?: string | null
          requested_start?: string | null
          responded_at?: string | null
          responded_by?: string | null
          share_name?: boolean
          show_on_profile?: boolean
          show_to_golfers?: boolean
          start_index?: number
          started_at?: string
          status?: string
          suggested_at?: string | null
          suggested_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coach_links_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_coach_user_id_fkey"
            columns: ["coach_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "coach_links_coach_user_id_fkey"
            columns: ["coach_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_coach_user_id_fkey"
            columns: ["coach_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_coach_user_id_fkey"
            columns: ["coach_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_coach_user_id_fkey"
            columns: ["coach_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_coach_user_id_fkey"
            columns: ["coach_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "coach_links_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_reopens_fkey"
            columns: ["reopens"]
            isOneToOne: false
            referencedRelation: "coach_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "coach_links_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "coach_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "coach_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      coach_profiles: {
        Row: {
          bio: string | null
          created_at: string
          email: string
          id: string
          lat: number | null
          lng: number | null
          name: string
          phone: string | null
          pricing_note: string | null
          region_code: string
          specialties: string[] | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          email: string
          id?: string
          lat?: number | null
          lng?: number | null
          name: string
          phone?: string | null
          pricing_note?: string | null
          region_code: string
          specialties?: string[] | null
          status?: string
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          email?: string
          id?: string
          lat?: number | null
          lng?: number | null
          name?: string
          phone?: string | null
          pricing_note?: string | null
          region_code?: string
          specialties?: string[] | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      coach_regions: {
        Row: {
          country: string
          created_at: string
          id: string
          lat: number | null
          lng: number | null
          name: string
          region_code: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          id?: string
          lat?: number | null
          lng?: number | null
          name: string
          region_code: string
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          lat?: number | null
          lng?: number | null
          name?: string
          region_code?: string
        }
        Relationships: []
      }
      coach_service_areas: {
        Row: {
          coach_id: string
          created_at: string | null
          id: string
          lat: number
          lng: number
          radius_km: number | null
        }
        ComputedFields: never
        Insert: {
          coach_id: string
          created_at?: string | null
          id?: string
          lat: number
          lng: number
          radius_km?: number | null
        }
        Update: {
          coach_id?: string
          created_at?: string | null
          id?: string
          lat?: number
          lng?: number
          radius_km?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "coach_service_areas_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      coaches: {
        Row: {
          academy: string | null
          active: boolean | null
          city: string | null
          country: string | null
          created_at: string | null
          id: string
          lat: number | null
          lng: number | null
          name: string
          price_max: number | null
          price_min: number | null
          region: string | null
          specialties: string[] | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          academy?: string | null
          active?: boolean | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          name: string
          price_max?: number | null
          price_min?: number | null
          region?: string | null
          specialties?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          academy?: string | null
          active?: boolean | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          name?: string
          price_max?: number | null
          price_min?: number | null
          region?: string | null
          specialties?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      college_logo_sources: {
        Row: {
          confidence: number | null
          created_at: string
          found_image_url: string | null
          found_page_url: string | null
          id: string
          last_error: string | null
          normalized_name: string
          source: string
          source_page_url: string | null
          status: string
          suggested_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          found_image_url?: string | null
          found_page_url?: string | null
          id?: string
          last_error?: string | null
          normalized_name: string
          source?: string
          source_page_url?: string | null
          status?: string
          suggested_url?: string | null
          updated_at?: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          found_image_url?: string | null
          found_page_url?: string | null
          id?: string
          last_error?: string | null
          normalized_name?: string
          source?: string
          source_page_url?: string | null
          status?: string
          suggested_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "college_logo_sources_normalized_name_fkey"
            columns: ["normalized_name"]
            isOneToOne: true
            referencedRelation: "college_media"
            referencedColumns: ["normalized_name"]
          },
        ]
      }
      college_media: {
        Row: {
          brand_hex: string | null
          college_name: string
          country: string | null
          created_at: string | null
          id: string
          logo_url: string | null
          normalized_name: string
          short_name: string | null
          source: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          brand_hex?: string | null
          college_name: string
          country?: string | null
          created_at?: string | null
          id?: string
          logo_url?: string | null
          normalized_name: string
          short_name?: string | null
          source?: string | null
          updated_at?: string | null
        }
        Update: {
          brand_hex?: string | null
          college_name?: string
          country?: string | null
          created_at?: string | null
          id?: string
          logo_url?: string | null
          normalized_name?: string
          short_name?: string | null
          source?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      college_rivalries: {
        Row: {
          college_a: string
          college_b: string
          context_label: string | null
          created_at: string
          id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          college_a: string
          college_b: string
          context_label?: string | null
          created_at?: string
          id?: string
          weight?: number
        }
        Update: {
          college_a?: string
          college_b?: string
          context_label?: string | null
          created_at?: string
          id?: string
          weight?: number
        }
        Relationships: []
      }
      college_season_stats: {
        Row: {
          avg_driving_accuracy: number | null
          avg_driving_distance: number | null
          avg_gir: number | null
          avg_putting: number | null
          avg_sand_saves: number | null
          avg_scoring: number | null
          avg_scrambling: number | null
          avg_sg_total: number | null
          created_at: string
          cuts_total: number
          earnings_total: number
          events_total: number
          id: string
          normalized_name: string
          player_count: number
          season_id: string | null
          top10_total: number
          top25_total: number
          updated_at: string
          wins_total: number
        }
        ComputedFields: never
        Insert: {
          avg_driving_accuracy?: number | null
          avg_driving_distance?: number | null
          avg_gir?: number | null
          avg_putting?: number | null
          avg_sand_saves?: number | null
          avg_scoring?: number | null
          avg_scrambling?: number | null
          avg_sg_total?: number | null
          created_at?: string
          cuts_total?: number
          earnings_total?: number
          events_total?: number
          id?: string
          normalized_name: string
          player_count?: number
          season_id?: string | null
          top10_total?: number
          top25_total?: number
          updated_at?: string
          wins_total?: number
        }
        Update: {
          avg_driving_accuracy?: number | null
          avg_driving_distance?: number | null
          avg_gir?: number | null
          avg_putting?: number | null
          avg_sand_saves?: number | null
          avg_scoring?: number | null
          avg_scrambling?: number | null
          avg_sg_total?: number | null
          created_at?: string
          cuts_total?: number
          earnings_total?: number
          events_total?: number
          id?: string
          normalized_name?: string
          player_count?: number
          season_id?: string | null
          top10_total?: number
          top25_total?: number
          updated_at?: string
          wins_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "college_season_stats_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "sr_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      college_stats_snapshots: {
        Row: {
          created_at: string
          cuts_total: number
          earnings_total: number
          events_total: number
          id: string
          normalized_name: string
          player_count: number
          season_id: string
          top10_total: number
          top25_total: number
          week_end: string
          week_start: string
          wins_total: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cuts_total?: number
          earnings_total?: number
          events_total?: number
          id?: string
          normalized_name: string
          player_count?: number
          season_id: string
          top10_total?: number
          top25_total?: number
          week_end: string
          week_start: string
          wins_total?: number
        }
        Update: {
          created_at?: string
          cuts_total?: number
          earnings_total?: number
          events_total?: number
          id?: string
          normalized_name?: string
          player_count?: number
          season_id?: string
          top10_total?: number
          top25_total?: number
          week_end?: string
          week_start?: string
          wins_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "college_stats_snapshots_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "sr_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      college_weekly_movers: {
        Row: {
          created_at: string
          cuts_delta: number
          earnings_delta: number
          earnings_rank_change: number | null
          earnings_rank_last_week: number | null
          earnings_rank_this_week: number | null
          id: string
          normalized_name: string
          season_id: string
          top10_delta: number
          week_start: string
          wins_delta: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cuts_delta?: number
          earnings_delta?: number
          earnings_rank_change?: number | null
          earnings_rank_last_week?: number | null
          earnings_rank_this_week?: number | null
          id?: string
          normalized_name: string
          season_id: string
          top10_delta?: number
          week_start: string
          wins_delta?: number
        }
        Update: {
          created_at?: string
          cuts_delta?: number
          earnings_delta?: number
          earnings_rank_change?: number | null
          earnings_rank_last_week?: number | null
          earnings_rank_this_week?: number | null
          id?: string
          normalized_name?: string
          season_id?: string
          top10_delta?: number
          week_start?: string
          wins_delta?: number
        }
        Relationships: [
          {
            foreignKeyName: "college_weekly_movers_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "sr_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      combination_achievements: {
        Row: {
          achievement_type: string
          badge_image_key: string | null
          created_at: string | null
          criteria_json: Json | null
          description: string
          id: string
          is_active: boolean | null
          name: string
          sort_order: number | null
          target_value: number
          tier_name: string
        }
        ComputedFields: never
        Insert: {
          achievement_type: string
          badge_image_key?: string | null
          created_at?: string | null
          criteria_json?: Json | null
          description: string
          id: string
          is_active?: boolean | null
          name: string
          sort_order?: number | null
          target_value: number
          tier_name: string
        }
        Update: {
          achievement_type?: string
          badge_image_key?: string | null
          created_at?: string | null
          criteria_json?: Json | null
          description?: string
          id?: string
          is_active?: boolean | null
          name?: string
          sort_order?: number | null
          target_value?: number
          tier_name?: string
        }
        Relationships: []
      }
      comment_likes_v2: {
        Row: {
          actor_id: string
          actor_type: string
          comment_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type?: string
          comment_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          actor_id?: string
          actor_type?: string
          comment_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_likes_v2_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments_v2"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_likes_v2_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      comments_v2: {
        Row: {
          actor_id: string | null
          actor_type: string
          content: string | null
          created_at: string
          id: string
          is_edited: boolean
          media_type: string | null
          media_url: string | null
          parent_id: string | null
          target_id: string
          target_secondary_id: string | null
          target_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_type?: string
          content?: string | null
          created_at?: string
          id?: string
          is_edited?: boolean
          media_type?: string | null
          media_url?: string | null
          parent_id?: string | null
          target_id: string
          target_secondary_id?: string | null
          target_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          actor_id?: string | null
          actor_type?: string
          content?: string | null
          created_at?: string
          id?: string
          is_edited?: boolean
          media_type?: string | null
          media_url?: string | null
          parent_id?: string | null
          target_id?: string
          target_secondary_id?: string | null
          target_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_v2_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments_v2"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_v2_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reactions: {
        Row: {
          actor_id: string
          actor_type: string
          created_at: string
          id: string
          target_id: string
          target_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type?: string
          created_at?: string
          id?: string
          target_id: string
          target_type: string
          user_id: string
        }
        Update: {
          actor_id?: string
          actor_type?: string
          created_at?: string
          id?: string
          target_id?: string
          target_type?: string
          user_id?: string
        }
        Relationships: []
      }
      conversation_members: {
        Row: {
          actor_id: string
          actor_type: string
          archived_at: string | null
          conversation_id: string
          id: string
          joined_at: string
          last_read_message_id: string | null
          left_at: string | null
          muted_until: string | null
          role: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type: string
          archived_at?: string | null
          conversation_id: string
          id?: string
          joined_at?: string
          last_read_message_id?: string | null
          left_at?: string | null
          muted_until?: string | null
          role?: string
        }
        Update: {
          actor_id?: string
          actor_type?: string
          archived_at?: string | null
          conversation_id?: string
          id?: string
          joined_at?: string
          last_read_message_id?: string | null
          left_at?: string | null
          muted_until?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          avatar_url: string | null
          created_at: string
          created_by_user: string | null
          dm_key: string | null
          id: string
          last_message_at: string
          last_message_preview: string | null
          title: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          created_by_user?: string | null
          dm_key?: string | null
          id?: string
          last_message_at?: string
          last_message_preview?: string | null
          title?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          created_by_user?: string | null
          dm_key?: string | null
          id?: string
          last_message_at?: string
          last_message_preview?: string | null
          title?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      cosmetic_loadouts: {
        Row: {
          equipped_post_frame: string | null
          equipped_profile_ring: string | null
          equipped_reaction_pack: string | null
          equipped_theme: string | null
          equipped_title: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          equipped_post_frame?: string | null
          equipped_profile_ring?: string | null
          equipped_reaction_pack?: string | null
          equipped_theme?: string | null
          equipped_title?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          equipped_post_frame?: string | null
          equipped_profile_ring?: string | null
          equipped_reaction_pack?: string | null
          equipped_theme?: string | null
          equipped_title?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cosmetic_loadouts_equipped_post_frame_fkey"
            columns: ["equipped_post_frame"]
            isOneToOne: false
            referencedRelation: "season_shop_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_equipped_profile_ring_fkey"
            columns: ["equipped_profile_ring"]
            isOneToOne: false
            referencedRelation: "season_shop_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_equipped_reaction_pack_fkey"
            columns: ["equipped_reaction_pack"]
            isOneToOne: false
            referencedRelation: "season_shop_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_equipped_theme_fkey"
            columns: ["equipped_theme"]
            isOneToOne: false
            referencedRelation: "season_shop_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_equipped_title_fkey"
            columns: ["equipped_title"]
            isOneToOne: false
            referencedRelation: "season_shop_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_loadouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      country_flags: {
        Row: {
          country_code: string
          created_at: string
          file_name: string
          flag_url: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          file_name: string
          flag_url: string
          id?: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          file_name?: string
          flag_url?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      country_region_mapping: {
        Row: {
          country_code: string
          id: string
          region_slug: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          id?: string
          region_slug: string
        }
        Update: {
          country_code?: string
          id?: string
          region_slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_region_mapping_region_slug_fkey"
            columns: ["region_slug"]
            isOneToOne: false
            referencedRelation: "regions_config"
            referencedColumns: ["slug"]
          },
        ]
      }
      course_change_log: {
        Row: {
          admin_user_id: string
          change_details: Json | null
          change_summary: string
          change_type: string
          course_id: string
          created_at: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          admin_user_id: string
          change_details?: Json | null
          change_summary: string
          change_type: string
          course_id: string
          created_at?: string | null
          id?: string
        }
        Update: {
          admin_user_id?: string
          change_details?: Json | null
          change_summary?: string
          change_type?: string
          course_id?: string
          created_at?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_change_log_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_change_log_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_change_log_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      course_claim_requests: {
        Row: {
          admin_note: string | null
          business_id: string
          club_id: string
          club_key: string | null
          created_at: string
          id: string
          proof_note: string | null
          requested_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          source_course_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          business_id: string
          club_id: string
          club_key?: string | null
          created_at?: string
          id?: string
          proof_note?: string | null
          requested_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_course_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          business_id?: string
          club_id?: string
          club_key?: string | null
          created_at?: string
          id?: string
          proof_note?: string | null
          requested_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_course_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_claim_requests_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_claim_requests_source_course_id_fkey"
            columns: ["source_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_claim_requests_source_course_id_fkey"
            columns: ["source_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_claim_requests_source_course_id_fkey"
            columns: ["source_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      course_dna_profiles: {
        Row: {
          avg_cut_line: number | null
          avg_winning_score: number | null
          course_type: string | null
          driving_accuracy_importance: number | null
          driving_distance_importance: number | null
          gir_importance: number | null
          green_speed_factor: number | null
          historical_winners: Json | null
          id: string
          last_updated: string | null
          par_3_scoring_importance: number | null
          par_4_scoring_importance: number | null
          par_5_scoring_importance: number | null
          putting_importance: number | null
          rough_severity_factor: number | null
          scoring_difficulty: number | null
          scrambling_importance: number | null
          sg_approach_importance: number | null
          sg_around_green_importance: number | null
          sg_off_tee_importance: number | null
          sg_putting_importance: number | null
          stat_correlations: Json | null
          tournaments_analyzed: number | null
          venue_id: string | null
          venue_name: string
          wind_exposure_factor: number | null
          years_of_data: number | null
        }
        ComputedFields: never
        Insert: {
          avg_cut_line?: number | null
          avg_winning_score?: number | null
          course_type?: string | null
          driving_accuracy_importance?: number | null
          driving_distance_importance?: number | null
          gir_importance?: number | null
          green_speed_factor?: number | null
          historical_winners?: Json | null
          id?: string
          last_updated?: string | null
          par_3_scoring_importance?: number | null
          par_4_scoring_importance?: number | null
          par_5_scoring_importance?: number | null
          putting_importance?: number | null
          rough_severity_factor?: number | null
          scoring_difficulty?: number | null
          scrambling_importance?: number | null
          sg_approach_importance?: number | null
          sg_around_green_importance?: number | null
          sg_off_tee_importance?: number | null
          sg_putting_importance?: number | null
          stat_correlations?: Json | null
          tournaments_analyzed?: number | null
          venue_id?: string | null
          venue_name: string
          wind_exposure_factor?: number | null
          years_of_data?: number | null
        }
        Update: {
          avg_cut_line?: number | null
          avg_winning_score?: number | null
          course_type?: string | null
          driving_accuracy_importance?: number | null
          driving_distance_importance?: number | null
          gir_importance?: number | null
          green_speed_factor?: number | null
          historical_winners?: Json | null
          id?: string
          last_updated?: string | null
          par_3_scoring_importance?: number | null
          par_4_scoring_importance?: number | null
          par_5_scoring_importance?: number | null
          putting_importance?: number | null
          rough_severity_factor?: number | null
          scoring_difficulty?: number | null
          scrambling_importance?: number | null
          sg_approach_importance?: number | null
          sg_around_green_importance?: number | null
          sg_off_tee_importance?: number | null
          sg_putting_importance?: number | null
          stat_correlations?: Json | null
          tournaments_analyzed?: number | null
          venue_id?: string | null
          venue_name?: string
          wind_exposure_factor?: number | null
          years_of_data?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "course_dna_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "sr_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_edit_suggestions: {
        Row: {
          admin_notes: string | null
          business_id: string
          course_id: string
          created_at: string | null
          current_value: string | null
          field_name: string
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          suggested_by: string | null
          suggested_value: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          business_id: string
          course_id: string
          created_at?: string | null
          current_value?: string | null
          field_name: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          suggested_by?: string | null
          suggested_value: string
        }
        Update: {
          admin_notes?: string | null
          business_id?: string
          course_id?: string
          created_at?: string | null
          current_value?: string | null
          field_name?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          suggested_by?: string | null
          suggested_value?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_edit_suggestions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_edit_suggestions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_edit_suggestions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_edit_suggestions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      course_hole_media: {
        Row: {
          added_at: string
          auto_confidence: number | null
          auto_notes: string | null
          auto_verdict: string | null
          course_id: string
          created_at: string
          duration_seconds: number | null
          exif_captured_at: string | null
          exif_lat: number | null
          exif_lng: number | null
          file_name: string | null
          height: number | null
          hole_no: number
          id: string
          media_type: string
          media_url: string
          poster_url: string | null
          proof_score_id: string | null
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_post_id: string | null
          source_post_media_id: string | null
          status: string
          stream_id: string | null
          tagged_by: string | null
          user_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          auto_confidence?: number | null
          auto_notes?: string | null
          auto_verdict?: string | null
          course_id: string
          created_at?: string
          duration_seconds?: number | null
          exif_captured_at?: string | null
          exif_lat?: number | null
          exif_lng?: number | null
          file_name?: string | null
          height?: number | null
          hole_no: number
          id?: string
          media_type?: string
          media_url: string
          poster_url?: string | null
          proof_score_id?: string | null
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_post_id?: string | null
          source_post_media_id?: string | null
          status?: string
          stream_id?: string | null
          tagged_by?: string | null
          user_id: string
          width?: number | null
        }
        Update: {
          added_at?: string
          auto_confidence?: number | null
          auto_notes?: string | null
          auto_verdict?: string | null
          course_id?: string
          created_at?: string
          duration_seconds?: number | null
          exif_captured_at?: string | null
          exif_lat?: number | null
          exif_lng?: number | null
          file_name?: string | null
          height?: number | null
          hole_no?: number
          id?: string
          media_type?: string
          media_url?: string
          poster_url?: string | null
          proof_score_id?: string | null
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_post_id?: string | null
          source_post_media_id?: string | null
          status?: string
          stream_id?: string | null
          tagged_by?: string | null
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "chm_source_post_fkey"
            columns: ["source_post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chm_source_post_fkey"
            columns: ["source_post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "chm_source_post_fkey"
            columns: ["source_post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "chm_source_post_media_fkey"
            columns: ["source_post_media_id"]
            isOneToOne: false
            referencedRelation: "post_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_hole_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_hole_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_hole_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      course_media: {
        Row: {
          course_id: string
          created_at: string
          file_name: string
          id: string
          media_type: string
          media_url: string
          rating_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          file_name: string
          id?: string
          media_type: string
          media_url: string
          rating_id: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          file_name?: string
          id?: string
          media_type?: string
          media_url?: string
          rating_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_media_rating_id_fkey"
            columns: ["rating_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
        ]
      }
      course_media_likes: {
        Row: {
          created_at: string | null
          id: string
          media_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          media_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          media_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      course_mood_blurbs: {
        Row: {
          blurb: string
          course_id: string
          expires_at: string
          generated_at: string
          id: string
          mood: string
          post_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          blurb: string
          course_id: string
          expires_at?: string
          generated_at?: string
          id?: string
          mood: string
          post_id?: string | null
          user_id?: string | null
        }
        Update: {
          blurb?: string
          course_id?: string
          expires_at?: string
          generated_at?: string
          id?: string
          mood?: string
          post_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_mood_blurbs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_mood_blurbs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_mood_blurbs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_mood_blurbs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_mood_blurbs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "course_mood_blurbs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      course_place_media: {
        Row: {
          added_at: string
          course_id: string
          created_at: string
          duration_seconds: number | null
          file_name: string | null
          height: number | null
          id: string
          media_type: string
          media_url: string
          place: string
          poster_url: string | null
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          stream_id: string | null
          tagged_by: string | null
          user_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          course_id: string
          created_at?: string
          duration_seconds?: number | null
          file_name?: string | null
          height?: number | null
          id?: string
          media_type?: string
          media_url: string
          place: string
          poster_url?: string | null
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          stream_id?: string | null
          tagged_by?: string | null
          user_id: string
          width?: number | null
        }
        Update: {
          added_at?: string
          course_id?: string
          created_at?: string
          duration_seconds?: number | null
          file_name?: string | null
          height?: number | null
          id?: string
          media_type?: string
          media_url?: string
          place?: string
          poster_url?: string | null
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          stream_id?: string | null
          tagged_by?: string | null
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "course_place_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_place_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_place_media_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      course_played_ticks: {
        Row: {
          course_id: string
          created_at: string
          reminded_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          reminded_at?: string | null
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          reminded_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_played_ticks_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_played_ticks_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_played_ticks_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_played_ticks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "course_played_ticks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_played_ticks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_played_ticks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_played_ticks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_played_ticks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      course_prestige_tags: {
        Row: {
          awarded_at: string
          course_id: string
          id: string
          metadata: Json | null
          season_id: string | null
          tag_label: string
          tag_type: string
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string
          course_id: string
          id?: string
          metadata?: Json | null
          season_id?: string | null
          tag_label: string
          tag_type: string
        }
        Update: {
          awarded_at?: string
          course_id?: string
          id?: string
          metadata?: Json | null
          season_id?: string | null
          tag_label?: string
          tag_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_prestige_tags_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_prestige_tags_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_prestige_tags_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_prestige_tags_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      course_rank_history: {
        Row: {
          course_id: string
          id: string
          rank: number
          rank_type: string
          recorded_at: string
          recorded_date: string
          time_period: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          id?: string
          rank: number
          rank_type: string
          recorded_at?: string
          recorded_date?: string
          time_period: string
        }
        Update: {
          course_id?: string
          id?: string
          rank?: number
          rank_type?: string
          recorded_at?: string
          recorded_date?: string
          time_period?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_rank_history_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_rank_history_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_rank_history_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      course_ratings: {
        Row: {
          clubhouse_score: number | null
          condition_score: number | null
          course_id: string
          created_at: string
          design_score: number | null
          facilities_score: number | null
          helpful_count: number | null
          id: string
          is_mock: boolean
          is_review_of_week: boolean | null
          rating: number
          review: string | null
          review_date: string | null
          review_of_week_week: string | null
          share_to_feed: boolean
          tee_label: string | null
          title: string | null
          unhelpful_count: number | null
          updated_at: string
          user_id: string | null
          verdict: string | null
        }
        ComputedFields: never
        Insert: {
          clubhouse_score?: number | null
          condition_score?: number | null
          course_id: string
          created_at?: string
          design_score?: number | null
          facilities_score?: number | null
          helpful_count?: number | null
          id?: string
          is_mock?: boolean
          is_review_of_week?: boolean | null
          rating: number
          review?: string | null
          review_date?: string | null
          review_of_week_week?: string | null
          share_to_feed?: boolean
          tee_label?: string | null
          title?: string | null
          unhelpful_count?: number | null
          updated_at?: string
          user_id?: string | null
          verdict?: string | null
        }
        Update: {
          clubhouse_score?: number | null
          condition_score?: number | null
          course_id?: string
          created_at?: string
          design_score?: number | null
          facilities_score?: number | null
          helpful_count?: number | null
          id?: string
          is_mock?: boolean
          is_review_of_week?: boolean | null
          rating?: number
          review?: string | null
          review_date?: string | null
          review_of_week_week?: string | null
          share_to_feed?: boolean
          tee_label?: string | null
          title?: string | null
          unhelpful_count?: number | null
          updated_at?: string
          user_id?: string | null
          verdict?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      course_requests: {
        Row: {
          admin_notes: string | null
          country: string | null
          course_name: string
          created_at: string
          for_business_id: string | null
          for_club_id: string | null
          for_course_id: string | null
          home_club_for_user_id: string | null
          id: string
          location: string
          note: string | null
          requested_by: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          country?: string | null
          course_name: string
          created_at?: string
          for_business_id?: string | null
          for_club_id?: string | null
          for_course_id?: string | null
          home_club_for_user_id?: string | null
          id?: string
          location: string
          note?: string | null
          requested_by: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          admin_notes?: string | null
          country?: string | null
          course_name?: string
          created_at?: string
          for_business_id?: string | null
          for_club_id?: string | null
          for_course_id?: string | null
          home_club_for_user_id?: string | null
          id?: string
          location?: string
          note?: string | null
          requested_by?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_requests_for_business_id_fkey"
            columns: ["for_business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_requests_for_club_id_fkey"
            columns: ["for_club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_requests_for_course_id_fkey"
            columns: ["for_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_requests_for_course_id_fkey"
            columns: ["for_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_requests_for_course_id_fkey"
            columns: ["for_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_requests_home_club_for_user_id_fkey"
            columns: ["home_club_for_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "course_requests_home_club_for_user_id_fkey"
            columns: ["home_club_for_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_requests_home_club_for_user_id_fkey"
            columns: ["home_club_for_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_requests_home_club_for_user_id_fkey"
            columns: ["home_club_for_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_requests_home_club_for_user_id_fkey"
            columns: ["home_club_for_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_requests_home_club_for_user_id_fkey"
            columns: ["home_club_for_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      course_review_media: {
        Row: {
          aspect_ratio: number | null
          created_at: string
          duration_seconds: number | null
          file_name: string | null
          file_size: number | null
          height: number | null
          id: string
          is_cover: boolean | null
          media_type: string
          media_url: string
          orientation: string | null
          owner_user_id: string | null
          poster_url: string | null
          review_id: string | null
          status: string
          stream_id: string | null
          upload_session_id: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: number | null
          created_at?: string
          duration_seconds?: number | null
          file_name?: string | null
          file_size?: number | null
          height?: number | null
          id?: string
          is_cover?: boolean | null
          media_type: string
          media_url: string
          orientation?: string | null
          owner_user_id?: string | null
          poster_url?: string | null
          review_id?: string | null
          status?: string
          stream_id?: string | null
          upload_session_id?: string | null
          width?: number | null
        }
        Update: {
          aspect_ratio?: number | null
          created_at?: string
          duration_seconds?: number | null
          file_name?: string | null
          file_size?: number | null
          height?: number | null
          id?: string
          is_cover?: boolean | null
          media_type?: string
          media_url?: string
          orientation?: string | null
          owner_user_id?: string | null
          poster_url?: string | null
          review_id?: string | null
          status?: string
          stream_id?: string | null
          upload_session_id?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "course_review_media_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
        ]
      }
      course_review_votes: {
        Row: {
          created_at: string
          id: string
          rating_id: string
          user_id: string
          vote_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          rating_id: string
          user_id: string
          vote_type: string
        }
        Update: {
          created_at?: string
          id?: string
          rating_id?: string
          user_id?: string
          vote_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_review_votes_rating_id_fkey"
            columns: ["rating_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
        ]
      }
      course_shortlists: {
        Row: {
          course_id: string
          created_at: string
          id: string
          list_key: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          list_key?: string | null
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          list_key?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_shortlists_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_shortlists_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_shortlists_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      course_tee_sets: {
        Row: {
          course_rating: number
          gender_scope: string
          holes: NonNullable<Json>
          id: string
          label_kind: string
          last_played_at: string | null
          par_total: number
          refreshed_at: string
          rounds_sampled: number
          slope_rating: number
          tee_label: string
          total_yards: number | null
          variants_merged: number
          whs_course_id: string
        }
        ComputedFields: never
        Insert: {
          course_rating: number
          gender_scope?: string
          holes: NonNullable<Json>
          id?: string
          label_kind: string
          last_played_at?: string | null
          par_total: number
          refreshed_at?: string
          rounds_sampled: number
          slope_rating: number
          tee_label: string
          total_yards?: number | null
          variants_merged?: number
          whs_course_id: string
        }
        Update: {
          course_rating?: number
          gender_scope?: string
          holes?: NonNullable<Json>
          id?: string
          label_kind?: string
          last_played_at?: string | null
          par_total?: number
          refreshed_at?: string
          rounds_sampled?: number
          slope_rating?: number
          tee_label?: string
          total_yards?: number | null
          variants_merged?: number
          whs_course_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_tee_sets_whs_course_id_fkey"
            columns: ["whs_course_id"]
            isOneToOne: false
            referencedRelation: "whs_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_tee_sets_history: {
        Row: {
          captured_at: string
          course_rating: number
          holes: NonNullable<Json>
          id: string
          par_total: number
          rounds_sampled: number
          slope_rating: number
          tee_label: string
          total_yards: number | null
          whs_course_id: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          course_rating: number
          holes: NonNullable<Json>
          id?: string
          par_total: number
          rounds_sampled: number
          slope_rating: number
          tee_label: string
          total_yards?: number | null
          whs_course_id: string
        }
        Update: {
          captured_at?: string
          course_rating?: number
          holes?: NonNullable<Json>
          id?: string
          par_total?: number
          rounds_sampled?: number
          slope_rating?: number
          tee_label?: string
          total_yards?: number | null
          whs_course_id?: string
        }
        Relationships: []
      }
      course_top100_memberships: {
        Row: {
          added_at: string | null
          course_id: string
          id: string
          list_id: string
          rank: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          added_at?: string | null
          course_id: string
          id?: string
          list_id: string
          rank: number
          updated_at?: string | null
        }
        Update: {
          added_at?: string | null
          course_id?: string
          id?: string
          list_id?: string
          rank?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_top100_memberships_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_top100_memberships_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_top100_memberships_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_top100_memberships_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "top100_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_top100_memberships_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["list_id"]
          },
        ]
      }
      creator_explore_hidden: {
        Row: {
          added_at: string
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          reason?: string | null
          user_id: string
        }
        Update: {
          added_at?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      creator_profile_events: {
        Row: {
          created_at: string
          creator_page_id: string
          event_type: string
          id: string
          path: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_page_id: string
          event_type?: string
          id?: string
          path?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          creator_page_id?: string
          event_type?: string
          id?: string
          path?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      discover_rail_cache: {
        Row: {
          computed_at: string
          item_count: number
          payload: NonNullable<Json>
          rail_key: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          item_count?: number
          payload: NonNullable<Json>
          rail_key: string
        }
        Update: {
          computed_at?: string
          item_count?: number
          payload?: NonNullable<Json>
          rail_key?: string
        }
        Relationships: []
      }
      division_config: {
        Row: {
          created_at: string | null
          display_name: string
          division_id: string
          icon_url: string | null
          id: string
          promotion_zone_size: number | null
          relegation_zone_size: number | null
          ring_color: string
          sort_order: number
          threshold: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          display_name: string
          division_id: string
          icon_url?: string | null
          id?: string
          promotion_zone_size?: number | null
          relegation_zone_size?: number | null
          ring_color: string
          sort_order: number
          threshold: number
        }
        Update: {
          created_at?: string | null
          display_name?: string
          division_id?: string
          icon_url?: string | null
          id?: string
          promotion_zone_size?: number | null
          relegation_zone_size?: number | null
          ring_color?: string
          sort_order?: number
          threshold?: number
        }
        Relationships: []
      }
      echo_chat_messages: {
        Row: {
          chat_id: string
          content: string
          created_at: string
          id: string
          meta: NonNullable<Json>
          role: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          content: string
          created_at?: string
          id?: string
          meta?: NonNullable<Json>
          role: string
        }
        Update: {
          chat_id?: string
          content?: string
          created_at?: string
          id?: string
          meta?: NonNullable<Json>
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "echo_chat_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "echo_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      echo_chats: {
        Row: {
          created_at: string
          id: string
          last_message_at: string
          pinned: boolean
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string
          pinned?: boolean
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string
          pinned?: boolean
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      echo_engine_health: {
        Row: {
          chars: number | null
          checked_at: string
          engine: string
          error: string | null
          id: string
          model_id: string | null
          ms: number | null
          ok: boolean
        }
        ComputedFields: never
        Insert: {
          chars?: number | null
          checked_at?: string
          engine: string
          error?: string | null
          id?: string
          model_id?: string | null
          ms?: number | null
          ok: boolean
        }
        Update: {
          chars?: number | null
          checked_at?: string
          engine?: string
          error?: string | null
          id?: string
          model_id?: string | null
          ms?: number | null
          ok?: boolean
        }
        Relationships: []
      }
      echo_v2_rate_limits: {
        Row: {
          count: number
          user_id: string
          window_kind: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          user_id: string
          window_kind: string
          window_start: string
        }
        Update: {
          count?: number
          user_id?: string
          window_kind?: string
          window_start?: string
        }
        Relationships: []
      }
      echo_v2_response_cache: {
        Row: {
          created_at: string
          expires_at: string
          hit_count: number
          meta: NonNullable<Json>
          query_hash: string
          response_text: string
          route: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          hit_count?: number
          meta?: NonNullable<Json>
          query_hash: string
          response_text: string
          route: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          hit_count?: number
          meta?: NonNullable<Json>
          query_hash?: string
          response_text?: string
          route?: string
        }
        Relationships: []
      }
      editorial_card_likes: {
        Row: {
          card_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          card_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "editorial_card_likes_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "editorial_feed_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_debate_votes: {
        Row: {
          card_id: string
          created_at: string
          id: string
          option: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          id?: string
          option: string
          user_id: string
        }
        Update: {
          card_id?: string
          created_at?: string
          id?: string
          option?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "editorial_debate_votes_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "editorial_feed_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_feed_cards: {
        Row: {
          active_from: string
          active_until: string
          body: string | null
          body_extended: string | null
          card_type: string
          comment_count: number
          course_editorial_blurb: string | null
          course_id: string | null
          created_at: string
          debate_option_a: string | null
          debate_option_a_course_id: string | null
          debate_option_b: string | null
          debate_option_b_course_id: string | null
          debate_votes_a: number
          debate_votes_b: number
          generation_metadata: Json | null
          history_date: string | null
          history_year: number | null
          id: string
          is_active: boolean
          reaction_count: number
          source_rating_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_from: string
          active_until: string
          body?: string | null
          body_extended?: string | null
          card_type: string
          comment_count?: number
          course_editorial_blurb?: string | null
          course_id?: string | null
          created_at?: string
          debate_option_a?: string | null
          debate_option_a_course_id?: string | null
          debate_option_b?: string | null
          debate_option_b_course_id?: string | null
          debate_votes_a?: number
          debate_votes_b?: number
          generation_metadata?: Json | null
          history_date?: string | null
          history_year?: number | null
          id?: string
          is_active?: boolean
          reaction_count?: number
          source_rating_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active_from?: string
          active_until?: string
          body?: string | null
          body_extended?: string | null
          card_type?: string
          comment_count?: number
          course_editorial_blurb?: string | null
          course_id?: string | null
          created_at?: string
          debate_option_a?: string | null
          debate_option_a_course_id?: string | null
          debate_option_b?: string | null
          debate_option_b_course_id?: string | null
          debate_votes_a?: number
          debate_votes_b?: number
          generation_metadata?: Json | null
          history_date?: string | null
          history_year?: number | null
          id?: string
          is_active?: boolean
          reaction_count?: number
          source_rating_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "editorial_feed_cards_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_debate_option_a_course_id_fkey"
            columns: ["debate_option_a_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_debate_option_a_course_id_fkey"
            columns: ["debate_option_a_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_debate_option_a_course_id_fkey"
            columns: ["debate_option_a_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_debate_option_b_course_id_fkey"
            columns: ["debate_option_b_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_debate_option_b_course_id_fkey"
            columns: ["debate_option_b_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_debate_option_b_course_id_fkey"
            columns: ["debate_option_b_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "editorial_feed_cards_source_rating_id_fkey"
            columns: ["source_rating_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
        ]
      }
      email_unsubscribes: {
        Row: {
          email: string | null
          source: string | null
          unsubscribed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email?: string | null
          source?: string | null
          unsubscribed_at?: string
          user_id: string
        }
        Update: {
          email?: string | null
          source?: string | null
          unsubscribed_at?: string
          user_id?: string
        }
        Relationships: []
      }
      event_leaderboard: {
        Row: {
          event_id: string
          id: string
          movement: number | null
          participant_id: string
          position_gross: number | null
          position_net: number | null
          position_stableford: number | null
          rounds_played: number | null
          total_gross: number | null
          total_net: number | null
          total_stableford: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          movement?: number | null
          participant_id: string
          position_gross?: number | null
          position_net?: number | null
          position_stableford?: number | null
          rounds_played?: number | null
          total_gross?: number | null
          total_net?: number | null
          total_stableford?: number | null
          updated_at?: string
        }
        Update: {
          event_id?: string
          id?: string
          movement?: number | null
          participant_id?: string
          position_gross?: number | null
          position_net?: number | null
          position_stableford?: number | null
          rounds_played?: number | null
          total_gross?: number | null
          total_net?: number | null
          total_stableford?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_leaderboard_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_leaderboard_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      event_moments: {
        Row: {
          created_at: string
          description: string | null
          headline: string
          id: string
          moment_type: string
          player_id: string | null
          sort_order: number
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          headline: string
          id?: string
          moment_type: string
          player_id?: string | null
          sort_order?: number
          tournament_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          headline?: string
          id?: string
          moment_type?: string
          player_id?: string | null
          sort_order?: number
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_moments_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_moments_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "event_moments_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      event_participants: {
        Row: {
          amount_due: number | null
          amount_paid: number | null
          created_at: string
          event_id: string
          guest_email: string | null
          guest_name: string | null
          guest_phone: string | null
          handicap_index: number | null
          id: string
          invitation_status: string
          invited_at: string | null
          invited_by: string | null
          payment_status: string | null
          playing_handicap: number | null
          responded_at: string | null
          role: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_due?: number | null
          amount_paid?: number | null
          created_at?: string
          event_id: string
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          handicap_index?: number | null
          id?: string
          invitation_status?: string
          invited_at?: string | null
          invited_by?: string | null
          payment_status?: string | null
          playing_handicap?: number | null
          responded_at?: string | null
          role?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount_due?: number | null
          amount_paid?: number | null
          created_at?: string
          event_id?: string
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          handicap_index?: number | null
          id?: string
          invitation_status?: string
          invited_at?: string | null
          invited_by?: string | null
          payment_status?: string | null
          playing_handicap?: number | null
          responded_at?: string | null
          role?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_participants_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_winners: {
        Row: {
          created_at: string
          final_round_score: number | null
          headline: string | null
          id: string
          is_playoff: boolean | null
          margin: number | null
          narrative: string | null
          player_id: string | null
          score_to_par: number | null
          tournament_id: string
          updated_at: string
          winning_score: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          final_round_score?: number | null
          headline?: string | null
          id?: string
          is_playoff?: boolean | null
          margin?: number | null
          narrative?: string | null
          player_id?: string | null
          score_to_par?: number | null
          tournament_id: string
          updated_at?: string
          winning_score?: number | null
        }
        Update: {
          created_at?: string
          final_round_score?: number | null
          headline?: string | null
          id?: string
          is_playoff?: boolean | null
          margin?: number | null
          narrative?: string | null
          player_id?: string | null
          score_to_par?: number | null
          tournament_id?: string
          updated_at?: string
          winning_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "event_winners_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_winners_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "event_winners_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          allow_waitlist: boolean | null
          club_id: string | null
          cover_image_url: string | null
          created_at: string
          created_by: string
          description: string | null
          end_date: string | null
          event_type: string
          handicap_allowance: number | null
          id: string
          max_handicap: number | null
          max_participants: number | null
          name: string
          published_at: string | null
          registration_deadline: string | null
          scoring_format: string | null
          share_code: string | null
          start_date: string
          status: string
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          allow_waitlist?: boolean | null
          club_id?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          end_date?: string | null
          event_type?: string
          handicap_allowance?: number | null
          id?: string
          max_handicap?: number | null
          max_participants?: number | null
          name: string
          published_at?: string | null
          registration_deadline?: string | null
          scoring_format?: string | null
          share_code?: string | null
          start_date: string
          status?: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          allow_waitlist?: boolean | null
          club_id?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          end_date?: string | null
          event_type?: string
          handicap_allowance?: number | null
          id?: string
          max_handicap?: number | null
          max_participants?: number | null
          name?: string
          published_at?: string | null
          registration_deadline?: string | null
          scoring_format?: string | null
          share_code?: string | null
          start_date?: string
          status?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      explore_config: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          value: number
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      explore_course_themes: {
        Row: {
          course_id: string
          created_at: string
          id: string
          theme_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          theme_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          theme_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "explore_course_themes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "explore_course_themes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "explore_course_themes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "explore_course_themes_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "explore_themes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "explore_course_themes_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "vw_theme_activity_30d"
            referencedColumns: ["theme_id"]
          },
        ]
      }
      explore_featured_courses: {
        Row: {
          active: boolean
          card_media_url: string
          card_type: string
          course_id: string
          created_at: string
          id: string
          play_url: string | null
          sort_order: number
          source_label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          card_media_url: string
          card_type?: string
          course_id: string
          created_at?: string
          id?: string
          play_url?: string | null
          sort_order?: number
          source_label: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          card_media_url?: string
          card_type?: string
          course_id?: string
          created_at?: string
          id?: string
          play_url?: string | null
          sort_order?: number
          source_label?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "explore_featured_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "explore_featured_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "explore_featured_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      explore_region_members: {
        Row: {
          country: string
          created_at: string
          id: string
          region_id: string
          sub_country: string | null
        }
        ComputedFields: never
        Insert: {
          country: string
          created_at?: string
          id?: string
          region_id: string
          sub_country?: string | null
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          region_id?: string
          sub_country?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "explore_region_members_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "explore_regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "explore_region_members_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "vw_region_activity_30d"
            referencedColumns: ["region_id"]
          },
        ]
      }
      explore_regions: {
        Row: {
          created_at: string
          hero_image_url: string | null
          id: string
          slug: string
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hero_image_url?: string | null
          id?: string
          slug: string
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hero_image_url?: string | null
          id?: string
          slug?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      explore_themes: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          slug: string
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          slug: string
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          slug?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      feat_reactions: {
        Row: {
          created_at: string
          event_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_key?: string
          user_id?: string
        }
        Relationships: []
      }
      featured_creators_all: {
        Row: {
          actor_id: string
          actor_type: string
          added_at: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type: string
          added_at?: string
          sort_order?: number
        }
        Update: {
          actor_id?: string
          actor_type?: string
          added_at?: string
          sort_order?: number
        }
        Relationships: []
      }
      featured_rounds_history: {
        Row: {
          featured_at: string
          score_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          featured_at?: string
          score_id: string
          user_id: string
        }
        Update: {
          featured_at?: string
          score_id?: string
          user_id?: string
        }
        Relationships: []
      }
      feed_config: {
        Row: {
          description: string | null
          key: string
          value: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          value: number
        }
        Update: {
          description?: string | null
          key?: string
          value?: number
        }
        Relationships: []
      }
      feed_own_post_seen: {
        Row: {
          post_id: string
          seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          post_id: string
          seen_at?: string
          user_id: string
        }
        Update: {
          post_id?: string
          seen_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_own_post_seen_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_own_post_seen_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "feed_own_post_seen_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      feed_own_post_served: {
        Row: {
          first_served_at: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          first_served_at?: string
          post_id: string
          user_id: string
        }
        Update: {
          first_served_at?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_own_post_served_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_own_post_served_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "feed_own_post_served_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          follower_actor_id: string
          follower_actor_type: string
          follower_user_id: string
          following_actor_id: string
          following_actor_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_actor_id: string
          follower_actor_type: string
          follower_user_id: string
          following_actor_id: string
          following_actor_type: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_actor_id?: string
          follower_actor_type?: string
          follower_user_id?: string
          following_actor_id?: string
          following_actor_type?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_user_fk"
            columns: ["follower_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "follows_follower_user_fk"
            columns: ["follower_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "follows_follower_user_fk"
            columns: ["follower_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "follows_follower_user_fk"
            columns: ["follower_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_follower_user_fk"
            columns: ["follower_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_follower_user_fk"
            columns: ["follower_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      friend_featured_round: {
        Row: {
          algorithm_version: string
          computed_at: string
          expires_at: string
          freshness_window_days: number
          is_personal_best: boolean
          score_id: string | null
          scoring_breakdown: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          algorithm_version?: string
          computed_at?: string
          expires_at?: string
          freshness_window_days?: number
          is_personal_best?: boolean
          score_id?: string | null
          scoring_breakdown?: Json | null
          user_id: string
        }
        Update: {
          algorithm_version?: string
          computed_at?: string
          expires_at?: string
          freshness_window_days?: number
          is_personal_best?: boolean
          score_id?: string | null
          scoring_breakdown?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "friend_featured_round_score_id_fkey"
            columns: ["score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "friend_featured_round_score_id_fkey"
            columns: ["score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_rivalry: {
        Row: {
          computed_at: string
          gross_record: NonNullable<Json>
          rival_friend_row_id: string | null
          rival_handicap: number | null
          rival_trend_delta: number | null
          rival_user_id: string | null
          shared_round_results: NonNullable<Json>
          shared_rounds_count: number
          shared_rounds_last_90d: number
          slot_index: number
          slot_kind: string
          stableford_record: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          gross_record?: NonNullable<Json>
          rival_friend_row_id?: string | null
          rival_handicap?: number | null
          rival_trend_delta?: number | null
          rival_user_id?: string | null
          shared_round_results?: NonNullable<Json>
          shared_rounds_count?: number
          shared_rounds_last_90d?: number
          slot_index: number
          slot_kind: string
          stableford_record?: NonNullable<Json>
          user_id: string
        }
        Update: {
          computed_at?: string
          gross_record?: NonNullable<Json>
          rival_friend_row_id?: string | null
          rival_handicap?: number | null
          rival_trend_delta?: number | null
          rival_user_id?: string | null
          shared_round_results?: NonNullable<Json>
          shared_rounds_count?: number
          shared_rounds_last_90d?: number
          slot_index?: number
          slot_kind?: string
          stableford_record?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      gam_badge_catalogue: {
        Row: {
          category: string
          color_token: string
          counter_metric: string | null
          counter_tiers: Json | null
          created_at: string
          description: string
          display_order: number
          icon_name: string
          id: string
          is_active: boolean
          kind: string
          rarity: string
          season_end: string | null
          season_start: string | null
          threshold_field: string | null
          threshold_op: string | null
          threshold_value: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          color_token?: string
          counter_metric?: string | null
          counter_tiers?: Json | null
          created_at?: string
          description: string
          display_order?: number
          icon_name: string
          id: string
          is_active?: boolean
          kind: string
          rarity: string
          season_end?: string | null
          season_start?: string | null
          threshold_field?: string | null
          threshold_op?: string | null
          threshold_value?: number | null
          title: string
        }
        Update: {
          category?: string
          color_token?: string
          counter_metric?: string | null
          counter_tiers?: Json | null
          created_at?: string
          description?: string
          display_order?: number
          icon_name?: string
          id?: string
          is_active?: boolean
          kind?: string
          rarity?: string
          season_end?: string | null
          season_start?: string | null
          threshold_field?: string | null
          threshold_op?: string | null
          threshold_value?: number | null
          title?: string
        }
        Relationships: []
      }
      gam_course_legends: {
        Row: {
          attained_at: string
          category: string
          course_id: string
          id: string
          is_current: boolean
          rank: number
          trigger_whs_score_id: string | null
          updated_at: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          attained_at: string
          category: string
          course_id: string
          id?: string
          is_current?: boolean
          rank: number
          trigger_whs_score_id?: string | null
          updated_at?: string
          user_id: string
          value: number
        }
        Update: {
          attained_at?: string
          category?: string
          course_id?: string
          id?: string
          is_current?: boolean
          rank?: number
          trigger_whs_score_id?: string | null
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "gam_course_legends_trigger_whs_score_id_fkey"
            columns: ["trigger_whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "gam_course_legends_trigger_whs_score_id_fkey"
            columns: ["trigger_whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      gam_course_legends_pre_purge: {
        Row: {
          attained_at: string | null
          category: string | null
          course_id: string | null
          id: string | null
          is_current: boolean | null
          rank: number | null
          trigger_whs_score_id: string | null
          updated_at: string | null
          user_id: string | null
          value: number | null
        }
        ComputedFields: never
        Insert: {
          attained_at?: string | null
          category?: string | null
          course_id?: string | null
          id?: string | null
          is_current?: boolean | null
          rank?: number | null
          trigger_whs_score_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          value?: number | null
        }
        Update: {
          attained_at?: string | null
          category?: string | null
          course_id?: string | null
          id?: string | null
          is_current?: boolean | null
          rank?: number | null
          trigger_whs_score_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          value?: number | null
        }
        Relationships: []
      }
      gam_evaluation_queue: {
        Row: {
          attempts: number
          enqueued_at: string
          error: string | null
          evaluator_version: number
          id: string
          processed_at: string | null
          status: string
          user_id: string
          whs_score_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          enqueued_at?: string
          error?: string | null
          evaluator_version?: number
          id?: string
          processed_at?: string | null
          status?: string
          user_id: string
          whs_score_id: string
        }
        Update: {
          attempts?: number
          enqueued_at?: string
          error?: string | null
          evaluator_version?: number
          id?: string
          processed_at?: string | null
          status?: string
          user_id?: string
          whs_score_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gam_evaluation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_evaluation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_evaluation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_evaluation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_evaluation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_evaluation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_evaluation_queue_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "gam_evaluation_queue_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      gam_legend_pulse_events: {
        Row: {
          category: string
          category_value: number | null
          counterparty_user_id: string | null
          course_id: string
          created_at: string
          id: string
          kind: string
          occurred_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          category_value?: number | null
          counterparty_user_id?: string | null
          course_id: string
          created_at?: string
          id?: string
          kind: string
          occurred_at?: string
          user_id: string
        }
        Update: {
          category?: string
          category_value?: number | null
          counterparty_user_id?: string | null
          course_id?: string
          created_at?: string
          id?: string
          kind?: string
          occurred_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gam_legend_pulse_events_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "gam_legend_pulse_events_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_legend_pulse_events_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      gam_member_unit_bests: {
        Row: {
          attempts: number
          best_attained_at: string | null
          best_score_id: string | null
          best_value: number | null
          birdied: boolean
          first_birdie_at: string | null
          golf_course_id: string
          second_value: number | null
          tenth_value: number | null
          third_value: number | null
          unit_key: number
          unit_kind: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          best_attained_at?: string | null
          best_score_id?: string | null
          best_value?: number | null
          birdied?: boolean
          first_birdie_at?: string | null
          golf_course_id: string
          second_value?: number | null
          tenth_value?: number | null
          third_value?: number | null
          unit_key?: number
          unit_kind: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          best_attained_at?: string | null
          best_score_id?: string | null
          best_value?: number | null
          birdied?: boolean
          first_birdie_at?: string | null
          golf_course_id?: string
          second_value?: number | null
          tenth_value?: number | null
          third_value?: number | null
          unit_key?: number
          unit_kind?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      gam_notification_outbox: {
        Row: {
          created_at: string
          deduplication_key: string | null
          id: string
          notification_type: string
          scheduled_for: string
          sent_at: string | null
          status: string
          template_id: string
          template_payload: NonNullable<Json>
          trigger_whs_score_id: string | null
          urgency: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deduplication_key?: string | null
          id?: string
          notification_type: string
          scheduled_for?: string
          sent_at?: string | null
          status?: string
          template_id: string
          template_payload: NonNullable<Json>
          trigger_whs_score_id?: string | null
          urgency?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deduplication_key?: string | null
          id?: string
          notification_type?: string
          scheduled_for?: string
          sent_at?: string | null
          status?: string
          template_id?: string
          template_payload?: NonNullable<Json>
          trigger_whs_score_id?: string | null
          urgency?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gam_notification_outbox_trigger_whs_score_id_fkey"
            columns: ["trigger_whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "gam_notification_outbox_trigger_whs_score_id_fkey"
            columns: ["trigger_whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_notification_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_notification_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_notification_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_notification_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_notification_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_notification_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      gam_round_awards: {
        Row: {
          attempts_at_detection: number | null
          award_kind: string
          delta: number | null
          detected_at: string
          previous_value: number | null
          rank_here: number | null
          tier: string
          unit_key: number
          unit_kind: string
          user_id: string
          value: number | null
          whs_score_id: string
        }
        ComputedFields: never
        Insert: {
          attempts_at_detection?: number | null
          award_kind: string
          delta?: number | null
          detected_at?: string
          previous_value?: number | null
          rank_here?: number | null
          tier: string
          unit_key?: number
          unit_kind: string
          user_id: string
          value?: number | null
          whs_score_id: string
        }
        Update: {
          attempts_at_detection?: number | null
          award_kind?: string
          delta?: number | null
          detected_at?: string
          previous_value?: number | null
          rank_here?: number | null
          tier?: string
          unit_key?: number
          unit_kind?: string
          user_id?: string
          value?: number | null
          whs_score_id?: string
        }
        Relationships: []
      }
      gam_round_feat_rarity: {
        Row: {
          detected_at: string
          distinct_members_at_detection: number
          feat_kind: string
          global_ordinal: number
          total_rounds_at_detection: number
          whs_score_id: string
        }
        ComputedFields: never
        Insert: {
          detected_at?: string
          distinct_members_at_detection: number
          feat_kind: string
          global_ordinal: number
          total_rounds_at_detection: number
          whs_score_id: string
        }
        Update: {
          detected_at?: string
          distinct_members_at_detection?: number
          feat_kind?: string
          global_ordinal?: number
          total_rounds_at_detection?: number
          whs_score_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gam_round_feat_rarity_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: false
            referencedRelation: "gam_round_net"
            referencedColumns: ["whs_score_id"]
          },
          {
            foreignKeyName: "gam_round_feat_rarity_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: false
            referencedRelation: "gam_round_stats"
            referencedColumns: ["whs_score_id"]
          },
        ]
      }
      gam_round_stats: {
        Row: {
          albatrosses: number
          awards_evaluated_at: string | null
          back_nine_to_par: number | null
          beat_par: boolean
          birdies: number
          bogeys: number
          clean_card: boolean
          counter_settled: boolean | null
          course_id: string | null
          course_name: string | null
          course_par: number | null
          course_rating: number | null
          created_at: string
          delta_index: number | null
          double_bogeys: number
          eagles: number
          evaluator_version: number
          finish_four_to_par: number | null
          finish_six_to_par: number | null
          front_nine_to_par: number | null
          gross_score: number | null
          hcp_at_time: number | null
          hole_detail_present: boolean | null
          holes_in_one: number
          holes_played: number | null
          is_competition: boolean | null
          is_counter: boolean
          longest_birdie_run: number
          longest_par_or_better_run: number
          pars: number
          pcc: number | null
          play_date: string
          score_diff: number | null
          slope_rating: number | null
          stableford_points: number | null
          sub_100: boolean
          sub_70: boolean
          sub_80: boolean
          sub_90: boolean
          tee_marker: string | null
          triple_plus: number
          updated_at: string
          user_id: string
          whs_score_id: string
        }
        ComputedFields: never
        Insert: {
          albatrosses?: number
          awards_evaluated_at?: string | null
          back_nine_to_par?: number | null
          beat_par?: boolean
          birdies?: number
          bogeys?: number
          clean_card?: boolean
          counter_settled?: boolean | null
          course_id?: string | null
          course_name?: string | null
          course_par?: number | null
          course_rating?: number | null
          created_at?: string
          delta_index?: number | null
          double_bogeys?: number
          eagles?: number
          evaluator_version?: number
          finish_four_to_par?: number | null
          finish_six_to_par?: number | null
          front_nine_to_par?: number | null
          gross_score?: number | null
          hcp_at_time?: number | null
          hole_detail_present?: boolean | null
          holes_in_one?: number
          holes_played?: number | null
          is_competition?: boolean | null
          is_counter?: boolean
          longest_birdie_run?: number
          longest_par_or_better_run?: number
          pars?: number
          pcc?: number | null
          play_date: string
          score_diff?: number | null
          slope_rating?: number | null
          stableford_points?: number | null
          sub_100?: boolean
          sub_70?: boolean
          sub_80?: boolean
          sub_90?: boolean
          tee_marker?: string | null
          triple_plus?: number
          updated_at?: string
          user_id: string
          whs_score_id: string
        }
        Update: {
          albatrosses?: number
          awards_evaluated_at?: string | null
          back_nine_to_par?: number | null
          beat_par?: boolean
          birdies?: number
          bogeys?: number
          clean_card?: boolean
          counter_settled?: boolean | null
          course_id?: string | null
          course_name?: string | null
          course_par?: number | null
          course_rating?: number | null
          created_at?: string
          delta_index?: number | null
          double_bogeys?: number
          eagles?: number
          evaluator_version?: number
          finish_four_to_par?: number | null
          finish_six_to_par?: number | null
          front_nine_to_par?: number | null
          gross_score?: number | null
          hcp_at_time?: number | null
          hole_detail_present?: boolean | null
          holes_in_one?: number
          holes_played?: number | null
          is_competition?: boolean | null
          is_counter?: boolean
          longest_birdie_run?: number
          longest_par_or_better_run?: number
          pars?: number
          pcc?: number | null
          play_date?: string
          score_diff?: number | null
          slope_rating?: number | null
          stableford_points?: number | null
          sub_100?: boolean
          sub_70?: boolean
          sub_80?: boolean
          sub_90?: boolean
          tee_marker?: string | null
          triple_plus?: number
          updated_at?: string
          user_id?: string
          whs_score_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_round_stats_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: true
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "gam_round_stats_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: true
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      gam_streaks: {
        Row: {
          best_count: number
          best_ended_at: string | null
          best_started_at: string | null
          current_count: number
          current_started_at: string | null
          freeze_credits: number
          freeze_refill_at: string | null
          is_active: boolean
          last_freeze_used_at: string | null
          last_updated_round_id: string | null
          streak_type: string
          unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best_count?: number
          best_ended_at?: string | null
          best_started_at?: string | null
          current_count?: number
          current_started_at?: string | null
          freeze_credits?: number
          freeze_refill_at?: string | null
          is_active?: boolean
          last_freeze_used_at?: string | null
          last_updated_round_id?: string | null
          streak_type: string
          unit: string
          updated_at?: string
          user_id: string
        }
        Update: {
          best_count?: number
          best_ended_at?: string | null
          best_started_at?: string | null
          current_count?: number
          current_started_at?: string | null
          freeze_credits?: number
          freeze_refill_at?: string | null
          is_active?: boolean
          last_freeze_used_at?: string | null
          last_updated_round_id?: string | null
          streak_type?: string
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gam_streaks_last_updated_round_id_fkey"
            columns: ["last_updated_round_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "gam_streaks_last_updated_round_id_fkey"
            columns: ["last_updated_round_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      gam_user_badges: {
        Row: {
          badge_id: string
          counter_tier: number | null
          counter_value: number | null
          created_at: string
          earned_at: string
          first_seen_at: string | null
          id: string
          is_visible: boolean
          seen_by_user: boolean
          trigger_whs_score_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          counter_tier?: number | null
          counter_value?: number | null
          created_at?: string
          earned_at?: string
          first_seen_at?: string | null
          id?: string
          is_visible?: boolean
          seen_by_user?: boolean
          trigger_whs_score_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          counter_tier?: number | null
          counter_value?: number | null
          created_at?: string
          earned_at?: string
          first_seen_at?: string | null
          id?: string
          is_visible?: boolean
          seen_by_user?: boolean
          trigger_whs_score_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gam_user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "gam_badge_catalogue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_user_badges_trigger_whs_score_id_fkey"
            columns: ["trigger_whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "gam_user_badges_trigger_whs_score_id_fkey"
            columns: ["trigger_whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      gam_user_level_events: {
        Row: {
          created_at: string
          id: string
          kind: string
          label: string
          level: number
          medals: number
          seen_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          label: string
          level: number
          medals: number
          seen_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          label?: string
          level?: number
          medals?: number
          seen_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      gam_user_milestones: {
        Row: {
          count: number
          first_at: string | null
          last_at: string | null
          metric: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          first_at?: string | null
          last_at?: string | null
          metric: string
          updated_at?: string
          user_id: string
        }
        Update: {
          count?: number
          first_at?: string | null
          last_at?: string | null
          metric?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gam_user_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_user_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_user_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_user_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_user_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_user_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      generic_invite_codes: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "generic_invite_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "generic_invite_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "generic_invite_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "generic_invite_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generic_invite_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generic_invite_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      generic_invite_sends: {
        Row: {
          created_at: string
          id: string
          source: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          source?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          source?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "generic_invite_sends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "generic_invite_sends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "generic_invite_sends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "generic_invite_sends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generic_invite_sends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generic_invite_sends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      geo_region_aliases: {
        Row: {
          canonical: string | null
          note: string | null
          raw_region: string
          sub_country: string
        }
        ComputedFields: never
        Insert: {
          canonical?: string | null
          note?: string | null
          raw_region: string
          sub_country: string
        }
        Update: {
          canonical?: string | null
          note?: string | null
          raw_region?: string
          sub_country?: string
        }
        Relationships: []
      }
      geo_regions: {
        Row: {
          is_active: boolean
          region: string
          sort_order: number
          sub_country: string
        }
        ComputedFields: never
        Insert: {
          is_active?: boolean
          region: string
          sort_order?: number
          sub_country: string
        }
        Update: {
          is_active?: boolean
          region?: string
          sort_order?: number
          sub_country?: string
        }
        Relationships: []
      }
      golf_club_aliases: {
        Row: {
          alias_key: string
          canonical_club_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          alias_key: string
          canonical_club_id: string
          created_at?: string
          id?: string
        }
        Update: {
          alias_key?: string
          canonical_club_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "golf_club_aliases_canonical_club_id_fkey"
            columns: ["canonical_club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      golf_clubs: {
        Row: {
          club_key: string
          club_key_v2: string | null
          continent: string | null
          country: string | null
          created_at: string
          geocode_attempted_at: string | null
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          region: string | null
          sub_country: string | null
          town: string | null
        }
        ComputedFields: never
        Insert: {
          club_key: string
          club_key_v2?: string | null
          continent?: string | null
          country?: string | null
          created_at?: string
          geocode_attempted_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          region?: string | null
          sub_country?: string | null
          town?: string | null
        }
        Update: {
          club_key?: string
          club_key_v2?: string | null
          continent?: string | null
          country?: string | null
          created_at?: string
          geocode_attempted_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          region?: string | null
          sub_country?: string | null
          town?: string | null
        }
        Relationships: []
      }
      golf_courses: {
        Row: {
          club_id: string | null
          continent: Database["public"]["Enums"]["continent"]
          country: string
          country_code: string | null
          country_rank: number | null
          course_type: Database["public"]["Enums"]["course_type"] | null
          created_at: string
          description: string | null
          global_rank: number | null
          has_hosted_major: boolean | null
          id: string
          latitude: number | null
          longitude: number | null
          major_championships: string[] | null
          name: string
          region: string | null
          region_key: string | null
          regional_rank: number | null
          sub_country: string | null
          thumbnail_image: string | null
          top100_url: string | null
          updated_at: string
          usa_rank: number | null
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          club_id?: string | null
          continent: Database["public"]["Enums"]["continent"]
          country: string
          country_code?: string | null
          country_rank?: number | null
          course_type?: Database["public"]["Enums"]["course_type"] | null
          created_at?: string
          description?: string | null
          global_rank?: number | null
          has_hosted_major?: boolean | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          major_championships?: string[] | null
          name: string
          region?: string | null
          region_key?: string | null
          regional_rank?: number | null
          sub_country?: string | null
          thumbnail_image?: string | null
          top100_url?: string | null
          updated_at?: string
          usa_rank?: number | null
          website_url?: string | null
        }
        Update: {
          club_id?: string | null
          continent?: Database["public"]["Enums"]["continent"]
          country?: string
          country_code?: string | null
          country_rank?: number | null
          course_type?: Database["public"]["Enums"]["course_type"] | null
          created_at?: string
          description?: string | null
          global_rank?: number | null
          has_hosted_major?: boolean | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          major_championships?: string[] | null
          name?: string
          region?: string | null
          region_key?: string | null
          regional_rank?: number | null
          sub_country?: string | null
          thumbnail_image?: string | null
          top100_url?: string | null
          updated_at?: string
          usa_rank?: number | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "golf_courses_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      golfer_candidate_overrides: {
        Row: {
          acted_by: string
          action: string
          created_at: string
          id: string
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acted_by: string
          action: string
          created_at?: string
          id?: string
          reason?: string | null
          user_id: string
        }
        Update: {
          acted_by?: string
          action?: string
          created_at?: string
          id?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      golfer_eligibility_signals: {
        Row: {
          candidate_state: string
          course_tags_30d: number
          created_at: string
          engagement_score_30d: number
          followers_count: number
          has_external_links: boolean
          last_computed_at: string
          mentions_30d: number
          profile_completeness_score: number
          top100_course_tags_30d: number
          unique_mentioners_30d: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          candidate_state?: string
          course_tags_30d?: number
          created_at?: string
          engagement_score_30d?: number
          followers_count?: number
          has_external_links?: boolean
          last_computed_at?: string
          mentions_30d?: number
          profile_completeness_score?: number
          top100_course_tags_30d?: number
          unique_mentioners_30d?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          candidate_state?: string
          course_tags_30d?: number
          created_at?: string
          engagement_score_30d?: number
          followers_count?: number
          has_external_links?: boolean
          last_computed_at?: string
          mentions_30d?: number
          profile_completeness_score?: number
          top100_course_tags_30d?: number
          unique_mentioners_30d?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      golfer_verification_invites: {
        Row: {
          created_at: string
          id: string
          invited_by: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invited_by: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invited_by?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      golfer_verification_requests: {
        Row: {
          accepted_at: string | null
          admin_note: string | null
          approval_count: number
          created_at: string
          declined_at: string | null
          evidence_url: string | null
          id: string
          invite_reason: string | null
          invited_by: string | null
          kind: string
          note: string | null
          pro_body: string | null
          pro_club: string | null
          pro_how_to_check: string | null
          pro_link: string | null
          pro_membership_number: string | null
          pro_no_profile: boolean
          pro_player_id: string | null
          pro_tour: string | null
          pro_tour_code: string | null
          requested_at: string | null
          required_approvals: number
          review_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          second_approval_bypass_note: string | null
          second_approval_bypassed: boolean
          second_approval_bypassed_at: string | null
          second_approval_bypassed_by: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          admin_note?: string | null
          approval_count?: number
          created_at?: string
          declined_at?: string | null
          evidence_url?: string | null
          id?: string
          invite_reason?: string | null
          invited_by?: string | null
          kind?: string
          note?: string | null
          pro_body?: string | null
          pro_club?: string | null
          pro_how_to_check?: string | null
          pro_link?: string | null
          pro_membership_number?: string | null
          pro_no_profile?: boolean
          pro_player_id?: string | null
          pro_tour?: string | null
          pro_tour_code?: string | null
          requested_at?: string | null
          required_approvals?: number
          review_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          second_approval_bypass_note?: string | null
          second_approval_bypassed?: boolean
          second_approval_bypassed_at?: string | null
          second_approval_bypassed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          admin_note?: string | null
          approval_count?: number
          created_at?: string
          declined_at?: string | null
          evidence_url?: string | null
          id?: string
          invite_reason?: string | null
          invited_by?: string | null
          kind?: string
          note?: string | null
          pro_body?: string | null
          pro_club?: string | null
          pro_how_to_check?: string | null
          pro_link?: string | null
          pro_membership_number?: string | null
          pro_no_profile?: boolean
          pro_player_id?: string | null
          pro_tour?: string | null
          pro_tour_code?: string | null
          requested_at?: string | null
          required_approvals?: number
          review_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          second_approval_bypass_note?: string | null
          second_approval_bypassed?: boolean
          second_approval_bypassed_at?: string | null
          second_approval_bypassed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "golfer_verification_requests_pro_player_id_fkey"
            columns: ["pro_player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      golfer_verification_reviews: {
        Row: {
          created_at: string
          decision: string
          id: string
          note: string | null
          request_id: string
          reviewer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision: string
          id?: string
          note?: string | null
          request_id: string
          reviewer_id: string
        }
        Update: {
          created_at?: string
          decision?: string
          id?: string
          note?: string | null
          request_id?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "golfer_verification_reviews_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "golfer_verification_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      handicap_authority_waitlist: {
        Row: {
          body_name: string
          country_id: string
          created_at: string
          id: string
          notified_live: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body_name: string
          country_id: string
          created_at?: string
          id?: string
          notified_live?: boolean
          user_id: string
        }
        Update: {
          body_name?: string
          country_id?: string
          created_at?: string
          id?: string
          notified_live?: boolean
          user_id?: string
        }
        Relationships: []
      }
      help_articles: {
        Row: {
          answer: string
          category: string
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      hidden_comments: {
        Row: {
          comment_id: string
          created_at: string
          details: string | null
          id: string
          reason: string
          target_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          target_id: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          target_id?: string
          user_id?: string
        }
        Relationships: []
      }
      invite_requests: {
        Row: {
          club: string | null
          created_at: string | null
          email: string
          id: string
          ip_hash: string | null
          name: string | null
          source: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          club?: string | null
          created_at?: string | null
          email: string
          id?: string
          ip_hash?: string | null
          name?: string | null
          source?: string | null
          user_agent?: string | null
        }
        Update: {
          club?: string | null
          created_at?: string | null
          email?: string
          id?: string
          ip_hash?: string | null
          name?: string | null
          source?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      leaderboard_highlights: {
        Row: {
          created_at: string
          details: Json | null
          expires_at: string
          id: string
          type: string
          user_id: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          expires_at?: string
          id?: string
          type: string
          user_id: string
          value?: number | null
        }
        Update: {
          created_at?: string
          details?: Json | null
          expires_at?: string
          id?: string
          type?: string
          user_id?: string
          value?: number | null
        }
        Relationships: []
      }
      leaderboard_milestones: {
        Row: {
          created_at: string
          dedupe_key: string
          id: string
          milestone_type: Database["public"]["Enums"]["milestone_type"]
          percentile: number | null
          rank_delta: number | null
          rank_scope: Database["public"]["Enums"]["leaderboard_scope"]
          rank_value: number
          rivals_overtaken: number | null
          season_id: string | null
          season_key: string | null
          time_range: Database["public"]["Enums"]["leaderboard_time_range"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key: string
          id?: string
          milestone_type: Database["public"]["Enums"]["milestone_type"]
          percentile?: number | null
          rank_delta?: number | null
          rank_scope: Database["public"]["Enums"]["leaderboard_scope"]
          rank_value: number
          rivals_overtaken?: number | null
          season_id?: string | null
          season_key?: string | null
          time_range: Database["public"]["Enums"]["leaderboard_time_range"]
          user_id: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          id?: string
          milestone_type?: Database["public"]["Enums"]["milestone_type"]
          percentile?: number | null
          rank_delta?: number | null
          rank_scope?: Database["public"]["Enums"]["leaderboard_scope"]
          rank_value?: number
          rivals_overtaken?: number | null
          season_id?: string | null
          season_key?: string | null
          time_range?: Database["public"]["Enums"]["leaderboard_time_range"]
          user_id?: string
        }
        Relationships: []
      }
      leaderboard_rank_snapshots: {
        Row: {
          created_at: string | null
          global_rank: number | null
          id: string
          snapshot_date: string
          total_top100_played: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          global_rank?: number | null
          id?: string
          snapshot_date: string
          total_top100_played?: number | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          global_rank?: number | null
          id?: string
          snapshot_date?: string
          total_top100_played?: number | null
          user_id?: string
        }
        Relationships: []
      }
      leaderboard_snapshots: {
        Row: {
          captured_at: string
          created_at: string
          entity_id: string
          id: number
          metric_value: number | null
          rank: number
          scope: string
          season_id: string | null
          surface: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          created_at?: string
          entity_id: string
          id?: number
          metric_value?: number | null
          rank: number
          scope: string
          season_id?: string | null
          surface: string
        }
        Update: {
          captured_at?: string
          created_at?: string
          entity_id?: string
          id?: number
          metric_value?: number | null
          rank?: number
          scope?: string
          season_id?: string | null
          surface?: string
        }
        Relationships: []
      }
      legacy_alumni: {
        Row: {
          context_label: string
          created_at: string
          player_id: string
        }
        ComputedFields: never
        Insert: {
          context_label: string
          created_at?: string
          player_id: string
        }
        Update: {
          context_label?: string
          created_at?: string
          player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "legacy_alumni_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: true
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_documents: {
        Row: {
          body: string
          effective_date: string | null
          id: string
          is_published: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          effective_date?: string | null
          id?: string
          is_published?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          effective_date?: string | null
          id?: string
          is_published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      logos: {
        Row: {
          category: string
          created_at: string
          file_name: string
          file_size: number | null
          file_url: string
          id: string
          mime_type: string | null
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          file_name: string
          file_size?: number | null
          file_url: string
          id?: string
          mime_type?: string | null
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_url?: string
          id?: string
          mime_type?: string | null
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      major_tournaments: {
        Row: {
          enabled: boolean
          label: string
          parent_id: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          label: string
          parent_id: string
        }
        Update: {
          enabled?: boolean
          label?: string
          parent_id?: string
        }
        Relationships: []
      }
      mentions: {
        Row: {
          created_at: string
          id: string
          mentioned_id: string
          mentioned_type: string
          mentioner_id: string
          source_id: string
          source_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mentioned_id: string
          mentioned_type: string
          mentioner_id: string
          source_id: string
          source_type: string
        }
        Update: {
          created_at?: string
          id?: string
          mentioned_id?: string
          mentioned_type?: string
          mentioner_id?: string
          source_id?: string
          source_type?: string
        }
        Relationships: []
      }
      message_hidden: {
        Row: {
          actor_id: string
          actor_type: string
          hidden_at: string
          message_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type: string
          hidden_at?: string
          message_id: string
        }
        Update: {
          actor_id?: string
          actor_type?: string
          hidden_at?: string
          message_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_hidden_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          actor_id: string
          actor_type: string
          created_at: string
          emoji: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type: string
          created_at?: string
          emoji: string
          message_id: string
          user_id?: string
        }
        Update: {
          actor_id?: string
          actor_type?: string
          created_at?: string
          emoji?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: Json | null
          body: string | null
          client_id: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: string
          metadata: Json | null
          reply_to_id: string | null
          sender_actor_id: string
          sender_actor_type: string
          sender_user_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          body?: string | null
          client_id?: string | null
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          metadata?: Json | null
          reply_to_id?: string | null
          sender_actor_id: string
          sender_actor_type: string
          sender_user_id?: string
          type?: string
        }
        Update: {
          attachments?: Json | null
          body?: string | null
          client_id?: string | null
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          metadata?: Json | null
          reply_to_id?: string | null
          sender_actor_id?: string
          sender_actor_type?: string
          sender_user_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_banned_terms: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          severity: string
          term: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          severity?: string
          term: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          severity?: string
          term?: string
        }
        Relationships: []
      }
      msg_hidden_business_threads: {
        Row: {
          business_id: string
          conversation_id: string
          hidden_at: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          conversation_id: string
          hidden_at?: string
          reason?: string | null
        }
        Update: {
          business_id?: string
          conversation_id?: string
          hidden_at?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "msg_hidden_business_threads_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "msg_hidden_business_threads_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      news_articles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          link: string
          pub_date: string | null
          source: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          link: string
          pub_date?: string | null
          source: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          link?: string
          pub_date?: string | null
          source?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string | null
          id: string
          muted_business_ids: string[] | null
          muted_types: string[] | null
          muted_user_ids: string[] | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          muted_business_ids?: string[] | null
          muted_types?: string[] | null
          muted_user_ids?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          muted_business_ids?: string[] | null
          muted_types?: string[] | null
          muted_user_ids?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      notification_queue: {
        Row: {
          body: string
          created_at: string | null
          data: Json | null
          error: string | null
          id: string
          processed_at: string | null
          recipient_id: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string | null
          data?: Json | null
          error?: string | null
          id?: string
          processed_at?: string | null
          recipient_id?: string | null
          title: string
          type: string
        }
        Update: {
          body?: string
          created_at?: string | null
          data?: Json | null
          error?: string | null
          id?: string
          processed_at?: string | null
          recipient_id?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          actor_id: string | null
          actor_type: string | null
          created_at: string
          data: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          is_deleted: boolean
          is_read: boolean
          message: string | null
          read: boolean
          recipient_actor_id: string
          recipient_actor_type: string
          send_after: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_type?: string | null
          created_at?: string
          data?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_deleted?: boolean
          is_read?: boolean
          message?: string | null
          read?: boolean
          recipient_actor_id: string
          recipient_actor_type?: string
          send_after?: string | null
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          actor_id?: string | null
          actor_type?: string | null
          created_at?: string
          data?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_deleted?: boolean
          is_read?: boolean
          message?: string | null
          read?: boolean
          recipient_actor_id?: string
          recipient_actor_type?: string
          send_after?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_actor_fk"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "notifications_actor_fk"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notifications_actor_fk"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notifications_actor_fk"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_actor_fk"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_actor_fk"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notifications_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "notifications_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notifications_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notifications_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      onboarding_nudges: {
        Row: {
          channel: string
          gap: string
          id: string
          resolved_at: string | null
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          gap: string
          id?: string
          resolved_at?: string | null
          sent_at?: string
          user_id: string
        }
        Update: {
          channel?: string
          gap?: string
          id?: string
          resolved_at?: string | null
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      owgr_event_course_map: {
        Row: {
          candidate_count: number
          country: string
          created_at: string
          event_key: string
          golf_course_id: string | null
          id: string
          matched_at: string | null
          matched_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          candidate_count?: number
          country?: string
          created_at?: string
          event_key: string
          golf_course_id?: string | null
          id?: string
          matched_at?: string | null
          matched_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          candidate_count?: number
          country?: string
          created_at?: string
          event_key?: string
          golf_course_id?: string | null
          id?: string
          matched_at?: string | null
          matched_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "owgr_event_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "owgr_event_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owgr_event_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "owgr_event_course_map_matched_by_fkey"
            columns: ["matched_by"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "owgr_event_course_map_matched_by_fkey"
            columns: ["matched_by"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owgr_event_course_map_matched_by_fkey"
            columns: ["matched_by"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owgr_event_course_map_matched_by_fkey"
            columns: ["matched_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owgr_event_course_map_matched_by_fkey"
            columns: ["matched_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owgr_event_course_map_matched_by_fkey"
            columns: ["matched_by"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      page_path_map: {
        Row: {
          first_seen_at: string
          mapped_at: string
          raw_path: string
          route_pattern: string
        }
        ComputedFields: never
        Insert: {
          first_seen_at?: string
          mapped_at?: string
          raw_path: string
          route_pattern: string
        }
        Update: {
          first_seen_at?: string
          mapped_at?: string
          raw_path?: string
          route_pattern?: string
        }
        Relationships: []
      }
      page_route_manifest: {
        Row: {
          area: string
          is_active: boolean
          is_dev: boolean
          is_shim: boolean
          label: string
          note: string | null
          route_pattern: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          area: string
          is_active?: boolean
          is_dev?: boolean
          is_shim?: boolean
          label: string
          note?: string | null
          route_pattern: string
          sort_order?: number
        }
        Update: {
          area?: string
          is_active?: boolean
          is_dev?: boolean
          is_shim?: boolean
          label?: string
          note?: string | null
          route_pattern?: string
          sort_order?: number
        }
        Relationships: []
      }
      pending_reviews: {
        Row: {
          clubhouse_score: number | null
          condition_score: number | null
          course_id: string
          created_at: string
          design_score: number | null
          error_message: string | null
          facilities_score: number | null
          id: string
          media_expected: number
          rating: number
          review: string | null
          share_to_feed: boolean
          status: string
          tee_label: string | null
          updated_at: string
          user_id: string
          verdict: string | null
        }
        ComputedFields: never
        Insert: {
          clubhouse_score?: number | null
          condition_score?: number | null
          course_id: string
          created_at?: string
          design_score?: number | null
          error_message?: string | null
          facilities_score?: number | null
          id?: string
          media_expected?: number
          rating: number
          review?: string | null
          share_to_feed?: boolean
          status?: string
          tee_label?: string | null
          updated_at?: string
          user_id: string
          verdict?: string | null
        }
        Update: {
          clubhouse_score?: number | null
          condition_score?: number | null
          course_id?: string
          created_at?: string
          design_score?: number | null
          error_message?: string | null
          facilities_score?: number | null
          id?: string
          media_expected?: number
          rating?: number
          review?: string | null
          share_to_feed?: boolean
          status?: string
          tee_label?: string | null
          updated_at?: string
          user_id?: string
          verdict?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pending_reviews_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "pending_reviews_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_reviews_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      pickem_picks: {
        Row: {
          created_at: string
          pick: boolean
          question_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pick: boolean
          question_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          pick?: boolean
          question_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pickem_picks_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "pickem_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      pickem_questions: {
        Row: {
          created_at: string
          id: string
          outcome: boolean | null
          question_key: string
          question_text: string
          settled: boolean
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          outcome?: boolean | null
          question_key: string
          question_text: string
          settled?: boolean
          week_start: string
        }
        Update: {
          created_at?: string
          id?: string
          outcome?: boolean | null
          question_key?: string
          question_text?: string
          settled?: boolean
          week_start?: string
        }
        Relationships: []
      }
      ping_matches: {
        Row: {
          created_at: string
          dm_thread_id: string | null
          id: string
          participant_ids: string[]
          ping_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dm_thread_id?: string | null
          id?: string
          participant_ids: string[]
          ping_id: string
        }
        Update: {
          created_at?: string
          dm_thread_id?: string | null
          id?: string
          participant_ids?: string[]
          ping_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ping_matches_ping_id_fkey"
            columns: ["ping_id"]
            isOneToOne: false
            referencedRelation: "pings"
            referencedColumns: ["id"]
          },
        ]
      }
      ping_responses: {
        Row: {
          created_at: string
          id: string
          message: string | null
          ping_id: string
          responder_id: string
          state: Database["public"]["Enums"]["ping_response_state"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          ping_id: string
          responder_id: string
          state?: Database["public"]["Enums"]["ping_response_state"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          ping_id?: string
          responder_id?: string
          state?: Database["public"]["Enums"]["ping_response_state"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ping_responses_ping_id_fkey"
            columns: ["ping_id"]
            isOneToOne: false
            referencedRelation: "pings"
            referencedColumns: ["id"]
          },
        ]
      }
      pings: {
        Row: {
          club_id: string | null
          created_at: string
          creator_id: string
          expires_at: string
          format: Database["public"]["Enums"]["ping_format"]
          id: string
          is_anonymous: boolean
          lat: number | null
          lng: number | null
          note: string | null
          players_needed: number
          status: Database["public"]["Enums"]["ping_status"]
          updated_at: string
          visibility: Database["public"]["Enums"]["ping_visibility"]
        }
        ComputedFields: never
        Insert: {
          club_id?: string | null
          created_at?: string
          creator_id: string
          expires_at: string
          format: Database["public"]["Enums"]["ping_format"]
          id?: string
          is_anonymous?: boolean
          lat?: number | null
          lng?: number | null
          note?: string | null
          players_needed?: number
          status?: Database["public"]["Enums"]["ping_status"]
          updated_at?: string
          visibility: Database["public"]["Enums"]["ping_visibility"]
        }
        Update: {
          club_id?: string | null
          created_at?: string
          creator_id?: string
          expires_at?: string
          format?: Database["public"]["Enums"]["ping_format"]
          id?: string
          is_anonymous?: boolean
          lat?: number | null
          lng?: number | null
          note?: string | null
          players_needed?: number
          status?: Database["public"]["Enums"]["ping_status"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["ping_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "pings_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "pings_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pings_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      player_course_history: {
        Row: {
          driving_accuracy: number | null
          finish_position: number | null
          greens_in_regulation: number | null
          id: string
          made_cut: boolean | null
          played_at: string | null
          player_id: string
          rounds_played: number | null
          score_to_par: number | null
          sg_total: number | null
          tournament_id: string | null
          venue_name: string
        }
        ComputedFields: never
        Insert: {
          driving_accuracy?: number | null
          finish_position?: number | null
          greens_in_regulation?: number | null
          id?: string
          made_cut?: boolean | null
          played_at?: string | null
          player_id: string
          rounds_played?: number | null
          score_to_par?: number | null
          sg_total?: number | null
          tournament_id?: string | null
          venue_name: string
        }
        Update: {
          driving_accuracy?: number | null
          finish_position?: number | null
          greens_in_regulation?: number | null
          id?: string
          made_cut?: boolean | null
          played_at?: string | null
          player_id?: string
          rounds_played?: number | null
          score_to_par?: number | null
          sg_total?: number | null
          tournament_id?: string | null
          venue_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_course_history_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_course_history_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "player_course_history_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      player_media: {
        Row: {
          confidence: number | null
          created_at: string
          headshot_url: string
          id: string
          player_id: string
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          headshot_url: string
          id?: string
          player_id: string
          source?: string
          updated_at?: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          headshot_url?: string
          id?: string
          player_id?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_media_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: true
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_ratings: {
        Row: {
          breakdown: NonNullable<Json>
          computed_at: string | null
          created_at: string | null
          events_minimum_met: boolean | null
          id: string
          player_id: string
          previous_rating: number | null
          rating: number
          rating_delta: number | null
          scouting_report: string | null
          season_id: string
          tier: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          breakdown?: NonNullable<Json>
          computed_at?: string | null
          created_at?: string | null
          events_minimum_met?: boolean | null
          id?: string
          player_id: string
          previous_rating?: number | null
          rating: number
          rating_delta?: number | null
          scouting_report?: string | null
          season_id: string
          tier: string
          updated_at?: string | null
        }
        Update: {
          breakdown?: NonNullable<Json>
          computed_at?: string | null
          created_at?: string | null
          events_minimum_met?: boolean | null
          id?: string
          player_id?: string
          previous_rating?: number | null
          rating?: number
          rating_delta?: number | null
          scouting_report?: string | null
          season_id?: string
          tier?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "player_ratings_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: true
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      post_courses: {
        Row: {
          course_id: string
          created_at: string | null
          display_order: number
          id: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string | null
          display_order?: number
          id?: string
          post_id: string
        }
        Update: {
          course_id?: string
          created_at?: string | null
          display_order?: number
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "post_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "post_courses_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_courses_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_courses_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_dismissals: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_dismissals_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_dismissals_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_dismissals_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_draft_media: {
        Row: {
          aspect_ratio: number | null
          created_at: string | null
          display_order: number | null
          draft_id: string
          duration_seconds: number | null
          file_name: string | null
          file_size: number | null
          filter_id: string | null
          height: number | null
          id: string
          media_type: string
          media_url: string
          poster_url: string | null
          stream_id: string | null
          studio_edits: Json | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: number | null
          created_at?: string | null
          display_order?: number | null
          draft_id: string
          duration_seconds?: number | null
          file_name?: string | null
          file_size?: number | null
          filter_id?: string | null
          height?: number | null
          id?: string
          media_type: string
          media_url: string
          poster_url?: string | null
          stream_id?: string | null
          studio_edits?: Json | null
          width?: number | null
        }
        Update: {
          aspect_ratio?: number | null
          created_at?: string | null
          display_order?: number | null
          draft_id?: string
          duration_seconds?: number | null
          file_name?: string | null
          file_size?: number | null
          filter_id?: string | null
          height?: number | null
          id?: string
          media_type?: string
          media_url?: string
          poster_url?: string | null
          stream_id?: string | null
          studio_edits?: Json | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "post_draft_media_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "post_drafts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_drafts: {
        Row: {
          actor_id: string
          actor_type: string | null
          attached_score_id: string | null
          audio_mode: string | null
          badges: string[] | null
          categories: string[] | null
          content: string | null
          course_country: string | null
          course_data: Json | null
          course_id: string | null
          course_name: string | null
          created_at: string | null
          hole_no: number | null
          id: string
          shot_tags: string[]
          studio_music: Json | null
          updated_at: string | null
          user_id: string
          video_data: Json | null
          visibility: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type?: string | null
          attached_score_id?: string | null
          audio_mode?: string | null
          badges?: string[] | null
          categories?: string[] | null
          content?: string | null
          course_country?: string | null
          course_data?: Json | null
          course_id?: string | null
          course_name?: string | null
          created_at?: string | null
          hole_no?: number | null
          id?: string
          shot_tags?: string[]
          studio_music?: Json | null
          updated_at?: string | null
          user_id: string
          video_data?: Json | null
          visibility?: string | null
        }
        Update: {
          actor_id?: string
          actor_type?: string | null
          attached_score_id?: string | null
          audio_mode?: string | null
          badges?: string[] | null
          categories?: string[] | null
          content?: string | null
          course_country?: string | null
          course_data?: Json | null
          course_id?: string | null
          course_name?: string | null
          created_at?: string | null
          hole_no?: number | null
          id?: string
          shot_tags?: string[]
          studio_music?: Json | null
          updated_at?: string | null
          user_id?: string
          video_data?: Json | null
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_drafts_attached_score_id_fkey"
            columns: ["attached_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "post_drafts_attached_score_id_fkey"
            columns: ["attached_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_drafts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "post_drafts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_drafts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      post_impressions: {
        Row: {
          first_seen_at: string
          impression_count: number
          last_seen_at: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          first_seen_at?: string
          impression_count?: number
          last_seen_at?: string
          post_id: string
          user_id: string
        }
        Update: {
          first_seen_at?: string
          impression_count?: number
          last_seen_at?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_impressions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_impressions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_impressions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_likes: {
        Row: {
          actor_id: string
          actor_type: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type?: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          actor_id?: string
          actor_type?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_media: {
        Row: {
          aspect_ratio: number | null
          created_at: string
          derived_format: string | null
          display_order: number
          duration_ms: number | null
          duration_seconds: number | null
          exif: Json | null
          filter_id: string | null
          height: number | null
          hls_url: string | null
          hole_no: number | null
          id: string
          image_orientation: string | null
          media_height: number | null
          media_type: string
          media_url: string
          media_width: number | null
          orientation: string | null
          original_media_url: string | null
          post_id: string
          poster_checked_at: string | null
          poster_timestamp: number | null
          poster_url: string | null
          processed_at: string | null
          processing_error: string | null
          processing_status: string | null
          source_review_media_id: string | null
          stream_id: string | null
          studio_edits: Json | null
          trim_end: number | null
          trim_start: number | null
          upload_status: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: number | null
          created_at?: string
          derived_format?: never
          display_order?: number
          duration_ms?: number | null
          duration_seconds?: number | null
          exif?: Json | null
          filter_id?: string | null
          height?: number | null
          hls_url?: string | null
          hole_no?: number | null
          id?: string
          image_orientation?: string | null
          media_height?: number | null
          media_type: string
          media_url: string
          media_width?: number | null
          orientation?: string | null
          original_media_url?: string | null
          post_id: string
          poster_checked_at?: string | null
          poster_timestamp?: number | null
          poster_url?: string | null
          processed_at?: string | null
          processing_error?: string | null
          processing_status?: string | null
          source_review_media_id?: string | null
          stream_id?: string | null
          studio_edits?: Json | null
          trim_end?: number | null
          trim_start?: number | null
          upload_status?: string
          width?: number | null
        }
        Update: {
          aspect_ratio?: number | null
          created_at?: string
          derived_format?: never
          display_order?: number
          duration_ms?: number | null
          duration_seconds?: number | null
          exif?: Json | null
          filter_id?: string | null
          height?: number | null
          hls_url?: string | null
          hole_no?: number | null
          id?: string
          image_orientation?: string | null
          media_height?: number | null
          media_type?: string
          media_url?: string
          media_width?: number | null
          orientation?: string | null
          original_media_url?: string | null
          post_id?: string
          poster_checked_at?: string | null
          poster_timestamp?: number | null
          poster_url?: string | null
          processed_at?: string | null
          processing_error?: string | null
          processing_status?: string | null
          source_review_media_id?: string | null
          stream_id?: string | null
          studio_edits?: Json | null
          trim_end?: number | null
          trim_start?: number | null
          upload_status?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "post_media_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_media_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_media_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_media_source_review_media_id_fkey"
            columns: ["source_review_media_id"]
            isOneToOne: false
            referencedRelation: "course_review_media"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reports: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          reason: string | null
          reporter_id: string
          resolution_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          reason?: string | null
          reporter_id: string
          resolution_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          reason?: string | null
          reporter_id?: string
          resolution_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_shares: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_shares_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_shares_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_shares_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_video_chapters: {
        Row: {
          created_at: string
          hole_no: number
          id: string
          post_id: string
          start_seconds: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hole_no: number
          id?: string
          post_id: string
          start_seconds: number
        }
        Update: {
          created_at?: string
          hole_no?: number
          id?: string
          post_id?: string
          start_seconds?: number
        }
        Relationships: [
          {
            foreignKeyName: "post_video_chapters_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_video_chapters_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_video_chapters_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_video_credits: {
        Row: {
          created_at: string
          id: string
          notified_at: string | null
          position: number
          post_id: string
          profile_id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notified_at?: string | null
          position?: number
          post_id: string
          profile_id: string
          role: string
        }
        Update: {
          created_at?: string
          id?: string
          notified_at?: string | null
          position?: number
          post_id?: string
          profile_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_video_credits_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_video_credits_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_video_credits_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_video_credits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "post_video_credits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "post_video_credits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "post_video_credits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_video_credits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_video_credits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      post_video_details: {
        Row: {
          created_at: string
          gear: NonNullable<Json>
          links: NonNullable<Json>
          post_id: string
          score_follows: boolean
          title: string | null
          title_on_cover: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gear?: NonNullable<Json>
          links?: NonNullable<Json>
          post_id: string
          score_follows?: boolean
          title?: string | null
          title_on_cover?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          gear?: NonNullable<Json>
          links?: NonNullable<Json>
          post_id?: string
          score_follows?: boolean
          title?: string | null
          title_on_cover?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_video_details_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_video_details_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_video_details_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_video_thanks: {
        Row: {
          business_id: string
          created_at: string
          position: number
          post_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          position?: number
          post_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          position?: number
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_video_thanks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_video_thanks_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_video_thanks_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_video_thanks_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_views: {
        Row: {
          created_at: string
          id: string
          post_id: string
          viewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          viewer_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          viewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_views_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_views_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_views_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      post_with: {
        Row: {
          created_at: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_with_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_with_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "post_with_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      poster_auth_probe: {
        Row: {
          request_id: number | null
          secret_name: string
          sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          request_id?: number | null
          secret_name: string
          sent_at?: string | null
        }
        Update: {
          request_id?: number | null
          secret_name?: string
          sent_at?: string | null
        }
        Relationships: []
      }
      posts: {
        Row: {
          achievement_badge_id: string | null
          achievement_id: string | null
          actor_id: string
          actor_type: string
          add_to_hole_guide: boolean
          attached_score_id: string | null
          audio_mode: string | null
          auto_hidden: boolean
          badges: string[]
          categories: string[]
          comment_count: number
          content: string | null
          course_id: string | null
          created_at: string
          hole_no: number | null
          id: string
          is_pinned: boolean | null
          like_count: number
          moderation_hidden: boolean
          moderation_hidden_at: string | null
          moderation_hidden_by: string | null
          moderation_hidden_reason: string | null
          pinned_at: string | null
          pinned_by: string | null
          pinned_until: string | null
          post_categories: string[] | null
          post_type: string | null
          pre_moderation_status: string | null
          round_notability: number | null
          scheduled_at: string | null
          shot_tags: string[]
          source_review_id: string | null
          status: string
          studio_music: Json | null
          tagged_course_ids: string[]
          updated_at: string
          user_id: string
          visibility: Database["public"]["Enums"]["post_visibility"]
          whs_score_id: string | null
        }
        ComputedFields: never
        Insert: {
          achievement_badge_id?: string | null
          achievement_id?: string | null
          actor_id: string
          actor_type?: string
          add_to_hole_guide?: boolean
          attached_score_id?: string | null
          audio_mode?: string | null
          auto_hidden?: boolean
          badges?: string[]
          categories?: string[]
          comment_count?: number
          content?: string | null
          course_id?: string | null
          created_at?: string
          hole_no?: number | null
          id?: string
          is_pinned?: boolean | null
          like_count?: number
          moderation_hidden?: boolean
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          moderation_hidden_reason?: string | null
          pinned_at?: string | null
          pinned_by?: string | null
          pinned_until?: string | null
          post_categories?: string[] | null
          post_type?: string | null
          pre_moderation_status?: string | null
          round_notability?: number | null
          scheduled_at?: string | null
          shot_tags?: string[]
          source_review_id?: string | null
          status?: string
          studio_music?: Json | null
          tagged_course_ids?: string[]
          updated_at?: string
          user_id: string
          visibility?: Database["public"]["Enums"]["post_visibility"]
          whs_score_id?: string | null
        }
        Update: {
          achievement_badge_id?: string | null
          achievement_id?: string | null
          actor_id?: string
          actor_type?: string
          add_to_hole_guide?: boolean
          attached_score_id?: string | null
          audio_mode?: string | null
          auto_hidden?: boolean
          badges?: string[]
          categories?: string[]
          comment_count?: number
          content?: string | null
          course_id?: string | null
          created_at?: string
          hole_no?: number | null
          id?: string
          is_pinned?: boolean | null
          like_count?: number
          moderation_hidden?: boolean
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          moderation_hidden_reason?: string | null
          pinned_at?: string | null
          pinned_by?: string | null
          pinned_until?: string | null
          post_categories?: string[] | null
          post_type?: string | null
          pre_moderation_status?: string | null
          round_notability?: number | null
          scheduled_at?: string | null
          shot_tags?: string[]
          source_review_id?: string | null
          status?: string
          studio_music?: Json | null
          tagged_course_ids?: string[]
          updated_at?: string
          user_id?: string
          visibility?: Database["public"]["Enums"]["post_visibility"]
          whs_score_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "user_achievements_view"
            referencedColumns: ["achievement_id"]
          },
          {
            foreignKeyName: "posts_attached_score_id_fkey"
            columns: ["attached_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "posts_attached_score_id_fkey"
            columns: ["attached_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "posts_source_review_id_fkey"
            columns: ["source_review_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "posts_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "posts_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_audit_log: {
        Row: {
          actual_top_5: string[] | null
          actual_winner_id: string | null
          dark_horse_hits: number | null
          id: string
          predicted_at: string | null
          predicted_dark_horses: string[] | null
          predicted_top_5: string[] | null
          predicted_winner_id: string | null
          prediction_id: string | null
          resolved_at: string | null
          top_5_hits: number | null
          tournament_id: string
          winner_correct: boolean | null
        }
        ComputedFields: never
        Insert: {
          actual_top_5?: string[] | null
          actual_winner_id?: string | null
          dark_horse_hits?: number | null
          id?: string
          predicted_at?: string | null
          predicted_dark_horses?: string[] | null
          predicted_top_5?: string[] | null
          predicted_winner_id?: string | null
          prediction_id?: string | null
          resolved_at?: string | null
          top_5_hits?: number | null
          tournament_id: string
          winner_correct?: boolean | null
        }
        Update: {
          actual_top_5?: string[] | null
          actual_winner_id?: string | null
          dark_horse_hits?: number | null
          id?: string
          predicted_at?: string | null
          predicted_dark_horses?: string[] | null
          predicted_top_5?: string[] | null
          predicted_winner_id?: string | null
          prediction_id?: string | null
          resolved_at?: string | null
          top_5_hits?: number | null
          tournament_id?: string
          winner_correct?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "prediction_audit_log_actual_winner_id_fkey"
            columns: ["actual_winner_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prediction_audit_log_predicted_winner_id_fkey"
            columns: ["predicted_winner_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prediction_audit_log_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "ai_predictions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prediction_audit_log_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "prediction_audit_log_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      pro_ai_analyses: {
        Row: {
          analysis_results: NonNullable<Json>
          created_at: string
          id: string
          session_id: string | null
          swing_context: string | null
          thread_id: string | null
          updated_at: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_results?: NonNullable<Json>
          created_at?: string
          id?: string
          session_id?: string | null
          swing_context?: string | null
          thread_id?: string | null
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          analysis_results?: NonNullable<Json>
          created_at?: string
          id?: string
          session_id?: string | null
          swing_context?: string | null
          thread_id?: string | null
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      pro_bag_items: {
        Row: {
          brand: string
          business_id: string | null
          created_at: string
          detail: string | null
          id: string
          model: string | null
          slot: string
          sort: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand: string
          business_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          model?: string | null
          slot: string
          sort?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          brand?: string
          business_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          model?: string | null
          slot?: string
          sort?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pro_bag_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_bag_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_bag_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_bag_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_bag_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_bag_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_bag_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pro_benchmarks: {
        Row: {
          active: boolean
          birdies_per_round: number
          eagles_per_round: number
          full_name: string
          id: string
          initials: string
          scoring_avg: number
          slug: string
          tour_code: string
          tour_cr_baseline: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          birdies_per_round: number
          eagles_per_round: number
          full_name: string
          id?: string
          initials: string
          scoring_avg: number
          slug: string
          tour_code?: string
          tour_cr_baseline?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          birdies_per_round?: number
          eagles_per_round?: number
          full_name?: string
          id?: string
          initials?: string
          scoring_avg?: number
          slug?: string
          tour_code?: string
          tour_cr_baseline?: number
          updated_at?: string
        }
        Relationships: []
      }
      pro_career_moments: {
        Row: {
          created_at: string
          id: string
          is_win: boolean
          text: string
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_win?: boolean
          text: string
          user_id: string
          year: number
        }
        Update: {
          created_at?: string
          id?: string
          is_win?: boolean
          text?: string
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "pro_career_moments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_career_moments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_career_moments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_career_moments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_career_moments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_career_moments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pro_event_rounds: {
        Row: {
          event_id: string
          holes_played: number
          posted_at: string
          round_no: number
          source: string
          strokes: number | null
          to_par: number | null
        }
        ComputedFields: never
        Insert: {
          event_id: string
          holes_played?: number
          posted_at?: string
          round_no: number
          source?: string
          strokes?: number | null
          to_par?: number | null
        }
        Update: {
          event_id?: string
          holes_played?: number
          posted_at?: string
          round_no?: number
          source?: string
          strokes?: number | null
          to_par?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pro_event_rounds_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "pro_events"
            referencedColumns: ["id"]
          },
        ]
      }
      pro_events: {
        Row: {
          country: string | null
          course_par: number | null
          course_par_set_by: string | null
          created_at: string
          end_date: string | null
          event_name: string
          finish: string | null
          id: string
          owgr_event_id: string | null
          owgr_points: number | null
          owgr_rank_after: number | null
          owgr_rank_before: number | null
          owgr_week: number | null
          owgr_year: number | null
          scheduled_rounds: number | null
          source: string
          start_date: string | null
          tee_hole: number | null
          tee_time: string | null
          to_par: number | null
          total_strokes: number | null
          tour_name: string | null
          updated_at: string
          user_id: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          course_par?: number | null
          course_par_set_by?: string | null
          created_at?: string
          end_date?: string | null
          event_name: string
          finish?: string | null
          id?: string
          owgr_event_id?: string | null
          owgr_points?: number | null
          owgr_rank_after?: number | null
          owgr_rank_before?: number | null
          owgr_week?: number | null
          owgr_year?: number | null
          scheduled_rounds?: number | null
          source?: string
          start_date?: string | null
          tee_hole?: number | null
          tee_time?: string | null
          to_par?: number | null
          total_strokes?: number | null
          tour_name?: string | null
          updated_at?: string
          user_id: string
          venue?: string | null
        }
        Update: {
          country?: string | null
          course_par?: number | null
          course_par_set_by?: string | null
          created_at?: string
          end_date?: string | null
          event_name?: string
          finish?: string | null
          id?: string
          owgr_event_id?: string | null
          owgr_points?: number | null
          owgr_rank_after?: number | null
          owgr_rank_before?: number | null
          owgr_week?: number | null
          owgr_year?: number | null
          scheduled_rounds?: number | null
          source?: string
          start_date?: string | null
          tee_hole?: number | null
          tee_time?: string | null
          to_par?: number | null
          total_strokes?: number | null
          tour_name?: string | null
          updated_at?: string
          user_id?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pro_events_course_par_set_by_fkey"
            columns: ["course_par_set_by"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_events_course_par_set_by_fkey"
            columns: ["course_par_set_by"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_events_course_par_set_by_fkey"
            columns: ["course_par_set_by"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_events_course_par_set_by_fkey"
            columns: ["course_par_set_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_events_course_par_set_by_fkey"
            columns: ["course_par_set_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_events_course_par_set_by_fkey"
            columns: ["course_par_set_by"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pro_partners: {
        Row: {
          business_id: string | null
          created_at: string
          id: string
          name: string
          sort: number
          user_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          id?: string
          name: string
          sort?: number
          user_id: string
          website?: string | null
        }
        Update: {
          business_id?: string | null
          created_at?: string
          id?: string
          name?: string
          sort?: number
          user_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pro_partners_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pro_question_useful: {
        Row: {
          created_at: string
          question_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          question_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          question_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pro_question_useful_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "pro_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_question_useful_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_question_useful_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_question_useful_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_question_useful_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_question_useful_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_question_useful_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pro_questions: {
        Row: {
          answer: string | null
          answered_at: string | null
          asker_id: string
          asker_label: string
          created_at: string
          id: string
          pro_id: string
          question: string
          status: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answered_at?: string | null
          asker_id: string
          asker_label?: string
          created_at?: string
          id?: string
          pro_id: string
          question: string
          status?: string
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          asker_id?: string
          asker_label?: string
          created_at?: string
          id?: string
          pro_id?: string
          question?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "pro_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_questions_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_questions_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_questions_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_questions_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_questions_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_questions_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pro_score_watchers: {
        Row: {
          created_at: string
          pro_id: string
          watcher_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pro_id: string
          watcher_id: string
        }
        Update: {
          created_at?: string
          pro_id?: string
          watcher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pro_score_watchers_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_score_watchers_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_score_watchers_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_score_watchers_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_score_watchers_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_score_watchers_pro_id_fkey"
            columns: ["pro_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_score_watchers_watcher_id_fkey"
            columns: ["watcher_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_score_watchers_watcher_id_fkey"
            columns: ["watcher_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_score_watchers_watcher_id_fkey"
            columns: ["watcher_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_score_watchers_watcher_id_fkey"
            columns: ["watcher_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_score_watchers_watcher_id_fkey"
            columns: ["watcher_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_score_watchers_watcher_id_fkey"
            columns: ["watcher_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pro_world_rank_history: {
        Row: {
          created_at: string
          points: number | null
          rank: number
          ranking_date: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          points?: number | null
          rank: number
          ranking_date: string
          source?: string
          user_id: string
        }
        Update: {
          created_at?: string
          points?: number | null
          rank?: number
          ranking_date?: string
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pro_world_rank_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_world_rank_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_world_rank_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_world_rank_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_world_rank_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_world_rank_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pro_world_rank_sources: {
        Row: {
          last_checked_at: string | null
          last_error: string | null
          owgr_slug: string
          owgr_url: string
          set_at: string
          set_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_checked_at?: string | null
          last_error?: string | null
          owgr_slug: string
          owgr_url: string
          set_at?: string
          set_by?: string | null
          user_id: string
        }
        Update: {
          last_checked_at?: string | null
          last_error?: string | null
          owgr_slug?: string
          owgr_url?: string
          set_at?: string
          set_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pro_world_rank_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "pro_world_rank_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_world_rank_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "pro_world_rank_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_world_rank_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_world_rank_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profile_analytics_events: {
        Row: {
          action_type: string | null
          content_id: string | null
          created_at: string
          event_hour: string | null
          event_type: Database["public"]["Enums"]["creator_event_type"]
          id: string
          metadata: Json | null
          profile_id: string
          profile_type: string
          source: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          content_id?: string | null
          created_at?: string
          event_hour?: string | null
          event_type: Database["public"]["Enums"]["creator_event_type"]
          id?: string
          metadata?: Json | null
          profile_id: string
          profile_type?: string
          source?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string | null
          content_id?: string | null
          created_at?: string
          event_hour?: string | null
          event_type?: Database["public"]["Enums"]["creator_event_type"]
          id?: string
          metadata?: Json | null
          profile_id?: string
          profile_type?: string
          source?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      profile_creation_errors: {
        Row: {
          created_at: string | null
          error_code: string | null
          error_message: string
          id: string
          resolved_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_code?: string | null
          error_message: string
          id?: string
          resolved_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_code?: string | null
          error_message?: string
          id?: string
          resolved_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      profile_daily_metrics: {
        Row: {
          engagements: number
          impressions: number
          metric_date: string
          new_followers: number
          post_comments: number
          post_likes: number
          post_saves: number
          post_views: number
          profile_id: string
          profile_type: string
          profile_visits: number
          unique_viewers: number
        }
        ComputedFields: never
        Insert: {
          engagements?: number
          impressions?: number
          metric_date: string
          new_followers?: number
          post_comments?: number
          post_likes?: number
          post_saves?: number
          post_views?: number
          profile_id: string
          profile_type?: string
          profile_visits?: number
          unique_viewers?: number
        }
        Update: {
          engagements?: number
          impressions?: number
          metric_date?: string
          new_followers?: number
          post_comments?: number
          post_likes?: number
          post_saves?: number
          post_views?: number
          profile_id?: string
          profile_type?: string
          profile_visits?: number
          unique_viewers?: number
        }
        Relationships: []
      }
      profile_immersive_telemetry: {
        Row: {
          created_at: string | null
          device_type: string | null
          duration_ms: number | null
          event_type: string
          id: string
          media_index: number | null
          metadata: Json | null
          session_id: string | null
          user_id: string
          viewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_type?: string | null
          duration_ms?: number | null
          event_type: string
          id?: string
          media_index?: number | null
          metadata?: Json | null
          session_id?: string | null
          user_id: string
          viewer_id?: string | null
        }
        Update: {
          created_at?: string | null
          device_type?: string | null
          duration_ms?: number | null
          event_type?: string
          id?: string
          media_index?: number | null
          metadata?: Json | null
          session_id?: string | null
          user_id?: string
          viewer_id?: string | null
        }
        Relationships: []
      }
      profile_media: {
        Row: {
          aspect_ratio: number | null
          created_at: string
          display_order: number
          duration: number | null
          file_name: string | null
          file_size: number | null
          header_extended_url: string | null
          header_metadata: Json | null
          header_processing_error: string | null
          header_processing_status: string | null
          header_strip_url: string | null
          id: string
          is_immersive: boolean | null
          media_type: string
          media_url: string
          thumbnail_url: string | null
          updated_at: string
          user_id: string
          video_method: string | null
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: number | null
          created_at?: string
          display_order?: number
          duration?: number | null
          file_name?: string | null
          file_size?: number | null
          header_extended_url?: string | null
          header_metadata?: Json | null
          header_processing_error?: string | null
          header_processing_status?: string | null
          header_strip_url?: string | null
          id?: string
          is_immersive?: boolean | null
          media_type: string
          media_url: string
          thumbnail_url?: string | null
          updated_at?: string
          user_id: string
          video_method?: string | null
        }
        Update: {
          aspect_ratio?: number | null
          created_at?: string
          display_order?: number
          duration?: number | null
          file_name?: string | null
          file_size?: number | null
          header_extended_url?: string | null
          header_metadata?: Json | null
          header_processing_error?: string | null
          header_processing_status?: string | null
          header_strip_url?: string | null
          id?: string
          is_immersive?: boolean | null
          media_type?: string
          media_url?: string
          thumbnail_url?: string | null
          updated_at?: string
          user_id?: string
          video_method?: string | null
        }
        Relationships: []
      }
      push_drain_debounce: {
        Row: {
          id: number
          last_fired: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          last_fired?: string
        }
        Update: {
          id?: number
          last_fired?: string
        }
        Relationships: []
      }
      push_notification_queue: {
        Row: {
          body: string | null
          claimed_at: string | null
          created_at: string | null
          data: Json | null
          device_id: string | null
          error: string | null
          id: string
          sent_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          claimed_at?: string | null
          created_at?: string | null
          data?: Json | null
          device_id?: string | null
          error?: string | null
          id?: string
          sent_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          claimed_at?: string | null
          created_at?: string | null
          data?: Json | null
          device_id?: string | null
          error?: string | null
          id?: string
          sent_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_notification_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "push_notification_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "push_notification_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "push_notification_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_notification_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_notification_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      push_notification_tokens: {
        Row: {
          created_at: string | null
          device_id: string | null
          id: string
          is_active: boolean | null
          platform: string
          token: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_id?: string | null
          id?: string
          is_active?: boolean | null
          platform: string
          token: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_id?: string | null
          id?: string
          is_active?: boolean | null
          platform?: string
          token?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string | null
          id: string
          platform: string
          token: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          platform: string
          token: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          platform?: string
          token?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      regions_config: {
        Row: {
          country_code: string | null
          country_codes: string[] | null
          courses_required: number
          created_at: string | null
          flag_emoji: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_region_slug: string | null
          region_type: string
          slug: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          country_codes?: string[] | null
          courses_required?: number
          created_at?: string | null
          flag_emoji?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_region_slug?: string | null
          region_type: string
          slug: string
          sort_order?: number | null
        }
        Update: {
          country_code?: string | null
          country_codes?: string[] | null
          courses_required?: number
          created_at?: string | null
          flag_emoji?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_region_slug?: string | null
          region_type?: string
          slug?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "regions_config_parent_region_slug_fkey"
            columns: ["parent_region_slug"]
            isOneToOne: false
            referencedRelation: "regions_config"
            referencedColumns: ["slug"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string | null
          details: string | null
          id: string
          is_high_priority: boolean
          reason: string
          reported_comment_id: string | null
          reported_conversation_id: string | null
          reported_message_id: string | null
          reported_review_id: string | null
          reported_user_id: string | null
          reporter_id: string
          resolution_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          details?: string | null
          id?: string
          is_high_priority?: boolean
          reason: string
          reported_comment_id?: string | null
          reported_conversation_id?: string | null
          reported_message_id?: string | null
          reported_review_id?: string | null
          reported_user_id?: string | null
          reporter_id: string
          resolution_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          details?: string | null
          id?: string
          is_high_priority?: boolean
          reason?: string
          reported_comment_id?: string | null
          reported_conversation_id?: string | null
          reported_message_id?: string | null
          reported_review_id?: string | null
          reported_user_id?: string | null
          reporter_id?: string
          resolution_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_reported_message_id_fkey"
            columns: ["reported_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reported_review_id_fkey"
            columns: ["reported_review_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
        ]
      }
      review_responses: {
        Row: {
          business_id: string
          created_at: string
          edited_at: string | null
          id: string
          is_deleted: boolean
          responded_by: string | null
          response_text: string
          review_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_deleted?: boolean
          responded_by?: string | null
          response_text: string
          review_id: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_deleted?: boolean
          responded_by?: string | null
          response_text?: string
          review_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_responses_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_responses_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
        ]
      }
      review_votes: {
        Row: {
          created_at: string
          id: string
          review_id: string
          updated_at: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          review_id: string
          updated_at?: string
          user_id: string
          value: number
        }
        Update: {
          created_at?: string
          id?: string
          review_id?: string
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      review_with: {
        Row: {
          created_at: string
          review_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          review_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          review_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_with_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
        ]
      }
      rivals: {
        Row: {
          created_at: string | null
          id: string
          rival_user_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          rival_user_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          rival_user_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rivals_rival_user_id_fkey"
            columns: ["rival_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "rivals_rival_user_id_fkey"
            columns: ["rival_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "rivals_rival_user_id_fkey"
            columns: ["rival_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "rivals_rival_user_id_fkey"
            columns: ["rival_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rivals_rival_user_id_fkey"
            columns: ["rival_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rivals_rival_user_id_fkey"
            columns: ["rival_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      round_exports: {
        Row: {
          id: number
          requested_at: string
          rounds: number | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          requested_at?: string
          rounds?: number | null
          status: string
          user_id: string
        }
        Update: {
          id?: number
          requested_at?: string
          rounds?: number | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      round_weather: {
        Row: {
          fetched_at: string
          golf_course_id: string | null
          latitude: number | null
          longitude: number | null
          play_date: string
          precipitation_mm: number | null
          temp_max_c: number | null
          temp_min_c: number | null
          weather_code: number | null
          whs_score_id: string
          wind_gusts_max_kmh: number | null
          wind_speed_max_kmh: number | null
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          golf_course_id?: string | null
          latitude?: number | null
          longitude?: number | null
          play_date: string
          precipitation_mm?: number | null
          temp_max_c?: number | null
          temp_min_c?: number | null
          weather_code?: number | null
          whs_score_id: string
          wind_gusts_max_kmh?: number | null
          wind_speed_max_kmh?: number | null
        }
        Update: {
          fetched_at?: string
          golf_course_id?: string | null
          latitude?: number | null
          longitude?: number | null
          play_date?: string
          precipitation_mm?: number | null
          temp_max_c?: number | null
          temp_min_c?: number | null
          weather_code?: number | null
          whs_score_id?: string
          wind_gusts_max_kmh?: number | null
          wind_speed_max_kmh?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "round_weather_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: true
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "round_weather_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: true
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      season_badges: {
        Row: {
          awarded_at: string | null
          badge_data: Json | null
          badge_type: string
          id: string
          season_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string | null
          badge_data?: Json | null
          badge_type: string
          id?: string
          season_id: string
          user_id: string
        }
        Update: {
          awarded_at?: string | null
          badge_data?: Json | null
          badge_type?: string
          id?: string
          season_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_badges_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "season_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      season_pass_tiers: {
        Row: {
          id: string
          purchased_at: string | null
          season_id: string | null
          tier: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          purchased_at?: string | null
          season_id?: string | null
          tier?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          purchased_at?: string | null
          season_id?: string | null
          tier?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "season_pass_tiers_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "season_leaderboard_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "season_pass_tiers_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_pass_tiers_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "user_season_xp_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "season_pass_tiers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "season_pass_tiers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_pass_tiers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_pass_tiers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_pass_tiers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_pass_tiers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      season_podium_archive: {
        Row: {
          archived_at: string
          division_id: string | null
          first_place_courses: number
          first_place_division: string
          first_place_user_id: string
          id: string
          scope: string
          season_id: string
          season_name: string
          season_number: number
          second_place_courses: number | null
          second_place_division: string | null
          second_place_user_id: string | null
          third_place_courses: number | null
          third_place_division: string | null
          third_place_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          division_id?: string | null
          first_place_courses: number
          first_place_division: string
          first_place_user_id: string
          id?: string
          scope?: string
          season_id: string
          season_name: string
          season_number: number
          second_place_courses?: number | null
          second_place_division?: string | null
          second_place_user_id?: string | null
          third_place_courses?: number | null
          third_place_division?: string | null
          third_place_user_id?: string | null
        }
        Update: {
          archived_at?: string
          division_id?: string | null
          first_place_courses?: number
          first_place_division?: string
          first_place_user_id?: string
          id?: string
          scope?: string
          season_id?: string
          season_name?: string
          season_number?: number
          second_place_courses?: number | null
          second_place_division?: string | null
          second_place_user_id?: string | null
          third_place_courses?: number | null
          third_place_division?: string | null
          third_place_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "season_podium_archive_first_place_user_id_fkey"
            columns: ["first_place_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "season_podium_archive_first_place_user_id_fkey"
            columns: ["first_place_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_podium_archive_first_place_user_id_fkey"
            columns: ["first_place_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_podium_archive_first_place_user_id_fkey"
            columns: ["first_place_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_podium_archive_first_place_user_id_fkey"
            columns: ["first_place_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_podium_archive_first_place_user_id_fkey"
            columns: ["first_place_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_podium_archive_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_podium_archive_second_place_user_id_fkey"
            columns: ["second_place_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "season_podium_archive_second_place_user_id_fkey"
            columns: ["second_place_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_podium_archive_second_place_user_id_fkey"
            columns: ["second_place_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_podium_archive_second_place_user_id_fkey"
            columns: ["second_place_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_podium_archive_second_place_user_id_fkey"
            columns: ["second_place_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_podium_archive_second_place_user_id_fkey"
            columns: ["second_place_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_podium_archive_third_place_user_id_fkey"
            columns: ["third_place_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "season_podium_archive_third_place_user_id_fkey"
            columns: ["third_place_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_podium_archive_third_place_user_id_fkey"
            columns: ["third_place_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_podium_archive_third_place_user_id_fkey"
            columns: ["third_place_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_podium_archive_third_place_user_id_fkey"
            columns: ["third_place_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_podium_archive_third_place_user_id_fkey"
            columns: ["third_place_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      season_rewards: {
        Row: {
          badge_icon: string | null
          created_at: string | null
          id: string
          label: string
          max_rank: number
          min_rank: number
          season_id: string
          tier: string
        }
        ComputedFields: never
        Insert: {
          badge_icon?: string | null
          created_at?: string | null
          id?: string
          label: string
          max_rank: number
          min_rank: number
          season_id: string
          tier: string
        }
        Update: {
          badge_icon?: string | null
          created_at?: string | null
          id?: string
          label?: string
          max_rank?: number
          min_rank?: number
          season_id?: string
          tier?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_rewards_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "season_leaderboard_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "season_rewards_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_rewards_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "user_season_xp_view"
            referencedColumns: ["season_id"]
          },
        ]
      }
      season_shop_items: {
        Row: {
          category: string | null
          cost: number
          created_at: string | null
          description: string | null
          icon_url: string | null
          id: string
          is_active: boolean | null
          is_premium_only: boolean | null
          name: string
          preview_url: string | null
          rarity: string | null
          season_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          cost?: number
          created_at?: string | null
          description?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean | null
          is_premium_only?: boolean | null
          name: string
          preview_url?: string | null
          rarity?: string | null
          season_id?: string | null
          sort_order?: number | null
        }
        Update: {
          category?: string | null
          cost?: number
          created_at?: string | null
          description?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean | null
          is_premium_only?: boolean | null
          name?: string
          preview_url?: string | null
          rarity?: string | null
          season_id?: string | null
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "season_shop_items_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "season_leaderboard_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "season_shop_items_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_shop_items_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "user_season_xp_view"
            referencedColumns: ["season_id"]
          },
        ]
      }
      season_wrap_cards: {
        Row: {
          cards: NonNullable<Json>
          generated_at: string | null
          id: string
          season_id: string
          user_id: string
          viewed: boolean | null
        }
        ComputedFields: never
        Insert: {
          cards?: NonNullable<Json>
          generated_at?: string | null
          id?: string
          season_id: string
          user_id: string
          viewed?: boolean | null
        }
        Update: {
          cards?: NonNullable<Json>
          generated_at?: string | null
          id?: string
          season_id?: string
          user_id?: string
          viewed?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "season_wrap_cards_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "season_leaderboard_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "season_wrap_cards_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_wrap_cards_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "user_season_xp_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "season_wrap_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "season_wrap_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_wrap_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "season_wrap_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_wrap_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_wrap_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      seasons: {
        Row: {
          created_at: string
          description: string | null
          ends_at: string
          id: string
          is_active: boolean
          is_default: boolean
          name: string
          processing_flag: boolean | null
          slug: string
          starts_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          ends_at: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          name: string
          processing_flag?: boolean | null
          slug: string
          starts_at: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          ends_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          name?: string
          processing_flag?: boolean | null
          slug?: string
          starts_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_gate_attempts: {
        Row: {
          fail_count: number
          ip: string
          last_failed_at: string | null
        }
        ComputedFields: never
        Insert: {
          fail_count?: number
          ip: string
          last_failed_at?: string | null
        }
        Update: {
          fail_count?: number
          ip?: string
          last_failed_at?: string | null
        }
        Relationships: []
      }
      spatial_ref_sys: {
        Row: {
          auth_name: string | null
          auth_srid: number | null
          proj4text: string | null
          srid: number
          srtext: string | null
        }
        ComputedFields: never
        Insert: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid: number
          srtext?: string | null
        }
        Update: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid?: number
          srtext?: string | null
        }
        Relationships: []
      }
      sr_course_holes: {
        Row: {
          course_id: string | null
          created_at: string | null
          description: string | null
          hole_number: number
          id: string
          par: number | null
          raw_data: Json | null
          yardage: number | null
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string | null
          description?: string | null
          hole_number: number
          id?: string
          par?: number | null
          raw_data?: Json | null
          yardage?: number | null
        }
        Update: {
          course_id?: string | null
          created_at?: string | null
          description?: string | null
          hole_number?: number
          id?: string
          par?: number | null
          raw_data?: Json | null
          yardage?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_course_holes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "sr_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_course_map: {
        Row: {
          confidence: number | null
          created_at: string
          golf_course_id: string | null
          id: string
          source: string
          sr_city: string | null
          sr_country: string | null
          sr_venue_course_name: string | null
          sr_venue_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          golf_course_id?: string | null
          id?: string
          source?: string
          sr_city?: string | null
          sr_country?: string | null
          sr_venue_course_name?: string | null
          sr_venue_name: string
          updated_at?: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          golf_course_id?: string | null
          id?: string
          source?: string
          sr_city?: string | null
          sr_country?: string | null
          sr_venue_course_name?: string | null
          sr_venue_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sr_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "sr_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sr_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      sr_courses: {
        Row: {
          city: string | null
          country: string | null
          country_code: string | null
          created_at: string | null
          holes: number | null
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          par: number | null
          raw_data: Json | null
          sr_id: string
          state: string | null
          updated_at: string | null
          yardage: number | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string | null
          holes?: number | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          par?: number | null
          raw_data?: Json | null
          sr_id: string
          state?: string | null
          updated_at?: string | null
          yardage?: number | null
        }
        Update: {
          city?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string | null
          holes?: number | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          par?: number | null
          raw_data?: Json | null
          sr_id?: string
          state?: string | null
          updated_at?: string | null
          yardage?: number | null
        }
        Relationships: []
      }
      sr_cron_status: {
        Row: {
          created_at: string | null
          id: string
          job_name: string
          last_duration_ms: number | null
          last_error: string | null
          last_run: string | null
          last_status: string | null
          records_synced: number | null
          tournaments_synced: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          job_name: string
          last_duration_ms?: number | null
          last_error?: string | null
          last_run?: string | null
          last_status?: string | null
          records_synced?: number | null
          tournaments_synced?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          job_name?: string
          last_duration_ms?: number | null
          last_error?: string | null
          last_run?: string | null
          last_status?: string | null
          records_synced?: number | null
          tournaments_synced?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      sr_editorial_items: {
        Row: {
          assets: Json | null
          byline: string | null
          content_long: string | null
          content_long_html: string | null
          created: string | null
          created_at: string | null
          dateline: string | null
          id: string
          league: string
          original_link: string | null
          provider: string
          provider_content_id: string | null
          refs: Json | null
          sport: string
          title: string | null
          type: string
          updated: string | null
          updated_at: string | null
          version: string | null
        }
        ComputedFields: never
        Insert: {
          assets?: Json | null
          byline?: string | null
          content_long?: string | null
          content_long_html?: string | null
          created?: string | null
          created_at?: string | null
          dateline?: string | null
          id: string
          league: string
          original_link?: string | null
          provider: string
          provider_content_id?: string | null
          refs?: Json | null
          sport?: string
          title?: string | null
          type: string
          updated?: string | null
          updated_at?: string | null
          version?: string | null
        }
        Update: {
          assets?: Json | null
          byline?: string | null
          content_long?: string | null
          content_long_html?: string | null
          created?: string | null
          created_at?: string | null
          dateline?: string | null
          id?: string
          league?: string
          original_link?: string | null
          provider?: string
          provider_content_id?: string | null
          refs?: Json | null
          sport?: string
          title?: string | null
          type?: string
          updated?: string | null
          updated_at?: string | null
          version?: string | null
        }
        Relationships: []
      }
      sr_hole_statistics: {
        Row: {
          avg_diff: number | null
          birdies: number | null
          bogeys: number | null
          created_at: string | null
          double_bogeys: number | null
          eagles: number | null
          hole_number: number
          id: string
          other: number | null
          par: number | null
          pars: number | null
          rank: number | null
          raw_data: Json | null
          round_number: number | null
          scoring_average: number | null
          tournament_id: string | null
          yardage: number | null
        }
        ComputedFields: never
        Insert: {
          avg_diff?: number | null
          birdies?: number | null
          bogeys?: number | null
          created_at?: string | null
          double_bogeys?: number | null
          eagles?: number | null
          hole_number: number
          id?: string
          other?: number | null
          par?: number | null
          pars?: number | null
          rank?: number | null
          raw_data?: Json | null
          round_number?: number | null
          scoring_average?: number | null
          tournament_id?: string | null
          yardage?: number | null
        }
        Update: {
          avg_diff?: number | null
          birdies?: number | null
          bogeys?: number | null
          created_at?: string | null
          double_bogeys?: number | null
          eagles?: number | null
          hole_number?: number
          id?: string
          other?: number | null
          par?: number | null
          pars?: number | null
          rank?: number | null
          raw_data?: Json | null
          round_number?: number | null
          scoring_average?: number | null
          tournament_id?: string | null
          yardage?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_hole_statistics_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "sr_hole_statistics_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_leaderboard_history: {
        Row: {
          captured_at: string
          id: number
          player_id: string | null
          position: number | null
          position_tied: boolean | null
          score: number | null
          status: string | null
          strokes: number | null
          team_id: string | null
          thru: number | null
          today: number | null
          today_round: number | null
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          id?: number
          player_id?: string | null
          position?: number | null
          position_tied?: boolean | null
          score?: number | null
          status?: string | null
          strokes?: number | null
          team_id?: string | null
          thru?: number | null
          today?: number | null
          today_round?: number | null
          tournament_id: string
        }
        Update: {
          captured_at?: string
          id?: number
          player_id?: string | null
          position?: number | null
          position_tied?: boolean | null
          score?: number | null
          status?: string | null
          strokes?: number | null
          team_id?: string | null
          thru?: number | null
          today?: number | null
          today_round?: number | null
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sr_leaderboard_history_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "sr_leaderboard_history_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_leaderboards: {
        Row: {
          created_at: string | null
          id: string
          losses: number | null
          money: number | null
          player_id: string | null
          points: number | null
          position: number | null
          position_tied: boolean | null
          raw_data: Json | null
          round_1: number | null
          round_2: number | null
          round_3: number | null
          round_4: number | null
          score: number | null
          starting_score: number | null
          status: string | null
          strokes: number | null
          team_id: string | null
          thru: number | null
          thru_updated_at: string | null
          today: number | null
          today_round: number | null
          tournament_id: string | null
          updated_at: string | null
          wins: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          losses?: number | null
          money?: number | null
          player_id?: string | null
          points?: number | null
          position?: number | null
          position_tied?: boolean | null
          raw_data?: Json | null
          round_1?: number | null
          round_2?: number | null
          round_3?: number | null
          round_4?: number | null
          score?: number | null
          starting_score?: number | null
          status?: string | null
          strokes?: number | null
          team_id?: string | null
          thru?: number | null
          thru_updated_at?: string | null
          today?: number | null
          today_round?: number | null
          tournament_id?: string | null
          updated_at?: string | null
          wins?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          losses?: number | null
          money?: number | null
          player_id?: string | null
          points?: number | null
          position?: number | null
          position_tied?: boolean | null
          raw_data?: Json | null
          round_1?: number | null
          round_2?: number | null
          round_3?: number | null
          round_4?: number | null
          score?: number | null
          starting_score?: number | null
          status?: string | null
          strokes?: number | null
          team_id?: string | null
          thru?: number | null
          thru_updated_at?: string | null
          today?: number | null
          today_round?: number | null
          tournament_id?: string | null
          updated_at?: string | null
          wins?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_leaderboards_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sr_leaderboards_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "sr_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sr_leaderboards_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "sr_leaderboards_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_media_provider_availability: {
        Row: {
          asset_type: string
          error_message: string | null
          http_status: number | null
          id: string
          last_checked_at: string | null
          league: string
          manifest_url: string | null
          provider: string
          sport: string
          status: string
        }
        ComputedFields: never
        Insert: {
          asset_type: string
          error_message?: string | null
          http_status?: number | null
          id?: string
          last_checked_at?: string | null
          league: string
          manifest_url?: string | null
          provider: string
          sport?: string
          status?: string
        }
        Update: {
          asset_type?: string
          error_message?: string | null
          http_status?: number | null
          id?: string
          last_checked_at?: string | null
          league?: string
          manifest_url?: string | null
          provider?: string
          sport?: string
          status?: string
        }
        Relationships: []
      }
      sr_player_images: {
        Row: {
          created_at: string
          image_url: string
          source: string
          sr_player_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          image_url: string
          source?: string
          sr_player_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          image_url?: string
          source?: string
          sr_player_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sr_player_images_sr_player_id_fkey"
            columns: ["sr_player_id"]
            isOneToOne: true
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_player_profiles: {
        Row: {
          best_world_ranking: number | null
          bio: string | null
          career_earnings: number | null
          career_wins: number | null
          created_at: string | null
          id: string
          majors_won: number | null
          pga_tour_wins: number | null
          player_id: string | null
          raw_data: Json | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          best_world_ranking?: number | null
          bio?: string | null
          career_earnings?: number | null
          career_wins?: number | null
          created_at?: string | null
          id?: string
          majors_won?: number | null
          pga_tour_wins?: number | null
          player_id?: string | null
          raw_data?: Json | null
          updated_at?: string | null
        }
        Update: {
          best_world_ranking?: number | null
          bio?: string | null
          career_earnings?: number | null
          career_wins?: number | null
          created_at?: string | null
          id?: string
          majors_won?: number | null
          pga_tour_wins?: number | null
          player_id?: string | null
          raw_data?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_player_profiles_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_player_statistics: {
        Row: {
          created_at: string | null
          cuts_made: number | null
          cuts_missed: number | null
          driving_accuracy: number | null
          driving_distance: number | null
          earnings: number | null
          earnings_rank: number | null
          events_played: number | null
          fedex_points: number | null
          fedex_rank: number | null
          greens_in_reg: number | null
          holes_per_eagle: number | null
          holes_proximity_avg: string | null
          id: string
          player_id: string | null
          putting_average: number | null
          raw_data: Json | null
          sand_saves: number | null
          scoring_average: number | null
          season_id: string | null
          second_place: number | null
          strokes_gained_putting: number | null
          strokes_gained_tee_green: number | null
          third_place: number | null
          top_10s: number | null
          top_25s: number | null
          total_driving: number | null
          updated_at: string | null
          wins: number | null
          withdrawals: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          cuts_made?: number | null
          cuts_missed?: number | null
          driving_accuracy?: number | null
          driving_distance?: number | null
          earnings?: number | null
          earnings_rank?: number | null
          events_played?: number | null
          fedex_points?: number | null
          fedex_rank?: number | null
          greens_in_reg?: number | null
          holes_per_eagle?: number | null
          holes_proximity_avg?: string | null
          id?: string
          player_id?: string | null
          putting_average?: number | null
          raw_data?: Json | null
          sand_saves?: number | null
          scoring_average?: number | null
          season_id?: string | null
          second_place?: number | null
          strokes_gained_putting?: number | null
          strokes_gained_tee_green?: number | null
          third_place?: number | null
          top_10s?: number | null
          top_25s?: number | null
          total_driving?: number | null
          updated_at?: string | null
          wins?: number | null
          withdrawals?: number | null
        }
        Update: {
          created_at?: string | null
          cuts_made?: number | null
          cuts_missed?: number | null
          driving_accuracy?: number | null
          driving_distance?: number | null
          earnings?: number | null
          earnings_rank?: number | null
          events_played?: number | null
          fedex_points?: number | null
          fedex_rank?: number | null
          greens_in_reg?: number | null
          holes_per_eagle?: number | null
          holes_proximity_avg?: string | null
          id?: string
          player_id?: string | null
          putting_average?: number | null
          raw_data?: Json | null
          sand_saves?: number | null
          scoring_average?: number | null
          season_id?: string | null
          second_place?: number | null
          strokes_gained_putting?: number | null
          strokes_gained_tee_green?: number | null
          third_place?: number | null
          top_10s?: number | null
          top_25s?: number | null
          total_driving?: number | null
          updated_at?: string | null
          wins?: number | null
          withdrawals?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_player_statistics_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sr_player_statistics_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "sr_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_player_statistics_snapshots: {
        Row: {
          created_at: string
          player_id: string | null
          season_id: string | null
          snapshot_month: string
          source_id: string
          stats: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          player_id?: string | null
          season_id?: string | null
          snapshot_month: string
          source_id: string
          stats: NonNullable<Json>
        }
        Update: {
          created_at?: string
          player_id?: string | null
          season_id?: string | null
          snapshot_month?: string
          source_id?: string
          stats?: NonNullable<Json>
        }
        Relationships: []
      }
      sr_players: {
        Row: {
          abbr_name: string | null
          birth_date: string | null
          birth_place: string | null
          college: string | null
          college_normalized: string | null
          country: string | null
          country_code: string | null
          created_at: string | null
          first_name: string | null
          full_name: string | null
          gender: string | null
          handedness: string | null
          headshot_override: string | null
          height: string | null
          id: string
          is_amateur: boolean | null
          is_member: boolean | null
          last_name: string | null
          pga_tour_id: string | null
          photo_asset_id: string | null
          photo_updated_at: string | null
          photo_url: string | null
          raw_data: Json | null
          residence: string | null
          sr_id: string
          tour_codes: string[] | null
          turned_pro: number | null
          updated_at: string | null
          weight: string | null
        }
        ComputedFields: never
        Insert: {
          abbr_name?: string | null
          birth_date?: string | null
          birth_place?: string | null
          college?: string | null
          college_normalized?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: string | null
          handedness?: string | null
          headshot_override?: string | null
          height?: string | null
          id?: string
          is_amateur?: boolean | null
          is_member?: boolean | null
          last_name?: string | null
          pga_tour_id?: string | null
          photo_asset_id?: string | null
          photo_updated_at?: string | null
          photo_url?: string | null
          raw_data?: Json | null
          residence?: string | null
          sr_id: string
          tour_codes?: string[] | null
          turned_pro?: number | null
          updated_at?: string | null
          weight?: string | null
        }
        Update: {
          abbr_name?: string | null
          birth_date?: string | null
          birth_place?: string | null
          college?: string | null
          college_normalized?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: string | null
          handedness?: string | null
          headshot_override?: string | null
          height?: string | null
          id?: string
          is_amateur?: boolean | null
          is_member?: boolean | null
          last_name?: string | null
          pga_tour_id?: string | null
          photo_asset_id?: string | null
          photo_updated_at?: string | null
          photo_url?: string | null
          raw_data?: Json | null
          residence?: string | null
          sr_id?: string
          tour_codes?: string[] | null
          turned_pro?: number | null
          updated_at?: string | null
          weight?: string | null
        }
        Relationships: []
      }
      sr_scorecards: {
        Row: {
          birdies: number | null
          bogeys: number | null
          created_at: string | null
          double_bogeys: number | null
          eagles: number | null
          hole_number: number
          holes_in_one: number | null
          id: string
          other_scores: number | null
          par: number | null
          pars: number | null
          player_id: string | null
          raw_data: Json | null
          round_number: number
          round_score: number | null
          round_strokes: number | null
          score_to_par: number | null
          starting_hole: number | null
          strokes: number | null
          thru: number | null
          tournament_id: string | null
        }
        ComputedFields: never
        Insert: {
          birdies?: number | null
          bogeys?: number | null
          created_at?: string | null
          double_bogeys?: number | null
          eagles?: number | null
          hole_number: number
          holes_in_one?: number | null
          id?: string
          other_scores?: number | null
          par?: number | null
          pars?: number | null
          player_id?: string | null
          raw_data?: Json | null
          round_number: number
          round_score?: number | null
          round_strokes?: number | null
          score_to_par?: number | null
          starting_hole?: number | null
          strokes?: number | null
          thru?: number | null
          tournament_id?: string | null
        }
        Update: {
          birdies?: number | null
          bogeys?: number | null
          created_at?: string | null
          double_bogeys?: number | null
          eagles?: number | null
          hole_number?: number
          holes_in_one?: number | null
          id?: string
          other_scores?: number | null
          par?: number | null
          pars?: number | null
          player_id?: string | null
          raw_data?: Json | null
          round_number?: number
          round_score?: number | null
          round_strokes?: number | null
          score_to_par?: number | null
          starting_hole?: number | null
          strokes?: number | null
          thru?: number | null
          tournament_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_scorecards_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sr_scorecards_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "sr_scorecards_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_seasons: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          name: string
          sr_id: string
          start_date: string | null
          status: string | null
          tour_full_name: string | null
          tour_id: string
          tour_name: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          name: string
          sr_id: string
          start_date?: string | null
          status?: string | null
          tour_full_name?: string | null
          tour_id: string
          tour_name: string
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          name?: string
          sr_id?: string
          start_date?: string | null
          status?: string | null
          tour_full_name?: string | null
          tour_id?: string
          tour_name?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      sr_sync_log: {
        Row: {
          completed_at: string | null
          error_message: string | null
          id: string
          records_synced: number | null
          season_id: string | null
          started_at: string
          status: string
          sync_type: string
          tour_id: string | null
          tournament_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          error_message?: string | null
          id?: string
          records_synced?: number | null
          season_id?: string | null
          started_at?: string
          status: string
          sync_type: string
          tour_id?: string | null
          tournament_id?: string | null
        }
        Update: {
          completed_at?: string | null
          error_message?: string | null
          id?: string
          records_synced?: number | null
          season_id?: string | null
          started_at?: string
          status?: string
          sync_type?: string
          tour_id?: string | null
          tournament_id?: string | null
        }
        Relationships: []
      }
      sr_team_players: {
        Row: {
          player_id: string
          position_in_team: number
          team_id: string
        }
        ComputedFields: never
        Insert: {
          player_id: string
          position_in_team: number
          team_id: string
        }
        Update: {
          player_id?: string
          position_in_team?: number
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sr_team_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sr_team_players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "sr_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_teams: {
        Row: {
          abbr_name: string | null
          country: string | null
          created_at: string
          display_name: string | null
          id: string
          raw_data: Json | null
          sr_id: string
          tournament_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          abbr_name?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          raw_data?: Json | null
          sr_id: string
          tournament_id?: string | null
          updated_at?: string
        }
        Update: {
          abbr_name?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          raw_data?: Json | null
          sr_id?: string
          tournament_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sr_teams_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "sr_teams_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_tee_time_players: {
        Row: {
          created_at: string | null
          id: string
          player_id: string | null
          position: number | null
          tee_time_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          player_id?: string | null
          position?: number | null
          tee_time_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          player_id?: string | null
          position?: number | null
          tee_time_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_tee_time_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sr_tee_time_players_tee_time_id_fkey"
            columns: ["tee_time_id"]
            isOneToOne: false
            referencedRelation: "sr_tee_times"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_tee_times: {
        Row: {
          back_nine: boolean | null
          created_at: string | null
          id: string
          pairing_id: string | null
          raw_data: Json | null
          round_number: number
          tee_number: number | null
          tee_time: string
          tournament_id: string | null
        }
        ComputedFields: never
        Insert: {
          back_nine?: boolean | null
          created_at?: string | null
          id?: string
          pairing_id?: string | null
          raw_data?: Json | null
          round_number: number
          tee_number?: number | null
          tee_time: string
          tournament_id?: string | null
        }
        Update: {
          back_nine?: boolean | null
          created_at?: string | null
          id?: string
          pairing_id?: string | null
          raw_data?: Json | null
          round_number?: number
          tee_number?: number | null
          tee_time?: string
          tournament_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_tee_times_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "sr_tee_times_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_tournament_summaries: {
        Row: {
          broadcast_cable: string | null
          broadcast_internet: string | null
          broadcast_network: string | null
          course_conditions: string | null
          created_at: string | null
          cut_score: number | null
          field_size: number | null
          id: string
          raw_data: Json | null
          temperature: string | null
          tournament_id: string | null
          updated_at: string | null
          weather_conditions: string | null
          wind_direction: string | null
          wind_speed: string | null
        }
        ComputedFields: never
        Insert: {
          broadcast_cable?: string | null
          broadcast_internet?: string | null
          broadcast_network?: string | null
          course_conditions?: string | null
          created_at?: string | null
          cut_score?: number | null
          field_size?: number | null
          id?: string
          raw_data?: Json | null
          temperature?: string | null
          tournament_id?: string | null
          updated_at?: string | null
          weather_conditions?: string | null
          wind_direction?: string | null
          wind_speed?: string | null
        }
        Update: {
          broadcast_cable?: string | null
          broadcast_internet?: string | null
          broadcast_network?: string | null
          course_conditions?: string | null
          created_at?: string | null
          cut_score?: number | null
          field_size?: number | null
          id?: string
          raw_data?: Json | null
          temperature?: string | null
          tournament_id?: string | null
          updated_at?: string | null
          weather_conditions?: string | null
          wind_direction?: string | null
          wind_speed?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_tournament_summaries_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "sr_tournament_summaries_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_tournaments: {
        Row: {
          champion_narrative: string | null
          course_timezone: string | null
          coverage: string | null
          created_at: string
          currency: string | null
          current_round: number | null
          current_round_status: string | null
          cut_round: number | null
          cutline: number | null
          defending_champion: string | null
          end_date: string | null
          event_type: string | null
          golf_course_id: string | null
          id: string
          is_featured: boolean | null
          last_live_sync: string | null
          name: string
          network: string | null
          parent_id: string | null
          points: number | null
          points_type: string | null
          projected_cutline: number | null
          purse: number | null
          raw_data: Json | null
          scoring_system: string | null
          season_id: string | null
          situation_note: string | null
          sr_id: string
          start_date: string | null
          status: string | null
          timezone: string | null
          updated_at: string
          venue_city: string | null
          venue_country: string | null
          venue_course_name: string | null
          venue_id: string | null
          venue_latitude: string | null
          venue_longitude: string | null
          venue_name: string | null
          venue_par: number | null
          venue_rotation: Json | null
          venue_state: string | null
          venue_yardage: number | null
          venue_zipcode: string | null
          winner_id: string | null
          winning_share: number | null
        }
        ComputedFields: never
        Insert: {
          champion_narrative?: string | null
          course_timezone?: string | null
          coverage?: string | null
          created_at?: string
          currency?: string | null
          current_round?: number | null
          current_round_status?: string | null
          cut_round?: number | null
          cutline?: number | null
          defending_champion?: string | null
          end_date?: string | null
          event_type?: string | null
          golf_course_id?: string | null
          id?: string
          is_featured?: boolean | null
          last_live_sync?: string | null
          name: string
          network?: string | null
          parent_id?: string | null
          points?: number | null
          points_type?: string | null
          projected_cutline?: number | null
          purse?: number | null
          raw_data?: Json | null
          scoring_system?: string | null
          season_id?: string | null
          situation_note?: string | null
          sr_id: string
          start_date?: string | null
          status?: string | null
          timezone?: string | null
          updated_at?: string
          venue_city?: string | null
          venue_country?: string | null
          venue_course_name?: string | null
          venue_id?: string | null
          venue_latitude?: string | null
          venue_longitude?: string | null
          venue_name?: string | null
          venue_par?: number | null
          venue_rotation?: Json | null
          venue_state?: string | null
          venue_yardage?: number | null
          venue_zipcode?: string | null
          winner_id?: string | null
          winning_share?: number | null
        }
        Update: {
          champion_narrative?: string | null
          course_timezone?: string | null
          coverage?: string | null
          created_at?: string
          currency?: string | null
          current_round?: number | null
          current_round_status?: string | null
          cut_round?: number | null
          cutline?: number | null
          defending_champion?: string | null
          end_date?: string | null
          event_type?: string | null
          golf_course_id?: string | null
          id?: string
          is_featured?: boolean | null
          last_live_sync?: string | null
          name?: string
          network?: string | null
          parent_id?: string | null
          points?: number | null
          points_type?: string | null
          projected_cutline?: number | null
          purse?: number | null
          raw_data?: Json | null
          scoring_system?: string | null
          season_id?: string | null
          situation_note?: string | null
          sr_id?: string
          start_date?: string | null
          status?: string | null
          timezone?: string | null
          updated_at?: string
          venue_city?: string | null
          venue_country?: string | null
          venue_course_name?: string | null
          venue_id?: string | null
          venue_latitude?: string | null
          venue_longitude?: string | null
          venue_name?: string | null
          venue_par?: number | null
          venue_rotation?: Json | null
          venue_state?: string | null
          venue_yardage?: number | null
          venue_zipcode?: string | null
          winner_id?: string | null
          winning_share?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_tournaments_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "sr_tournaments_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sr_tournaments_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "sr_tournaments_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "sr_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      sr_world_rankings: {
        Row: {
          avg_points: number | null
          created_at: string | null
          events_played: number | null
          id: string
          player_id: string | null
          points: number | null
          points_gained: number | null
          points_lost: number | null
          prior_rank: number | null
          rank: number
          ranking_date: string
          ranking_id: string | null
          ranking_status: string | null
          ranking_type: string
          raw_data: Json | null
          tied: boolean | null
        }
        ComputedFields: never
        Insert: {
          avg_points?: number | null
          created_at?: string | null
          events_played?: number | null
          id?: string
          player_id?: string | null
          points?: number | null
          points_gained?: number | null
          points_lost?: number | null
          prior_rank?: number | null
          rank: number
          ranking_date: string
          ranking_id?: string | null
          ranking_status?: string | null
          ranking_type?: string
          raw_data?: Json | null
          tied?: boolean | null
        }
        Update: {
          avg_points?: number | null
          created_at?: string | null
          events_played?: number | null
          id?: string
          player_id?: string | null
          points?: number | null
          points_gained?: number | null
          points_lost?: number | null
          prior_rank?: number | null
          rank?: number
          ranking_date?: string
          ranking_id?: string | null
          ranking_status?: string | null
          ranking_type?: string
          raw_data?: Json | null
          tied?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "sr_world_rankings_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      stat_of_week_copy: {
        Row: {
          category_key: string
          generated_at: string
          generated_by: string
          leader_player_id: string | null
          leader_player_name: string | null
          leader_value: number | null
          leader_value_display: string | null
          prompt_version: string
          standfirst_text: string
        }
        ComputedFields: never
        Insert: {
          category_key: string
          generated_at?: string
          generated_by?: string
          leader_player_id?: string | null
          leader_player_name?: string | null
          leader_value?: number | null
          leader_value_display?: string | null
          prompt_version?: string
          standfirst_text: string
        }
        Update: {
          category_key?: string
          generated_at?: string
          generated_by?: string
          leader_player_id?: string | null
          leader_player_name?: string | null
          leader_value?: number | null
          leader_value_display?: string | null
          prompt_version?: string
          standfirst_text?: string
        }
        Relationships: []
      }
      streaks: {
        Row: {
          daily_streak: number | null
          last_daily_action: string | null
          last_monthly_action: string | null
          last_weekly_action: string | null
          monthly_streak: number | null
          updated_at: string | null
          user_id: string
          weekly_streak: number | null
        }
        ComputedFields: never
        Insert: {
          daily_streak?: number | null
          last_daily_action?: string | null
          last_monthly_action?: string | null
          last_weekly_action?: string | null
          monthly_streak?: number | null
          updated_at?: string | null
          user_id: string
          weekly_streak?: number | null
        }
        Update: {
          daily_streak?: number | null
          last_daily_action?: string | null
          last_monthly_action?: string | null
          last_weekly_action?: string | null
          monthly_streak?: number | null
          updated_at?: string | null
          user_id?: string
          weekly_streak?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      stream_assets: {
        Row: {
          created_at: string
          post_id: string | null
          status: string
          uid: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          post_id?: string | null
          status?: string
          uid: string
          user_id: string
        }
        Update: {
          created_at?: string
          post_id?: string | null
          status?: string
          uid?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stream_assets_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stream_assets_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "stream_assets_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      suggestion_dismissals: {
        Row: {
          actor_id: string
          actor_type: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_type: string
          created_at?: string
          user_id?: string
        }
        Update: {
          actor_id?: string
          actor_type?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_id: string
          sender_role: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_id: string
          sender_role: string
          ticket_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_id?: string
          sender_role?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          category: string
          created_at: string
          id: string
          last_message_at: string
          last_sender: string
          resolved_at: string | null
          status: string
          subject: string
          user_hidden_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          last_message_at?: string
          last_sender?: string
          resolved_at?: string | null
          status?: string
          subject: string
          user_hidden_at?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          last_message_at?: string
          last_sender?: string
          resolved_at?: string | null
          status?: string
          subject?: string
          user_hidden_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      suspension_appeals: {
        Row: {
          created_at: string
          id: string
          message: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          suspension_ref: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          suspension_ref: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          suspension_ref?: string
          user_id?: string
        }
        Relationships: []
      }
      swing_phase_results: {
        Row: {
          confidence: number | null
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          metrics: NonNullable<Json>
          phase: string
          session_id: string
          started_at: string | null
          status: string
          tips: NonNullable<Json>
          used_frame_index: number | null
          visual_plan: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          metrics?: NonNullable<Json>
          phase: string
          session_id: string
          started_at?: string | null
          status?: string
          tips?: NonNullable<Json>
          used_frame_index?: number | null
          visual_plan?: NonNullable<Json>
        }
        Update: {
          confidence?: number | null
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          metrics?: NonNullable<Json>
          phase?: string
          session_id?: string
          started_at?: string | null
          status?: string
          tips?: NonNullable<Json>
          used_frame_index?: number | null
          visual_plan?: NonNullable<Json>
        }
        Relationships: []
      }
      swing_sessions: {
        Row: {
          created_at: string
          expires_at: string
          frames: NonNullable<Json>
          id: string
          status: string
          updated_at: string
          upload_id: string | null
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          frames?: NonNullable<Json>
          id?: string
          status?: string
          updated_at?: string
          upload_id?: string | null
          user_id: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          frames?: NonNullable<Json>
          id?: string
          status?: string
          updated_at?: string
          upload_id?: string | null
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      swing_shares: {
        Row: {
          access_token: string | null
          analysis_id: string
          coach_id: string
          consent_flags: NonNullable<Json>
          created_at: string
          id: string
          status: string
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          analysis_id: string
          coach_id: string
          consent_flags?: NonNullable<Json>
          created_at?: string
          id?: string
          status?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          analysis_id?: string
          coach_id?: string
          consent_flags?: NonNullable<Json>
          created_at?: string
          id?: string
          status?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_swing_shares_analysis"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "pro_ai_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_swing_shares_coach"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "coach_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      swing_visuals: {
        Row: {
          analysis_id: string
          created_at: string
          frame_index: number
          height: number
          id: string
          label: string
          overlay: NonNullable<Json>
          updated_at: string
          url: string
          width: number
        }
        ComputedFields: never
        Insert: {
          analysis_id: string
          created_at?: string
          frame_index: number
          height: number
          id?: string
          label: string
          overlay?: NonNullable<Json>
          updated_at?: string
          url: string
          width: number
        }
        Update: {
          analysis_id?: string
          created_at?: string
          frame_index?: number
          height?: number
          id?: string
          label?: string
          overlay?: NonNullable<Json>
          updated_at?: string
          url?: string
          width?: number
        }
        Relationships: []
      }
      system_state_daily: {
        Row: {
          day: string
          detail: string | null
          figures: Json | null
          subsystem: string
          tone: string
        }
        ComputedFields: never
        Insert: {
          day: string
          detail?: string | null
          figures?: Json | null
          subsystem: string
          tone: string
        }
        Update: {
          day?: string
          detail?: string | null
          figures?: Json | null
          subsystem?: string
          tone?: string
        }
        Relationships: []
      }
      system_state_history: {
        Row: {
          detail: string | null
          id: number
          observed_at: string
          subsystem: string
          tone: string
        }
        ComputedFields: never
        Insert: {
          detail?: string | null
          id?: number
          observed_at?: string
          subsystem: string
          tone: string
        }
        Update: {
          detail?: string | null
          id?: number
          observed_at?: string
          subsystem?: string
          tone?: string
        }
        Relationships: []
      }
      taggable_entities: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          name: string
          profile_image_url: string | null
          slug: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          name: string
          profile_image_url?: string | null
          slug?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          name?: string
          profile_image_url?: string | null
          slug?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      ti_generation_locks: {
        Row: {
          acquired_at: string
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          acquired_at?: string
          tournament_id: string
        }
        Update: {
          acquired_at?: string
          tournament_id?: string
        }
        Relationships: []
      }
      ti_generation_log: {
        Row: {
          created_at: string
          detail: string | null
          duration_ms: number | null
          field_count: number | null
          generated: boolean
          id: string
          outcome: string
          run_id: string
          start_date: string | null
          tour_id: string | null
          tour_name: string | null
          tournament_id: string | null
          tournament_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          duration_ms?: number | null
          field_count?: number | null
          generated?: boolean
          id?: string
          outcome: string
          run_id: string
          start_date?: string | null
          tour_id?: string | null
          tour_name?: string | null
          tournament_id?: string | null
          tournament_name?: string | null
        }
        Update: {
          created_at?: string
          detail?: string | null
          duration_ms?: number | null
          field_count?: number | null
          generated?: boolean
          id?: string
          outcome?: string
          run_id?: string
          start_date?: string | null
          tour_id?: string | null
          tour_name?: string | null
          tournament_id?: string | null
          tournament_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ti_generation_log_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "ti_generation_log_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      top_ten_chart: {
        Row: {
          best_rank: number
          cohort: string
          computed_at: string
          course_id: string
          delta: number | null
          movement: string | null
          number_ones: number
          points: number
          prev_rank: number | null
          rank: number
          story: string | null
          streak_at_one: number
          tens: number
          voters: number
          week_start: string
          weeks_at_one: number
          weeks_on_chart: number
        }
        ComputedFields: never
        Insert: {
          best_rank: number
          cohort: string
          computed_at?: string
          course_id: string
          delta?: number | null
          movement?: string | null
          number_ones: number
          points: number
          prev_rank?: number | null
          rank: number
          story?: string | null
          streak_at_one: number
          tens: number
          voters: number
          week_start: string
          weeks_at_one: number
          weeks_on_chart: number
        }
        Update: {
          best_rank?: number
          cohort?: string
          computed_at?: string
          course_id?: string
          delta?: number | null
          movement?: string | null
          number_ones?: number
          points?: number
          prev_rank?: number | null
          rank?: number
          story?: string | null
          streak_at_one?: number
          tens?: number
          voters?: number
          week_start?: string
          weeks_at_one?: number
          weeks_on_chart?: number
        }
        Relationships: [
          {
            foreignKeyName: "top_ten_chart_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "top_ten_chart_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_chart_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      top_ten_current: {
        Row: {
          course_id: string
          is_pinned: boolean
          member_score: number | null
          position: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          is_pinned: boolean
          member_score?: number | null
          position: number
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string
          is_pinned?: boolean
          member_score?: number | null
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "top_ten_current_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "top_ten_current_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_current_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "top_ten_current_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "top_ten_current_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_current_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_current_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_current_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_current_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      top_ten_feed_state: {
        Row: {
          backfill_due: boolean
          dirty_at: string | null
          last_error: string | null
          last_post_id: string | null
          last_posted_at: string | null
          last_snapshot: string[] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          backfill_due?: boolean
          dirty_at?: string | null
          last_error?: string | null
          last_post_id?: string | null
          last_posted_at?: string | null
          last_snapshot?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          backfill_due?: boolean
          dirty_at?: string | null
          last_error?: string | null
          last_post_id?: string | null
          last_posted_at?: string | null
          last_snapshot?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "top_ten_feed_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "top_ten_feed_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_feed_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_feed_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_feed_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_feed_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      top_ten_posts: {
        Row: {
          course_id: string | null
          created_at: string
          kind: string
          owner_id: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          kind: string
          owner_id: string
          post_id: string
        }
        Update: {
          course_id?: string | null
          created_at?: string
          kind?: string
          owner_id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "top_ten_posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "top_ten_posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "top_ten_posts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "top_ten_posts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_posts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_posts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_posts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_posts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "top_ten_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      top_ten_reactions: {
        Row: {
          course_id: string
          created_at: string | null
          id: string
          reaction_type: string
          reactor_id: string
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string | null
          id?: string
          reaction_type: string
          reactor_id: string
          target_user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string | null
          id?: string
          reaction_type?: string
          reactor_id?: string
          target_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "top_ten_reactions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_reactions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_reactor_id_profiles_fkey"
            columns: ["reactor_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_reactor_id_profiles_fkey"
            columns: ["reactor_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_reactor_id_profiles_fkey"
            columns: ["reactor_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_reactor_id_profiles_fkey"
            columns: ["reactor_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_reactions_reactor_id_profiles_fkey"
            columns: ["reactor_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_reactions_reactor_id_profiles_fkey"
            columns: ["reactor_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_target_user_id_profiles_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_target_user_id_profiles_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_target_user_id_profiles_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "top_ten_reactions_target_user_id_profiles_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_reactions_target_user_id_profiles_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_ten_reactions_target_user_id_profiles_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      top100_golfer_rank_snapshots: {
        Row: {
          course_id: string
          created_at: string
          golfer_position: number
          list_position: number
          list_slug: string
          qualifying: number
          rating: number
          rating_count: number
          snapshot_date: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          golfer_position: number
          list_position: number
          list_slug: string
          qualifying: number
          rating: number
          rating_count: number
          snapshot_date: string
        }
        Update: {
          course_id?: string
          created_at?: string
          golfer_position?: number
          list_position?: number
          list_slug?: string
          qualifying?: number
          rating?: number
          rating_count?: number
          snapshot_date?: string
        }
        Relationships: []
      }
      top100_lists: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          short_label: string
          slug: string
          sort_order: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          short_label: string
          slug: string
          sort_order: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          short_label?: string
          slug?: string
          sort_order?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      tour_hub_dispatch_moments: {
        Row: {
          caption: string | null
          created_at: string
          duration_seconds: number | null
          expires_at: string | null
          headline: string
          id: string
          poster_url: string | null
          priority: number
          published_at: string
          status: string
          stream_id: string | null
          tournament_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          duration_seconds?: number | null
          expires_at?: string | null
          headline: string
          id?: string
          poster_url?: string | null
          priority?: number
          published_at?: string
          status?: string
          stream_id?: string | null
          tournament_id?: string | null
          updated_at?: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          duration_seconds?: number | null
          expires_at?: string | null
          headline?: string
          id?: string
          poster_url?: string | null
          priority?: number
          published_at?: string
          status?: string
          stream_id?: string | null
          tournament_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_hub_dispatch_moments_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "tour_hub_dispatch_moments_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_line_picks: {
        Row: {
          after_position: number
          final_position: number | null
          id: string
          picked_at: string
          player_id: string | null
          player_key: string
          player_name: string
          position_at_pick: number | null
          result: string | null
          season_year: number
          settled_at: string | null
          tour_code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          after_position: number
          final_position?: number | null
          id?: string
          picked_at?: string
          player_id?: string | null
          player_key: string
          player_name: string
          position_at_pick?: number | null
          result?: string | null
          season_year: number
          settled_at?: string | null
          tour_code: string
          user_id: string
        }
        Update: {
          after_position?: number
          final_position?: number | null
          id?: string
          picked_at?: string
          player_id?: string | null
          player_key?: string
          player_name?: string
          position_at_pick?: number | null
          result?: string | null
          season_year?: number
          settled_at?: string | null
          tour_code?: string
          user_id?: string
        }
        Relationships: []
      }
      tour_player_follows: {
        Row: {
          created_at: string
          player_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          player_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          player_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_player_follows_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_push_rotation: {
        Row: {
          enabled: boolean
          tour_full_name: string
          tour_name: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          tour_full_name: string
          tour_name: string
        }
        Update: {
          enabled?: boolean
          tour_full_name?: string
          tour_name?: string
        }
        Relationships: []
      }
      tour_races: {
        Row: {
          closes_on: string | null
          phase_label: string | null
          phase_start: string | null
          picks_close_at: string | null
          season_year: number
          status: string
          title: string
          tour_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closes_on?: string | null
          phase_label?: string | null
          phase_start?: string | null
          picks_close_at?: string | null
          season_year: number
          status?: string
          title: string
          tour_code: string
          updated_at?: string
        }
        Update: {
          closes_on?: string | null
          phase_label?: string | null
          phase_start?: string | null
          picks_close_at?: string | null
          season_year?: number
          status?: string
          title?: string
          tour_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      tour_season_rankings: {
        Row: {
          country: string | null
          created_at: string | null
          id: string
          manual_player_id: string | null
          player_id: string | null
          player_name: string
          points: number | null
          position: number
          position_change: string | null
          scraped_at: string | null
          season_year: number
          tour_code: string
          tournaments_played: number | null
          updated_at: string | null
          wins: number | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string | null
          id?: string
          manual_player_id?: string | null
          player_id?: string | null
          player_name: string
          points?: number | null
          position: number
          position_change?: string | null
          scraped_at?: string | null
          season_year: number
          tour_code: string
          tournaments_played?: number | null
          updated_at?: string | null
          wins?: number | null
        }
        Update: {
          country?: string | null
          created_at?: string | null
          id?: string
          manual_player_id?: string | null
          player_id?: string | null
          player_name?: string
          points?: number | null
          position?: number
          position_change?: string | null
          scraped_at?: string | null
          season_year?: number
          tour_code?: string
          tournaments_played?: number | null
          updated_at?: string | null
          wins?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tour_season_rankings_manual_player_id_fkey"
            columns: ["manual_player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_season_rankings_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_season_rankings_snapshots: {
        Row: {
          country: string | null
          created_at: string
          player_id: string | null
          player_name: string
          points: number | null
          position: number
          season_year: number
          snapshot_date: string
          tour_code: string
          tournaments_played: number | null
          wins: number | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          player_id?: string | null
          player_name: string
          points?: number | null
          position: number
          season_year: number
          snapshot_date: string
          tour_code: string
          tournaments_played?: number | null
          wins?: number | null
        }
        Update: {
          country?: string | null
          created_at?: string
          player_id?: string | null
          player_name?: string
          points?: number | null
          position?: number
          season_year?: number
          snapshot_date?: string
          tour_code?: string
          tournaments_played?: number | null
          wins?: number | null
        }
        Relationships: []
      }
      tour_stakes: {
        Row: {
          after_position: number
          explainer: string | null
          featured: boolean
          foot: string | null
          id: string
          kicker: string | null
          line_label: string
          picks: boolean
          picks_title: string | null
          pill_label: string | null
          season_year: number
          settled_at: string | null
          side: string | null
          sort: number
          tour_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          after_position: number
          explainer?: string | null
          featured?: boolean
          foot?: string | null
          id?: string
          kicker?: string | null
          line_label: string
          picks?: boolean
          picks_title?: string | null
          pill_label?: string | null
          season_year: number
          settled_at?: string | null
          side?: string | null
          sort?: number
          tour_code: string
          updated_at?: string
        }
        Update: {
          after_position?: number
          explainer?: string | null
          featured?: boolean
          foot?: string | null
          id?: string
          kicker?: string | null
          line_label?: string
          picks?: boolean
          picks_title?: string | null
          pill_label?: string | null
          season_year?: number
          settled_at?: string | null
          side?: string | null
          sort?: number
          tour_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      tour_standings_snapshots: {
        Row: {
          player_id: string | null
          player_key: string
          points: number | null
          position: number
          season_year: number
          snapshot_date: string
          tour_code: string
        }
        ComputedFields: never
        Insert: {
          player_id?: string | null
          player_key: string
          points?: number | null
          position: number
          season_year: number
          snapshot_date: string
          tour_code: string
        }
        Update: {
          player_id?: string | null
          player_key?: string
          points?: number | null
          position?: number
          season_year?: number
          snapshot_date?: string
          tour_code?: string
        }
        Relationships: []
      }
      tour_stories: {
        Row: {
          body_blocks: NonNullable<Json>
          created_at: string
          headline: string
          id: string
          image_credit: string | null
          image_url: string | null
          kicker: string | null
          published_at: string | null
          slug: string
          source_text: string | null
          standfirst: string | null
          tour_slug: string | null
          tournament_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_blocks?: NonNullable<Json>
          created_at?: string
          headline: string
          id?: string
          image_credit?: string | null
          image_url?: string | null
          kicker?: string | null
          published_at?: string | null
          slug: string
          source_text?: string | null
          standfirst?: string | null
          tour_slug?: string | null
          tournament_id?: string | null
          updated_at?: string
        }
        Update: {
          body_blocks?: NonNullable<Json>
          created_at?: string
          headline?: string
          id?: string
          image_credit?: string | null
          image_url?: string | null
          kicker?: string | null
          published_at?: string | null
          slug?: string
          source_text?: string | null
          standfirst?: string | null
          tour_slug?: string | null
          tournament_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_stories_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "tour_stories_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_tee_alerts: {
        Row: {
          created_at: string
          fired_at: string | null
          round: number
          tournament_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fired_at?: string | null
          round: number
          tournament_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          fired_at?: string | null
          round?: number
          tournament_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_tee_alerts_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "tour_tee_alerts_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_tee_alerts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "tour_tee_alerts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "tour_tee_alerts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "tour_tee_alerts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_tee_alerts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_tee_alerts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      tourhub_event_enrichment: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          espn_event_id: string
          id: string
          provider: string
          tour: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          espn_event_id: string
          id?: string
          provider?: string
          tour: string
          year: number
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          espn_event_id?: string
          id?: string
          provider?: string
          tour?: string
          year?: number
        }
        Relationships: []
      }
      tourhub_event_mappings: {
        Row: {
          confidence: number
          created_at: string
          espn_event_id: string
          espn_name: string | null
          id: string
          last_verified_at: string | null
          livegolf_event_id: string | null
          match_method: string
          matched_at: string | null
          matched_by: string | null
          notes: string | null
          slashgolf_name: string | null
          slashgolf_tourn_id: string | null
          tour: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          confidence?: number
          created_at?: string
          espn_event_id: string
          espn_name?: string | null
          id?: string
          last_verified_at?: string | null
          livegolf_event_id?: string | null
          match_method?: string
          matched_at?: string | null
          matched_by?: string | null
          notes?: string | null
          slashgolf_name?: string | null
          slashgolf_tourn_id?: string | null
          tour: string
          updated_at?: string
          year: number
        }
        Update: {
          confidence?: number
          created_at?: string
          espn_event_id?: string
          espn_name?: string | null
          id?: string
          last_verified_at?: string | null
          livegolf_event_id?: string | null
          match_method?: string
          matched_at?: string | null
          matched_by?: string | null
          notes?: string | null
          slashgolf_name?: string | null
          slashgolf_tourn_id?: string | null
          tour?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      tourhub_events_deprecated: {
        Row: {
          course_name: string | null
          created_at: string
          end_date: string | null
          espn_event_id: string
          event_url: string | null
          id: string
          last_fetched_at: string
          location: string | null
          logo_url: string | null
          name: string
          start_date: string | null
          status: string
          tour: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_name?: string | null
          created_at?: string
          end_date?: string | null
          espn_event_id: string
          event_url?: string | null
          id?: string
          last_fetched_at?: string
          location?: string | null
          logo_url?: string | null
          name: string
          start_date?: string | null
          status?: string
          tour: string
          updated_at?: string
        }
        Update: {
          course_name?: string | null
          created_at?: string
          end_date?: string | null
          espn_event_id?: string
          event_url?: string | null
          id?: string
          last_fetched_at?: string
          location?: string | null
          logo_url?: string | null
          name?: string
          start_date?: string | null
          status?: string
          tour?: string
          updated_at?: string
        }
        Relationships: []
      }
      tourhub_leaderboard_snapshots: {
        Row: {
          espn_event_id: string
          fetched_at: string
          id: string
          payload: NonNullable<Json>
          provider: string
          round: number | null
          status: string | null
          tour: string
        }
        ComputedFields: never
        Insert: {
          espn_event_id: string
          fetched_at?: string
          id?: string
          payload: NonNullable<Json>
          provider?: string
          round?: number | null
          status?: string | null
          tour: string
        }
        Update: {
          espn_event_id?: string
          fetched_at?: string
          id?: string
          payload?: NonNullable<Json>
          provider?: string
          round?: number | null
          status?: string | null
          tour?: string
        }
        Relationships: []
      }
      tourhub_players_deprecated: {
        Row: {
          bio: string | null
          country: string | null
          created_at: string
          espn_athlete_id: string | null
          headshot_url: string | null
          id: string
          name: string | null
          payload: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          country?: string | null
          created_at?: string
          espn_athlete_id?: string | null
          headshot_url?: string | null
          id?: string
          name?: string | null
          payload?: Json | null
          updated_at?: string
        }
        Update: {
          bio?: string | null
          country?: string | null
          created_at?: string
          espn_athlete_id?: string | null
          headshot_url?: string | null
          id?: string
          name?: string | null
          payload?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      tournament_picks: {
        Row: {
          created_at: string
          id: string
          is_correct: boolean | null
          picked_at: string
          player_id: string | null
          player_name: string
          tournament_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_correct?: boolean | null
          picked_at?: string
          player_id?: string | null
          player_name: string
          tournament_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_correct?: boolean | null
          picked_at?: string
          player_id?: string | null
          player_name?: string
          tournament_id?: string
          user_id?: string
        }
        Relationships: []
      }
      tournament_result_meta: {
        Row: {
          course_image_url: string | null
          id: string
          injected_at: string
          podium_rows: NonNullable<Json>
          post_id: string
          stat_birdies: number | null
          stat_bogeys: number | null
          stat_driving_distance: number | null
          stat_eagles: number | null
          stat_fairways_pct: number | null
          stat_gir_pct: number | null
          stat_pars: number | null
          stat_putts: number | null
          tour_name: string
          tour_priority: number
          tour_slug: string
          tournament_id: string
          tournament_name: string
          venue_city: string | null
          venue_country: string | null
          venue_name: string | null
          winner_by: string | null
          winner_id: string | null
          winner_name: string
          winner_photo_url: string | null
          winner_score: number
          winner_score_display: string
        }
        ComputedFields: never
        Insert: {
          course_image_url?: string | null
          id?: string
          injected_at?: string
          podium_rows?: NonNullable<Json>
          post_id: string
          stat_birdies?: number | null
          stat_bogeys?: number | null
          stat_driving_distance?: number | null
          stat_eagles?: number | null
          stat_fairways_pct?: number | null
          stat_gir_pct?: number | null
          stat_pars?: number | null
          stat_putts?: number | null
          tour_name: string
          tour_priority?: number
          tour_slug: string
          tournament_id: string
          tournament_name: string
          venue_city?: string | null
          venue_country?: string | null
          venue_name?: string | null
          winner_by?: string | null
          winner_id?: string | null
          winner_name: string
          winner_photo_url?: string | null
          winner_score: number
          winner_score_display: string
        }
        Update: {
          course_image_url?: string | null
          id?: string
          injected_at?: string
          podium_rows?: NonNullable<Json>
          post_id?: string
          stat_birdies?: number | null
          stat_bogeys?: number | null
          stat_driving_distance?: number | null
          stat_eagles?: number | null
          stat_fairways_pct?: number | null
          stat_gir_pct?: number | null
          stat_pars?: number | null
          stat_putts?: number | null
          tour_name?: string
          tour_priority?: number
          tour_slug?: string
          tournament_id?: string
          tournament_name?: string
          venue_city?: string | null
          venue_country?: string | null
          venue_name?: string | null
          winner_by?: string | null
          winner_id?: string | null
          winner_name?: string
          winner_photo_url?: string | null
          winner_score?: number
          winner_score_display?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_result_meta_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_result_meta_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "tournament_result_meta_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "tournament_result_meta_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournament_course_resolution"
            referencedColumns: ["tournament_id"]
          },
          {
            foreignKeyName: "tournament_result_meta_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: true
            referencedRelation: "sr_tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      typing_indicators: {
        Row: {
          conversation_id: string | null
          id: string
          started_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          id?: string
          started_at?: string | null
          user_id?: string | null
        }
        Update: {
          conversation_id?: string | null
          id?: string
          started_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          achievement_type: string | null
          id: string
          source_context: Json | null
          unlocked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          achievement_type?: string | null
          id?: string
          source_context?: Json | null
          unlocked_at?: string | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          achievement_type?: string | null
          id?: string
          source_context?: Json | null
          unlocked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "user_achievements_view"
            referencedColumns: ["achievement_id"]
          },
        ]
      }
      user_badge_pins: {
        Row: {
          badge_id: string
          created_at: string
          id: string
          pinned_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          created_at?: string
          id?: string
          pinned_at?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          created_at?: string
          id?: string
          pinned_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badge_pins_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges: {
        Row: {
          badge_id: string
          created_at: string | null
          earned_at: string | null
          id: string
          is_notified: boolean | null
          progress_value: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          created_at?: string | null
          earned_at?: string | null
          id?: string
          is_notified?: boolean | null
          progress_value?: number | null
          user_id: string
        }
        Update: {
          badge_id?: string
          created_at?: string | null
          earned_at?: string | null
          id?: string
          is_notified?: boolean | null
          progress_value?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_bag: {
        Row: {
          brand: string
          created_at: string | null
          id: string
          image_url: string | null
          model: string | null
          notes: string | null
          type: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          brand: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          model?: string | null
          notes?: string | null
          type: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          brand?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          model?: string | null
          notes?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_bag_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_bag_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_bag_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_bag_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bag_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bag_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: []
      }
      user_challenge_progress: {
        Row: {
          challenge_id: string
          completed_at: string | null
          current_value: number | null
          id: string
          is_completed: boolean | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          completed_at?: string | null
          current_value?: number | null
          id?: string
          is_completed?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          challenge_id?: string
          completed_at?: string | null
          current_value?: number | null
          id?: string
          is_completed?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_challenge_progress_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_challenge_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_challenge_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_challenge_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_challenge_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_challenge_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_challenge_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_content_preferences: {
        Row: {
          course_id: string | null
          last_interaction_at: string
          post_id: string
          progress_seconds: number | null
          signal_type: string
          total_seconds: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          last_interaction_at?: string
          post_id: string
          progress_seconds?: number | null
          signal_type: string
          total_seconds?: number | null
          user_id: string
        }
        Update: {
          course_id?: string | null
          last_interaction_at?: string
          post_id?: string
          progress_seconds?: number | null
          signal_type?: string
          total_seconds?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_content_preferences_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_content_preferences_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "user_content_preferences_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      user_cosmetic_unlocks: {
        Row: {
          id: string
          item_id: string | null
          unlocked_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          item_id?: string | null
          unlocked_at?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          item_id?: string | null
          unlocked_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_cosmetic_unlocks_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "season_shop_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_cosmetic_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_cosmetic_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_cosmetic_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_cosmetic_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_cosmetic_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_cosmetic_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_course_personal_rank: {
        Row: {
          course_id: string
          personal_rank: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          personal_rank: number
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string
          personal_rank?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_course_personal_rank_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "user_course_personal_rank_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_course_personal_rank_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      user_course_tracker: {
        Row: {
          checked: boolean | null
          course_id: string | null
          created_at: string | null
          id: string
          played_date: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          checked?: boolean | null
          course_id?: string | null
          created_at?: string | null
          id?: string
          played_date?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          checked?: boolean | null
          course_id?: string | null
          created_at?: string | null
          id?: string
          played_date?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_course_tracker_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "user_course_tracker_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_course_tracker_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "user_course_tracker_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_course_tracker_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_course_tracker_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_course_tracker_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_course_tracker_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_course_tracker_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_courses: {
        Row: {
          course_id: string
          created_at: string
          id: string
          notes: string | null
          photo_url: string | null
          played: boolean | null
          played_date: string | null
          rating: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          notes?: string | null
          photo_url?: string | null
          played?: boolean | null
          played_date?: string | null
          rating?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          photo_url?: string | null
          played?: boolean | null
          played_date?: string | null
          rating?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "user_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      user_deletion_asset_manifest: {
        Row: {
          attempts: number
          completed_at: string | null
          created_at: string
          deletion_audit_id: string
          error: string | null
          id: string
          kind: string
          ref: string
          status: string
          target_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          deletion_audit_id: string
          error?: string | null
          id?: string
          kind: string
          ref: string
          status?: string
          target_user_id: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          deletion_audit_id?: string
          error?: string | null
          id?: string
          kind?: string
          ref?: string
          status?: string
          target_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_exploration_stats: {
        Row: {
          continent_list: string[] | null
          continents_played: number | null
          countries_played: number
          country_list: string[] | null
          id: string
          last_country_added_at: string | null
          last_region_completed_at: string | null
          region_list: string[] | null
          regions_completed: number
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          continent_list?: string[] | null
          continents_played?: number | null
          countries_played?: number
          country_list?: string[] | null
          id?: string
          last_country_added_at?: string | null
          last_region_completed_at?: string | null
          region_list?: string[] | null
          regions_completed?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          continent_list?: string[] | null
          continents_played?: number | null
          countries_played?: number
          country_list?: string[] | null
          id?: string
          last_country_added_at?: string | null
          last_region_completed_at?: string | null
          region_list?: string[] | null
          regions_completed?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_exploration_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_exploration_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_exploration_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_exploration_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_exploration_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_exploration_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_followed_colleges: {
        Row: {
          created_at: string
          id: string
          normalized_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          normalized_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          normalized_name?: string
          user_id?: string
        }
        Relationships: []
      }
      user_follows: {
        Row: {
          created_at: string
          follower_actor_id: string
          follower_actor_type: string
          follower_id: string
          following_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_actor_id: string
          follower_actor_type?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_actor_id?: string
          follower_actor_type?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_follows_follower_fk"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_follows_follower_fk"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_follows_follower_fk"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_follows_follower_fk"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_follows_follower_fk"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_follows_follower_fk"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_follows_following_fk"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_follows_following_fk"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_follows_following_fk"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_follows_following_fk"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_follows_following_fk"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_follows_following_fk"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_friends: {
        Row: {
          created_at: string
          friend_id: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          friend_id: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          friend_id?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_friends_friend_fk"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_friends_friend_fk"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_friends_friend_fk"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_friends_friend_fk"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_friends_friend_fk"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_friends_friend_fk"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_friends_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_friends_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_friends_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_friends_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_friends_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_friends_user_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_hall_of_fame: {
        Row: {
          all_time_countries_visited: number
          all_time_courses_logged: number
          id: string
          last_win_season_id: string | null
          podium_finishes: number
          seasons_won: number
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          all_time_countries_visited?: number
          all_time_courses_logged?: number
          id?: string
          last_win_season_id?: string | null
          podium_finishes?: number
          seasons_won?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          all_time_countries_visited?: number
          all_time_courses_logged?: number
          id?: string
          last_win_season_id?: string | null
          podium_finishes?: number
          seasons_won?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_hall_of_fame_last_win_season_id_fkey"
            columns: ["last_win_season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_hall_of_fame_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_hall_of_fame_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_hall_of_fame_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_hall_of_fame_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_hall_of_fame_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_hall_of_fame_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_handicap_history: {
        Row: {
          change_amount: number | null
          created_at: string
          handicap_value: number
          id: string
          previous_value: number | null
          recorded_at: string
          season_id: string | null
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          change_amount?: never
          created_at?: string
          handicap_value: number
          id?: string
          previous_value?: number | null
          recorded_at?: string
          season_id?: string | null
          source?: string
          user_id: string
        }
        Update: {
          change_amount?: never
          created_at?: string
          handicap_value?: number
          id?: string
          previous_value?: number | null
          recorded_at?: string
          season_id?: string | null
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_handicap_history_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_handicap_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_handicap_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_handicap_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_handicap_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_handicap_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_handicap_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_home_clubs: {
        Row: {
          business_id: string | null
          club_id: string
          created_at: string
          id: string
          user_profile_id: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          club_id: string
          created_at?: string
          id?: string
          user_profile_id: string
        }
        Update: {
          business_id?: string | null
          club_id?: string
          created_at?: string
          id?: string
          user_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_home_clubs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_home_clubs_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_home_clubs_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_home_clubs_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_home_clubs_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_home_clubs_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_home_clubs_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_home_clubs_user_profile_id_fkey"
            columns: ["user_profile_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_nearby_status: {
        Row: {
          created_at: string
          id: string
          is_hidden: boolean
          last_location_update: string | null
          last_seen_at: string | null
          lat: number | null
          lng: number | null
          location: unknown
          open_to_play: boolean | null
          open_to_play_active: boolean | null
          open_to_play_expires_at: string | null
          updated_at: string
          user_id: string
          visibility_mode: string | null
          visible_nearby: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_hidden?: boolean
          last_location_update?: string | null
          last_seen_at?: string | null
          lat?: number | null
          lng?: number | null
          location?: unknown
          open_to_play?: boolean | null
          open_to_play_active?: boolean | null
          open_to_play_expires_at?: string | null
          updated_at?: string
          user_id: string
          visibility_mode?: string | null
          visible_nearby?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          is_hidden?: boolean
          last_location_update?: string | null
          last_seen_at?: string | null
          lat?: number | null
          lng?: number | null
          location?: unknown
          open_to_play?: boolean | null
          open_to_play_active?: boolean | null
          open_to_play_expires_at?: string | null
          updated_at?: string
          user_id?: string
          visibility_mode?: string | null
          visible_nearby?: boolean
        }
        Relationships: []
      }
      user_pings: {
        Row: {
          created_at: string
          id: string
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          recipient_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      user_presence: {
        Row: {
          last_seen_at: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_seen_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          last_seen_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          actor_type: string | null
          additional_clubs_visibility: string
          auto_post_rounds: boolean
          background_image_url: string | null
          bag_visible: boolean | null
          bio: string | null
          business_bio: string | null
          business_category: string | null
          business_contact_email: string | null
          business_contact_phone: string | null
          business_location: string | null
          business_name: string | null
          business_type: Database["public"]["Enums"]["business_type"] | null
          business_website: string | null
          champions_visibility: string
          city: string
          coach_levels_public: boolean
          coach_results_public: boolean
          college_id: string | null
          college_normalized: string | null
          contact_person_name: string | null
          country: string
          cover_photo_url: string | null
          created_at: string | null
          creator_enabled_at: string | null
          deleted_at: string | null
          desktop_crop_height: number | null
          desktop_crop_width: number | null
          desktop_crop_x: number | null
          desktop_crop_y: number | null
          display_name: string | null
          eg_app_connected: boolean | null
          eg_handicap_index: number | null
          eg_recent_rounds: Json | null
          eg_visible: boolean | null
          email_confirmed: boolean
          featured_post_id: string | null
          first_name: string | null
          gam_launch_seen_at: string | null
          gender: string
          golfer_verified_at: string | null
          golfer_verified_by: string | null
          handicap_sync_interest: boolean | null
          handicap_sync_interest_at: string | null
          handicap_visibility: string
          has_completed_onboarding: boolean | null
          has_profile_video: boolean | null
          has_seen_creator_welcome: boolean | null
          has_seen_watch_longpress_tip: boolean
          header_photo_url: string | null
          hide_handicap_chip: boolean
          home_club: string | null
          home_club_business_id: string | null
          home_club_id: string | null
          home_club_pending_key: string | null
          home_club_pending_name: string | null
          home_club_visibility: string
          id: string
          instagram_handle: string
          is_business_verified: boolean | null
          is_creator: boolean
          is_official_club: boolean | null
          is_public: boolean | null
          is_staff_account: boolean
          is_suspended: boolean
          is_system_account: boolean
          is_test: boolean
          is_verified: boolean | null
          is_verified_business: boolean
          is_verified_golfer: boolean
          last_name: string | null
          last_notifications_seen_at: string | null
          last_rating_at: string | null
          last_seen_post_id: string | null
          last_today_view_at: string | null
          leaderboard_visibility: string
          location: string | null
          logo_url: string | null
          manual_handicap_index: number | null
          mini_card_crop_height: number | null
          mini_card_crop_width: number | null
          mini_card_crop_x: number | null
          mini_card_crop_y: number | null
          mobile_crop_height: number | null
          mobile_crop_width: number | null
          mobile_crop_x: number | null
          mobile_crop_y: number | null
          notification_preferences: Json | null
          peer_comparison_visible: boolean
          phone: string | null
          pinned_achievement_ids: string[] | null
          pinned_post_ids: string[] | null
          primary_club_id: string | null
          pro_ask_enabled: boolean
          pro_body: string | null
          pro_club: string | null
          pro_kind: string | null
          pro_player_id: string | null
          pro_tour: string | null
          pro_tour_code: string | null
          pro_verified_at: string | null
          profile_photo_url: string | null
          profile_type: string | null
          profile_video_thumbnail_url: string | null
          profile_video_url: string | null
          profile_video_visibility: string | null
          recent_activity_badges: Json | null
          show_achievements_public: boolean | null
          show_additional_home_clubs: boolean
          show_handicap: boolean
          show_in_exploration_leaderboards: boolean
          show_in_handicap_leaderboards: boolean
          show_tour_results: boolean
          social_links: Json | null
          suspended_at: string | null
          suspended_by: string | null
          suspended_until: string | null
          suspension_reason: string | null
          tiktok_handle: string
          top_ten_comments_privacy: string | null
          top_ten_visibility: string
          top100_visibility: string
          top100_visible: boolean | null
          tracker_visible: boolean | null
          twitter_handle: string
          updated_at: string | null
          user_type: Database["public"]["Enums"]["user_type"] | null
          username: string | null
          username_changed_at: string | null
          username_is_custom: boolean
          verification_notes: string | null
          verification_requested_at: string | null
          verification_reviewed_at: string | null
          verification_reviewed_by: string | null
          verification_status: string | null
          verified_business_at: string | null
          verified_business_notes: string | null
          website_url: string | null
          websites: string[] | null
          youtube_handle: string
        }
        ComputedFields: never
        Insert: {
          actor_type?: string | null
          additional_clubs_visibility?: string
          auto_post_rounds?: boolean
          background_image_url?: string | null
          bag_visible?: boolean | null
          bio?: string | null
          business_bio?: string | null
          business_category?: string | null
          business_contact_email?: string | null
          business_contact_phone?: string | null
          business_location?: string | null
          business_name?: string | null
          business_type?: Database["public"]["Enums"]["business_type"] | null
          business_website?: string | null
          champions_visibility?: string
          city?: string
          coach_levels_public?: boolean
          coach_results_public?: boolean
          college_id?: string | null
          college_normalized?: string | null
          contact_person_name?: string | null
          country?: string
          cover_photo_url?: string | null
          created_at?: string | null
          creator_enabled_at?: string | null
          deleted_at?: string | null
          desktop_crop_height?: number | null
          desktop_crop_width?: number | null
          desktop_crop_x?: number | null
          desktop_crop_y?: number | null
          display_name?: string | null
          eg_app_connected?: boolean | null
          eg_handicap_index?: number | null
          eg_recent_rounds?: Json | null
          eg_visible?: boolean | null
          email_confirmed?: boolean
          featured_post_id?: string | null
          first_name?: string | null
          gam_launch_seen_at?: string | null
          gender?: string
          golfer_verified_at?: string | null
          golfer_verified_by?: string | null
          handicap_sync_interest?: boolean | null
          handicap_sync_interest_at?: string | null
          handicap_visibility?: string
          has_completed_onboarding?: boolean | null
          has_profile_video?: boolean | null
          has_seen_creator_welcome?: boolean | null
          has_seen_watch_longpress_tip?: boolean
          header_photo_url?: string | null
          hide_handicap_chip?: boolean
          home_club?: string | null
          home_club_business_id?: string | null
          home_club_id?: string | null
          home_club_pending_key?: string | null
          home_club_pending_name?: string | null
          home_club_visibility?: string
          id: string
          instagram_handle?: string
          is_business_verified?: boolean | null
          is_creator?: boolean
          is_official_club?: boolean | null
          is_public?: boolean | null
          is_staff_account?: boolean
          is_suspended?: boolean
          is_system_account?: boolean
          is_test?: boolean
          is_verified?: boolean | null
          is_verified_business?: boolean
          is_verified_golfer?: boolean
          last_name?: string | null
          last_notifications_seen_at?: string | null
          last_rating_at?: string | null
          last_seen_post_id?: string | null
          last_today_view_at?: string | null
          leaderboard_visibility?: string
          location?: string | null
          logo_url?: string | null
          manual_handicap_index?: number | null
          mini_card_crop_height?: number | null
          mini_card_crop_width?: number | null
          mini_card_crop_x?: number | null
          mini_card_crop_y?: number | null
          mobile_crop_height?: number | null
          mobile_crop_width?: number | null
          mobile_crop_x?: number | null
          mobile_crop_y?: number | null
          notification_preferences?: Json | null
          peer_comparison_visible?: boolean
          phone?: string | null
          pinned_achievement_ids?: string[] | null
          pinned_post_ids?: string[] | null
          primary_club_id?: string | null
          pro_ask_enabled?: boolean
          pro_body?: string | null
          pro_club?: string | null
          pro_kind?: string | null
          pro_player_id?: string | null
          pro_tour?: string | null
          pro_tour_code?: string | null
          pro_verified_at?: string | null
          profile_photo_url?: string | null
          profile_type?: string | null
          profile_video_thumbnail_url?: string | null
          profile_video_url?: string | null
          profile_video_visibility?: string | null
          recent_activity_badges?: Json | null
          show_achievements_public?: boolean | null
          show_additional_home_clubs?: boolean
          show_handicap?: boolean
          show_in_exploration_leaderboards?: boolean
          show_in_handicap_leaderboards?: boolean
          show_tour_results?: boolean
          social_links?: Json | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_until?: string | null
          suspension_reason?: string | null
          tiktok_handle?: string
          top_ten_comments_privacy?: string | null
          top_ten_visibility?: string
          top100_visibility?: string
          top100_visible?: boolean | null
          tracker_visible?: boolean | null
          twitter_handle?: string
          updated_at?: string | null
          user_type?: Database["public"]["Enums"]["user_type"] | null
          username?: string | null
          username_changed_at?: string | null
          username_is_custom?: boolean
          verification_notes?: string | null
          verification_requested_at?: string | null
          verification_reviewed_at?: string | null
          verification_reviewed_by?: string | null
          verification_status?: string | null
          verified_business_at?: string | null
          verified_business_notes?: string | null
          website_url?: string | null
          websites?: string[] | null
          youtube_handle?: string
        }
        Update: {
          actor_type?: string | null
          additional_clubs_visibility?: string
          auto_post_rounds?: boolean
          background_image_url?: string | null
          bag_visible?: boolean | null
          bio?: string | null
          business_bio?: string | null
          business_category?: string | null
          business_contact_email?: string | null
          business_contact_phone?: string | null
          business_location?: string | null
          business_name?: string | null
          business_type?: Database["public"]["Enums"]["business_type"] | null
          business_website?: string | null
          champions_visibility?: string
          city?: string
          coach_levels_public?: boolean
          coach_results_public?: boolean
          college_id?: string | null
          college_normalized?: string | null
          contact_person_name?: string | null
          country?: string
          cover_photo_url?: string | null
          created_at?: string | null
          creator_enabled_at?: string | null
          deleted_at?: string | null
          desktop_crop_height?: number | null
          desktop_crop_width?: number | null
          desktop_crop_x?: number | null
          desktop_crop_y?: number | null
          display_name?: string | null
          eg_app_connected?: boolean | null
          eg_handicap_index?: number | null
          eg_recent_rounds?: Json | null
          eg_visible?: boolean | null
          email_confirmed?: boolean
          featured_post_id?: string | null
          first_name?: string | null
          gam_launch_seen_at?: string | null
          gender?: string
          golfer_verified_at?: string | null
          golfer_verified_by?: string | null
          handicap_sync_interest?: boolean | null
          handicap_sync_interest_at?: string | null
          handicap_visibility?: string
          has_completed_onboarding?: boolean | null
          has_profile_video?: boolean | null
          has_seen_creator_welcome?: boolean | null
          has_seen_watch_longpress_tip?: boolean
          header_photo_url?: string | null
          hide_handicap_chip?: boolean
          home_club?: string | null
          home_club_business_id?: string | null
          home_club_id?: string | null
          home_club_pending_key?: string | null
          home_club_pending_name?: string | null
          home_club_visibility?: string
          id?: string
          instagram_handle?: string
          is_business_verified?: boolean | null
          is_creator?: boolean
          is_official_club?: boolean | null
          is_public?: boolean | null
          is_staff_account?: boolean
          is_suspended?: boolean
          is_system_account?: boolean
          is_test?: boolean
          is_verified?: boolean | null
          is_verified_business?: boolean
          is_verified_golfer?: boolean
          last_name?: string | null
          last_notifications_seen_at?: string | null
          last_rating_at?: string | null
          last_seen_post_id?: string | null
          last_today_view_at?: string | null
          leaderboard_visibility?: string
          location?: string | null
          logo_url?: string | null
          manual_handicap_index?: number | null
          mini_card_crop_height?: number | null
          mini_card_crop_width?: number | null
          mini_card_crop_x?: number | null
          mini_card_crop_y?: number | null
          mobile_crop_height?: number | null
          mobile_crop_width?: number | null
          mobile_crop_x?: number | null
          mobile_crop_y?: number | null
          notification_preferences?: Json | null
          peer_comparison_visible?: boolean
          phone?: string | null
          pinned_achievement_ids?: string[] | null
          pinned_post_ids?: string[] | null
          primary_club_id?: string | null
          pro_ask_enabled?: boolean
          pro_body?: string | null
          pro_club?: string | null
          pro_kind?: string | null
          pro_player_id?: string | null
          pro_tour?: string | null
          pro_tour_code?: string | null
          pro_verified_at?: string | null
          profile_photo_url?: string | null
          profile_type?: string | null
          profile_video_thumbnail_url?: string | null
          profile_video_url?: string | null
          profile_video_visibility?: string | null
          recent_activity_badges?: Json | null
          show_achievements_public?: boolean | null
          show_additional_home_clubs?: boolean
          show_handicap?: boolean
          show_in_exploration_leaderboards?: boolean
          show_in_handicap_leaderboards?: boolean
          show_tour_results?: boolean
          social_links?: Json | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_until?: string | null
          suspension_reason?: string | null
          tiktok_handle?: string
          top_ten_comments_privacy?: string | null
          top_ten_visibility?: string
          top100_visibility?: string
          top100_visible?: boolean | null
          tracker_visible?: boolean | null
          twitter_handle?: string
          updated_at?: string | null
          user_type?: Database["public"]["Enums"]["user_type"] | null
          username?: string | null
          username_changed_at?: string | null
          username_is_custom?: boolean
          verification_notes?: string | null
          verification_requested_at?: string | null
          verification_reviewed_at?: string | null
          verification_reviewed_by?: string | null
          verification_status?: string | null
          verified_business_at?: string | null
          verified_business_notes?: string | null
          website_url?: string | null
          websites?: string[] | null
          youtube_handle?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_user_profiles_home_club"
            columns: ["home_club_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "fk_user_profiles_home_club"
            columns: ["home_club_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_user_profiles_home_club"
            columns: ["home_club_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "user_profiles_college_id_fkey"
            columns: ["college_id"]
            isOneToOne: false
            referencedRelation: "college_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_featured_post_id_fkey"
            columns: ["featured_post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_featured_post_id_fkey"
            columns: ["featured_post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "user_profiles_featured_post_id_fkey"
            columns: ["featured_post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "user_profiles_home_club_business_id_fkey"
            columns: ["home_club_business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_last_seen_post_id_fkey"
            columns: ["last_seen_post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_last_seen_post_id_fkey"
            columns: ["last_seen_post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "user_profiles_last_seen_post_id_fkey"
            columns: ["last_seen_post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "user_profiles_primary_club_id_fkey"
            columns: ["primary_club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_pro_player_id_fkey"
            columns: ["pro_player_id"]
            isOneToOne: false
            referencedRelation: "sr_players"
            referencedColumns: ["id"]
          },
        ]
      }
      user_push_devices: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          onesignal_external_id: string
          platform: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          onesignal_external_id: string
          platform: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          onesignal_external_id?: string
          platform?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_rank_snapshots: {
        Row: {
          courses_logged: number
          created_at: string | null
          division: string
          global_rank: number
          id: string
          region_slug: string | null
          regional_rank: number | null
          season_id: string
          snapshot_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          courses_logged: number
          created_at?: string | null
          division: string
          global_rank: number
          id?: string
          region_slug?: string | null
          regional_rank?: number | null
          season_id: string
          snapshot_date: string
          user_id: string
        }
        Update: {
          courses_logged?: number
          created_at?: string | null
          division?: string
          global_rank?: number
          id?: string
          region_slug?: string | null
          regional_rank?: number | null
          season_id?: string
          snapshot_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_rank_snapshots_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_rank_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_rank_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_rank_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_rank_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_rank_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_rank_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_relationships: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
          status?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
          status?: string
        }
        Relationships: []
      }
      user_rival_dismissals: {
        Row: {
          created_at: string
          id: string
          rival_friend_row_id: string | null
          rival_user_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          rival_friend_row_id?: string | null
          rival_user_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          rival_friend_row_id?: string | null
          rival_user_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_rival_overrides: {
        Row: {
          pinned_at: string
          rival_friend_row_id: string | null
          rival_user_id: string | null
          slot_index: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          pinned_at?: string
          rival_friend_row_id?: string | null
          rival_user_id?: string | null
          slot_index: number
          user_id: string
        }
        Update: {
          pinned_at?: string
          rival_friend_row_id?: string | null
          rival_user_id?: string | null
          slot_index?: number
          user_id?: string
        }
        Relationships: []
      }
      user_rivals: {
        Row: {
          created_at: string | null
          current_gap: number | null
          id: string
          is_active: boolean | null
          rival_id: string
          rival_type: string
          times_been_overtaken: number | null
          times_overtaken: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_gap?: number | null
          id?: string
          is_active?: boolean | null
          rival_id: string
          rival_type?: string
          times_been_overtaken?: number | null
          times_overtaken?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_gap?: number | null
          id?: string
          is_active?: boolean | null
          rival_id?: string
          rival_type?: string
          times_been_overtaken?: number | null
          times_overtaken?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_rivals_rival_id_fkey"
            columns: ["rival_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_rivals_rival_id_fkey"
            columns: ["rival_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_rivals_rival_id_fkey"
            columns: ["rival_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_rivals_rival_id_fkey"
            columns: ["rival_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_rivals_rival_id_fkey"
            columns: ["rival_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_rivals_rival_id_fkey"
            columns: ["rival_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_rivals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_season_currency: {
        Row: {
          balance: number | null
          lifetime_earned: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number | null
          lifetime_earned?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance?: number | null
          lifetime_earned?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_season_currency_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_season_currency_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_season_currency_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_season_currency_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_season_currency_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_season_currency_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_season_results: {
        Row: {
          badge_icon: string | null
          created_at: string | null
          final_rank: number
          final_xp: number
          id: string
          reward_tier: string
          season_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_icon?: string | null
          created_at?: string | null
          final_rank: number
          final_xp: number
          id?: string
          reward_tier: string
          season_id: string
          user_id: string
        }
        Update: {
          badge_icon?: string | null
          created_at?: string | null
          final_rank?: number
          final_xp?: number
          id?: string
          reward_tier?: string
          season_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_season_results_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "season_leaderboard_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "user_season_results_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_season_results_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "user_season_xp_view"
            referencedColumns: ["season_id"]
          },
        ]
      }
      user_season_stats: {
        Row: {
          active_streak_days: number | null
          best_rank: number | null
          courses_logged: number
          created_at: string | null
          current_division: string
          current_rank: number | null
          highest_division_reached: string
          id: string
          last_activity_at: string | null
          longest_streak_days: number | null
          promotion_count: number | null
          rank_at_season_end: number | null
          season_id: string
          streak_last_updated: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_streak_days?: number | null
          best_rank?: number | null
          courses_logged?: number
          created_at?: string | null
          current_division?: string
          current_rank?: number | null
          highest_division_reached?: string
          id?: string
          last_activity_at?: string | null
          longest_streak_days?: number | null
          promotion_count?: number | null
          rank_at_season_end?: number | null
          season_id: string
          streak_last_updated?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          active_streak_days?: number | null
          best_rank?: number | null
          courses_logged?: number
          created_at?: string | null
          current_division?: string
          current_rank?: number | null
          highest_division_reached?: string
          id?: string
          last_activity_at?: string | null
          longest_streak_days?: number | null
          promotion_count?: number | null
          rank_at_season_end?: number | null
          season_id?: string
          streak_last_updated?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_season_stats_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "championship_seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_season_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_season_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_season_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_season_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_season_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_season_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_seen_season_recaps: {
        Row: {
          season_id: string
          seen_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          season_id: string
          seen_at?: string | null
          user_id: string
        }
        Update: {
          season_id?: string
          seen_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_seen_season_recaps_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "season_leaderboard_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "user_seen_season_recaps_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_seen_season_recaps_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "user_season_xp_view"
            referencedColumns: ["season_id"]
          },
        ]
      }
      user_streaks: {
        Row: {
          created_at: string
          current_streak_months: number
          current_streak_start: string | null
          id: string
          last_activity_month: string | null
          longest_streak_end: string | null
          longest_streak_months: number
          longest_streak_start: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_streak_months?: number
          current_streak_start?: string | null
          id?: string
          last_activity_month?: string | null
          longest_streak_end?: string | null
          longest_streak_months?: number
          longest_streak_start?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_streak_months?: number
          current_streak_start?: string | null
          id?: string
          last_activity_month?: string | null
          longest_streak_end?: string | null
          longest_streak_months?: number
          longest_streak_start?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_suggestion_dismissals: {
        Row: {
          created_at: string
          dismissed_at: string
          dismissed_user_id: string
          expires_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dismissed_at?: string
          dismissed_user_id: string
          expires_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dismissed_at?: string
          dismissed_user_id?: string
          expires_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_surface_last_seen: {
        Row: {
          last_seen_at: string
          surface_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_seen_at?: string
          surface_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          last_seen_at?: string
          surface_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_top_ten_courses: {
        Row: {
          course_id: string
          created_at: string
          id: string
          is_pinned: boolean
          position: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          position: number
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_top_ten_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "user_top_ten_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_top_ten_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      user_top_ten_lists: {
        Row: {
          courses: NonNullable<Json>
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          courses?: NonNullable<Json>
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          courses?: NonNullable<Json>
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_top10_exclusions: {
        Row: {
          course_id: string
          created_at: string
          id: string
          position: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          position?: number | null
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          position?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_top10_exclusions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "user_top10_exclusions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_top10_exclusions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "user_top10_exclusions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "user_top10_exclusions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_top10_exclusions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_top10_exclusions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_top10_exclusions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_top10_exclusions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_top100_courses: {
        Row: {
          course_id: string
          created_at: string
          id: string
          played: boolean | null
          played_date: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          played?: boolean | null
          played_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          played?: boolean | null
          played_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_top100_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "user_top100_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_top100_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      user_xp_events: {
        Row: {
          amount: number
          created_at: string
          id: string
          metadata: Json | null
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          metadata?: Json | null
          reason: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          metadata?: Json | null
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      username_history: {
        Row: {
          changed_at: string
          old_username: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          old_username: string
          user_id: string
        }
        Update: {
          changed_at?: string
          old_username?: string
          user_id?: string
        }
        Relationships: []
      }
      verification_audit_log: {
        Row: {
          action: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          metadata: Json | null
          performed_by: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          metadata?: Json | null
          performed_by?: string | null
          reason?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          metadata?: Json | null
          performed_by?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      video_perf_rollups: {
        Row: {
          app_build: string | null
          count: number | null
          created_at: string
          device_class: string | null
          extra: Json | null
          flushed_at: string
          id: string
          is_debug: boolean
          kind: string | null
          p50: number | null
          p95: number | null
          page: string | null
          pass: number | null
          row_kind: string
          session_id: string
          slow: number | null
          superseded: number | null
          timeout: number | null
          worst: number | null
        }
        ComputedFields: never
        Insert: {
          app_build?: string | null
          count?: number | null
          created_at?: string
          device_class?: string | null
          extra?: Json | null
          flushed_at?: string
          id?: string
          is_debug?: boolean
          kind?: string | null
          p50?: number | null
          p95?: number | null
          page?: string | null
          pass?: number | null
          row_kind: string
          session_id: string
          slow?: number | null
          superseded?: number | null
          timeout?: number | null
          worst?: number | null
        }
        Update: {
          app_build?: string | null
          count?: number | null
          created_at?: string
          device_class?: string | null
          extra?: Json | null
          flushed_at?: string
          id?: string
          is_debug?: boolean
          kind?: string | null
          p50?: number | null
          p95?: number | null
          page?: string | null
          pass?: number | null
          row_kind?: string
          session_id?: string
          slow?: number | null
          superseded?: number | null
          timeout?: number | null
          worst?: number | null
        }
        Relationships: []
      }
      video_progress: {
        Row: {
          created_at: string
          duration_seconds: number | null
          id: string
          last_position_seconds: number
          post_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          last_position_seconds?: number
          post_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          last_position_seconds?: number
          post_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_progress_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_progress_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "review_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
          {
            foreignKeyName: "video_progress_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "round_post_like_count_drift"
            referencedColumns: ["post_id"]
          },
        ]
      }
      web_vitals: {
        Row: {
          id: string
          metric_name: string
          path: string | null
          rating: string | null
          recorded_at: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          metric_name: string
          path?: string | null
          rating?: string | null
          recorded_at?: string | null
          value: number
        }
        Update: {
          id?: string
          metric_name?: string
          path?: string | null
          rating?: string | null
          recorded_at?: string | null
          value?: number
        }
        Relationships: []
      }
      weekly_challenge_ladder: {
        Row: {
          created_at: string | null
          id: string
          points: number | null
          rank: number | null
          season_id: string
          updated_at: string | null
          user_id: string
          week_end: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          points?: number | null
          rank?: number | null
          season_id: string
          updated_at?: string | null
          user_id: string
          week_end: string
          week_start: string
        }
        Update: {
          created_at?: string | null
          id?: string
          points?: number | null
          rank?: number | null
          season_id?: string
          updated_at?: string | null
          user_id?: string
          week_end?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_challenge_ladder_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "season_leaderboard_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "weekly_challenge_ladder_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_challenge_ladder_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "user_season_xp_view"
            referencedColumns: ["season_id"]
          },
          {
            foreignKeyName: "weekly_challenge_ladder_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "weekly_challenge_ladder_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "weekly_challenge_ladder_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "weekly_challenge_ladder_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_challenge_ladder_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_challenge_ladder_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      welcome_messages: {
        Row: {
          conversation_id: string | null
          message_id: string | null
          push_queued: boolean
          sent_at: string
          user_id: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          message_id?: string | null
          push_queued?: boolean
          sent_at?: string
          user_id: string
          variant: string
        }
        Update: {
          conversation_id?: string | null
          message_id?: string | null
          push_queued?: boolean
          sent_at?: string
          user_id?: string
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "welcome_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "welcome_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "welcome_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "welcome_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "welcome_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "welcome_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      whs_ai_insights: {
        Row: {
          connection_id: string
          date_key: string | null
          friend_narrative: string
          generated_at: string
          generated_from_score_id: string | null
          rounds_pattern: string
          scoring_profile: string
          suited_courses: NonNullable<Json>
          test_courses: NonNullable<Json>
          trend_narrative: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          date_key?: string | null
          friend_narrative?: string
          generated_at?: string
          generated_from_score_id?: string | null
          rounds_pattern?: string
          scoring_profile: string
          suited_courses: NonNullable<Json>
          test_courses: NonNullable<Json>
          trend_narrative?: string
        }
        Update: {
          connection_id?: string
          date_key?: string | null
          friend_narrative?: string
          generated_at?: string
          generated_from_score_id?: string | null
          rounds_pattern?: string
          scoring_profile?: string
          suited_courses?: NonNullable<Json>
          test_courses?: NonNullable<Json>
          trend_narrative?: string
        }
        Relationships: [
          {
            foreignKeyName: "whs_ai_insights_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: true
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_ai_insights_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: true
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_ai_insights_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: true
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_ai_insights_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: true
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
          {
            foreignKeyName: "whs_ai_insights_generated_from_score_id_fkey"
            columns: ["generated_from_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "whs_ai_insights_generated_from_score_id_fkey"
            columns: ["generated_from_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      whs_ai_recommendation_history: {
        Row: {
          connection_id: string
          date_key: string
          generated_at: string
          recommended_ids: string[]
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          date_key: string
          generated_at?: string
          recommended_ids?: string[]
        }
        Update: {
          connection_id?: string
          date_key?: string
          generated_at?: string
          recommended_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "whs_ai_recommendation_history_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_ai_recommendation_history_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_ai_recommendation_history_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_ai_recommendation_history_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
        ]
      }
      whs_connect_attempts: {
        Row: {
          connection_id: string | null
          created_at: string
          duration_ms: number | null
          eg_status: number | null
          error_code: string | null
          failure_reason: string | null
          finished_at: string | null
          id: string
          outcome: string
          provider: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connection_id?: string | null
          created_at?: string
          duration_ms?: number | null
          eg_status?: number | null
          error_code?: string | null
          failure_reason?: string | null
          finished_at?: string | null
          id?: string
          outcome?: string
          provider?: string
          user_id: string
        }
        Update: {
          connection_id?: string | null
          created_at?: string
          duration_ms?: number | null
          eg_status?: number | null
          error_code?: string | null
          failure_reason?: string | null
          finished_at?: string | null
          id?: string
          outcome?: string
          provider?: string
          user_id?: string
        }
        Relationships: []
      }
      whs_connection_nudges: {
        Row: {
          id: string
          recipient_id: string
          sender_id: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          recipient_id: string
          sender_id: string
          sent_at?: string
        }
        Update: {
          id?: string
          recipient_id?: string
          sender_id?: string
          sent_at?: string
        }
        Relationships: []
      }
      whs_connections: {
        Row: {
          consecutive_failures: number
          created_at: string
          deleted_at: string | null
          id: string
          initial_sync_complete: boolean
          last_attempted_at: string | null
          last_sync_error: string | null
          last_sync_status: string | null
          last_synced_at: string | null
          membership_number: string
          next_sync_after: string | null
          passport_id: number
          provider: Database["public"]["Enums"]["whs_provider"]
          updated_at: string
          user_id: string
          vault_secret_id: string | null
        }
        ComputedFields: never
        Insert: {
          consecutive_failures?: number
          created_at?: string
          deleted_at?: string | null
          id?: string
          initial_sync_complete?: boolean
          last_attempted_at?: string | null
          last_sync_error?: string | null
          last_sync_status?: string | null
          last_synced_at?: string | null
          membership_number: string
          next_sync_after?: string | null
          passport_id: number
          provider?: Database["public"]["Enums"]["whs_provider"]
          updated_at?: string
          user_id: string
          vault_secret_id?: string | null
        }
        Update: {
          consecutive_failures?: number
          created_at?: string
          deleted_at?: string | null
          id?: string
          initial_sync_complete?: boolean
          last_attempted_at?: string | null
          last_sync_error?: string | null
          last_sync_status?: string | null
          last_synced_at?: string | null
          membership_number?: string
          next_sync_after?: string | null
          passport_id?: number
          provider?: Database["public"]["Enums"]["whs_provider"]
          updated_at?: string
          user_id?: string
          vault_secret_id?: string | null
        }
        Relationships: []
      }
      whs_country_to_golf_country: {
        Row: {
          golf_country_bucket: string
          golf_sub_country: string
          notes: string | null
          whs_country_code: string
        }
        ComputedFields: never
        Insert: {
          golf_country_bucket: string
          golf_sub_country: string
          notes?: string | null
          whs_country_code: string
        }
        Update: {
          golf_country_bucket?: string
          golf_sub_country?: string
          notes?: string | null
          whs_country_code?: string
        }
        Relationships: []
      }
      whs_course_aliases: {
        Row: {
          course_id: string
          id: string
          match_method: string
          resolved_at: string
          whs_name: string
          whs_name_norm: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          id?: string
          match_method: string
          resolved_at?: string
          whs_name: string
          whs_name_norm: string
        }
        Update: {
          course_id?: string
          id?: string
          match_method?: string
          resolved_at?: string
          whs_name?: string
          whs_name_norm?: string
        }
        Relationships: [
          {
            foreignKeyName: "whs_course_aliases_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "whs_course_aliases_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_course_aliases_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      whs_course_match_requests: {
        Row: {
          created_at: string
          golf_course_id: string
          id: string
          resolved_at: string | null
          status: string
          user_id: string
          whs_course_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          golf_course_id: string
          id?: string
          resolved_at?: string | null
          status?: string
          user_id: string
          whs_course_name?: string | null
        }
        Update: {
          created_at?: string
          golf_course_id?: string
          id?: string
          resolved_at?: string | null
          status?: string
          user_id?: string
          whs_course_name?: string | null
        }
        Relationships: []
      }
      whs_courses: {
        Row: {
          country_code: string | null
          country_name: string | null
          created_at: string
          id: string
          is_linked_to_multi_course_club: boolean
          last_seen_course_rating: number | null
          last_seen_marker_name: string | null
          last_seen_slope_rating: number | null
          name: string
          provider: Database["public"]["Enums"]["whs_provider"]
          updated_at: string
          upstream_course_id: number
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          country_name?: string | null
          created_at?: string
          id?: string
          is_linked_to_multi_course_club?: boolean
          last_seen_course_rating?: number | null
          last_seen_marker_name?: string | null
          last_seen_slope_rating?: number | null
          name: string
          provider: Database["public"]["Enums"]["whs_provider"]
          updated_at?: string
          upstream_course_id: number
        }
        Update: {
          country_code?: string | null
          country_name?: string | null
          created_at?: string
          id?: string
          is_linked_to_multi_course_club?: boolean
          last_seen_course_rating?: number | null
          last_seen_marker_name?: string | null
          last_seen_slope_rating?: number | null
          name?: string
          provider?: Database["public"]["Enums"]["whs_provider"]
          updated_at?: string
          upstream_course_id?: number
        }
        Relationships: []
      }
      whs_friend_handicap_snapshots: {
        Row: {
          created_at: string
          friend_passport_id: number
          handicap_index: number | null
          snapshot_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          friend_passport_id: number
          handicap_index?: number | null
          snapshot_date: string
        }
        Update: {
          created_at?: string
          friend_passport_id?: number
          handicap_index?: number | null
          snapshot_date?: string
        }
        Relationships: []
      }
      whs_friend_leaderboard_snapshots: {
        Row: {
          created_at: string
          friend_row_id: string
          handicap_index: number | null
          is_self: boolean
          is_stale: boolean
          rank: number
          snapshot_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          friend_row_id: string
          handicap_index?: number | null
          is_self?: boolean
          is_stale?: boolean
          rank: number
          snapshot_date: string
          user_id: string
        }
        Update: {
          created_at?: string
          friend_row_id?: string
          handicap_index?: number | null
          is_self?: boolean
          is_stale?: boolean
          rank?: number
          snapshot_date?: string
          user_id?: string
        }
        Relationships: []
      }
      whs_friends: {
        Row: {
          connection_id: string
          first_seen_at: string
          friend_gender: string | null
          friend_handicap_index: number | null
          friend_home_club: string | null
          friend_name: string
          friend_passport_id: number
          friend_privacy_mode: string | null
          friend_thumbnail_url: string | null
          id: string
          last_round_adjusted_gross: number | null
          last_round_course_name: string | null
          last_round_played_at: string | null
          last_seen_at: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          first_seen_at?: string
          friend_gender?: string | null
          friend_handicap_index?: number | null
          friend_home_club?: string | null
          friend_name: string
          friend_passport_id: number
          friend_privacy_mode?: string | null
          friend_thumbnail_url?: string | null
          id?: string
          last_round_adjusted_gross?: number | null
          last_round_course_name?: string | null
          last_round_played_at?: string | null
          last_seen_at?: string
        }
        Update: {
          connection_id?: string
          first_seen_at?: string
          friend_gender?: string | null
          friend_handicap_index?: number | null
          friend_home_club?: string | null
          friend_name?: string
          friend_passport_id?: number
          friend_privacy_mode?: string | null
          friend_thumbnail_url?: string | null
          id?: string
          last_round_adjusted_gross?: number | null
          last_round_course_name?: string | null
          last_round_played_at?: string | null
          last_seen_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whs_friends_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_friends_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_friends_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_friends_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
        ]
      }
      whs_handicap_snapshots: {
        Row: {
          connection_id: string
          handicap_index: number
          id: number
          observed_at: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          handicap_index: number
          id?: number
          observed_at?: string
        }
        Update: {
          connection_id?: string
          handicap_index?: number
          id?: number
          observed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whs_handicap_snapshots_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_handicap_snapshots_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_handicap_snapshots_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_handicap_snapshots_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
        ]
      }
      whs_invite_completions: {
        Row: {
          completed_at: string
          id: string
          invite_id: string
          invitee_passport_id: number
          invitee_user_id: string
          inviter_user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          invite_id: string
          invitee_passport_id: number
          invitee_user_id: string
          inviter_user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          invite_id?: string
          invitee_passport_id?: number
          invitee_user_id?: string
          inviter_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whs_invite_completions_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: true
            referencedRelation: "whs_invite_status"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_invite_completions_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: true
            referencedRelation: "whs_invites"
            referencedColumns: ["id"]
          },
        ]
      }
      whs_invites: {
        Row: {
          created_at: string
          id: string
          invite_code: string
          invitee_home_club: string | null
          invitee_name: string
          invitee_passport_id: number
          inviter_connection_id: string
          inviter_user_id: string
          redeemed_at: string | null
          redeemed_by_user_id: string | null
          sent_at: string
          share_method: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invite_code: string
          invitee_home_club?: string | null
          invitee_name: string
          invitee_passport_id: number
          inviter_connection_id: string
          inviter_user_id: string
          redeemed_at?: string | null
          redeemed_by_user_id?: string | null
          sent_at?: string
          share_method?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          invite_code?: string
          invitee_home_club?: string | null
          invitee_name?: string
          invitee_passport_id?: number
          inviter_connection_id?: string
          inviter_user_id?: string
          redeemed_at?: string | null
          redeemed_by_user_id?: string | null
          sent_at?: string
          share_method?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whs_invites_inviter_connection_id_fkey"
            columns: ["inviter_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_invites_inviter_connection_id_fkey"
            columns: ["inviter_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_invites_inviter_connection_id_fkey"
            columns: ["inviter_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_invites_inviter_connection_id_fkey"
            columns: ["inviter_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
        ]
      }
      whs_score_holes: {
        Row: {
          actual_gross: number | null
          adjusted_gross: number | null
          distance_yards: number | null
          hole_alias: string | null
          hole_no: number
          id: number
          par: number
          played: boolean
          score_id: string
          stroke_index: number | null
          strokes_allowed: number
        }
        ComputedFields: never
        Insert: {
          actual_gross?: number | null
          adjusted_gross?: number | null
          distance_yards?: number | null
          hole_alias?: string | null
          hole_no: number
          id?: number
          par: number
          played?: boolean
          score_id: string
          stroke_index?: number | null
          strokes_allowed?: number
        }
        Update: {
          actual_gross?: number | null
          adjusted_gross?: number | null
          distance_yards?: number | null
          hole_alias?: string | null
          hole_no?: number
          id?: number
          par?: number
          played?: boolean
          score_id?: string
          stroke_index?: number | null
          strokes_allowed?: number
        }
        Relationships: [
          {
            foreignKeyName: "whs_score_holes_score_id_fkey"
            columns: ["score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "whs_score_holes_score_id_fkey"
            columns: ["score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      whs_scores: {
        Row: {
          actual_gross: number | null
          adjusted_gross: number | null
          all_holes_attempted: boolean
          capture_date: string | null
          connection_id: string
          course_handicap: number | null
          course_id: string | null
          course_rating: number | null
          created_at: string
          evaluator_version_last: number
          handicap_differential: number | null
          handicap_index_at_time: number | null
          hole_by_hole_fetched: boolean
          id: string
          is_competition_score: boolean
          is_considered: boolean
          is_counter: boolean
          is_eligible_for_handicapping: boolean
          is_nine_hole: boolean
          is_penalty_score: boolean
          marker_name: string | null
          pcc: number | null
          permalink_url: string | null
          play_date: string
          raw_holes_payload: Json | null
          raw_payload: Json | null
          released_at: string | null
          slope_rating: number | null
          stableford_points: number | null
          total_holes: number
          updated_at: string
          upstream_score_id: number | null
          whs_score_uid: string | null
        }
        ComputedFields: never
        Insert: {
          actual_gross?: number | null
          adjusted_gross?: number | null
          all_holes_attempted?: boolean
          capture_date?: string | null
          connection_id: string
          course_handicap?: number | null
          course_id?: string | null
          course_rating?: number | null
          created_at?: string
          evaluator_version_last?: number
          handicap_differential?: number | null
          handicap_index_at_time?: number | null
          hole_by_hole_fetched?: boolean
          id?: string
          is_competition_score?: boolean
          is_considered?: boolean
          is_counter?: boolean
          is_eligible_for_handicapping?: boolean
          is_nine_hole?: boolean
          is_penalty_score?: boolean
          marker_name?: string | null
          pcc?: number | null
          permalink_url?: string | null
          play_date: string
          raw_holes_payload?: Json | null
          raw_payload?: Json | null
          released_at?: string | null
          slope_rating?: number | null
          stableford_points?: number | null
          total_holes: number
          updated_at?: string
          upstream_score_id?: number | null
          whs_score_uid?: string | null
        }
        Update: {
          actual_gross?: number | null
          adjusted_gross?: number | null
          all_holes_attempted?: boolean
          capture_date?: string | null
          connection_id?: string
          course_handicap?: number | null
          course_id?: string | null
          course_rating?: number | null
          created_at?: string
          evaluator_version_last?: number
          handicap_differential?: number | null
          handicap_index_at_time?: number | null
          hole_by_hole_fetched?: boolean
          id?: string
          is_competition_score?: boolean
          is_considered?: boolean
          is_counter?: boolean
          is_eligible_for_handicapping?: boolean
          is_nine_hole?: boolean
          is_penalty_score?: boolean
          marker_name?: string | null
          pcc?: number | null
          permalink_url?: string | null
          play_date?: string
          raw_holes_payload?: Json | null
          raw_payload?: Json | null
          released_at?: string | null
          slope_rating?: number | null
          stableford_points?: number | null
          total_holes?: number
          updated_at?: string
          upstream_score_id?: number | null
          whs_score_uid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whs_scores_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_scores_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_scores_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_scores_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
          {
            foreignKeyName: "whs_scores_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "whs_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      whs_sync_config: {
        Row: {
          claim_batch: number
          concurrency: number
          drain_window_minutes: number
          id: boolean
          max_attempts: number
          quiet_start_hour: number
          release_hour: number
          stale_after_minutes: number
          updated_at: string
          window_open_hour: number
        }
        ComputedFields: never
        Insert: {
          claim_batch?: number
          concurrency?: number
          drain_window_minutes?: number
          id?: boolean
          max_attempts?: number
          quiet_start_hour?: number
          release_hour?: number
          stale_after_minutes?: number
          updated_at?: string
          window_open_hour?: number
        }
        Update: {
          claim_batch?: number
          concurrency?: number
          drain_window_minutes?: number
          id?: boolean
          max_attempts?: number
          quiet_start_hour?: number
          release_hour?: number
          stale_after_minutes?: number
          updated_at?: string
          window_open_hour?: number
        }
        Relationships: []
      }
      whs_sync_queue: {
        Row: {
          attempts: number
          claim_token: string | null
          claimed_at: string | null
          completed_at: string | null
          connection_id: string
          enqueued_at: string
          failed_at: string | null
          handicap_index_pending: number | null
          id: number
          last_error: string | null
          released_at: string | null
          rounds_new: number
          run_date: string
          run_hour: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          claim_token?: string | null
          claimed_at?: string | null
          completed_at?: string | null
          connection_id: string
          enqueued_at?: string
          failed_at?: string | null
          handicap_index_pending?: number | null
          id?: never
          last_error?: string | null
          released_at?: string | null
          rounds_new?: number
          run_date: string
          run_hour: number
          user_id: string
        }
        Update: {
          attempts?: number
          claim_token?: string | null
          claimed_at?: string | null
          completed_at?: string | null
          connection_id?: string
          enqueued_at?: string
          failed_at?: string | null
          handicap_index_pending?: number | null
          id?: never
          last_error?: string | null
          released_at?: string | null
          rounds_new?: number
          run_date?: string
          run_hour?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whs_sync_queue_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_sync_queue_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_sync_queue_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_sync_queue_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
        ]
      }
      whs_to_golf_course_map: {
        Row: {
          echo_agreement_count: number | null
          echo_attempted_at: string | null
          echo_reasoning: string | null
          echo_suggested_golf_course_id: string | null
          golf_course_id: string | null
          match_confidence: number
          match_method: string
          matched_at: string
          notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          whs_course_id: string
        }
        ComputedFields: never
        Insert: {
          echo_agreement_count?: number | null
          echo_attempted_at?: string | null
          echo_reasoning?: string | null
          echo_suggested_golf_course_id?: string | null
          golf_course_id?: string | null
          match_confidence?: number
          match_method?: string
          matched_at?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          whs_course_id: string
        }
        Update: {
          echo_agreement_count?: number | null
          echo_attempted_at?: string | null
          echo_reasoning?: string | null
          echo_suggested_golf_course_id?: string | null
          golf_course_id?: string | null
          match_confidence?: number
          match_method?: string
          matched_at?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          whs_course_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whs_to_golf_course_map_echo_suggested_golf_course_id_fkey"
            columns: ["echo_suggested_golf_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_echo_suggested_golf_course_id_fkey"
            columns: ["echo_suggested_golf_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_echo_suggested_golf_course_id_fkey"
            columns: ["echo_suggested_golf_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_golf_course_id_fkey"
            columns: ["golf_course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "whs_to_golf_course_map_whs_course_id_fkey"
            columns: ["whs_course_id"]
            isOneToOne: true
            referencedRelation: "whs_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      whs_unmatched_courses: {
        Row: {
          echo_suggestion: string | null
          first_seen_at: string
          last_attempt_at: string
          last_tier_tried: string | null
          member_count: number
          resolved_at: string | null
          round_count: number
          status: string
          whs_course_id: string
          whs_course_name: string | null
        }
        ComputedFields: never
        Insert: {
          echo_suggestion?: string | null
          first_seen_at?: string
          last_attempt_at?: string
          last_tier_tried?: string | null
          member_count?: number
          resolved_at?: string | null
          round_count?: number
          status?: string
          whs_course_id: string
          whs_course_name?: string | null
        }
        Update: {
          echo_suggestion?: string | null
          first_seen_at?: string
          last_attempt_at?: string
          last_tier_tried?: string | null
          member_count?: number
          resolved_at?: string | null
          round_count?: number
          status?: string
          whs_course_id?: string
          whs_course_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whs_unmatched_courses_whs_course_id_fkey"
            columns: ["whs_course_id"]
            isOneToOne: true
            referencedRelation: "whs_courses"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      admin_audit_feed: {
        Row: {
          action: string | null
          actor_id: string | null
          created_at: string | null
          details: Json | null
          id: string | null
          ip_address: string | null
          source: string | null
          status: string | null
          target_email: string | null
          target_user_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      business_profile_daily_insights: {
        Row: {
          business_profile_id: string | null
          click_outs: number | null
          day: string | null
          directory_impressions: number | null
          mentions: number | null
          message_clicks: number | null
          post_engagements: number | null
          post_views: number | null
          profile_views: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_profile_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_profile_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_profile_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_profile_events_business_id_fkey"
            columns: ["business_profile_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      course_pooling_watch: {
        Row: {
          cr_spread: number | null
          detail: string | null
          golf_course_id: string | null
          page: string | null
          rounds_total: number | null
          whs_courses: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      course_rating_aggregates: {
        Row: {
          avg_clubhouse_score: number | null
          avg_condition_score: number | null
          avg_design_score: number | null
          avg_facilities_score: number | null
          avg_overall_score: number | null
          course_id: string | null
          review_count: number | null
          text_review_count: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      course_rating_stats: {
        Row: {
          average_rating: number | null
          course_id: string | null
          total_ratings: number | null
          total_reviews: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      cron_job_health: {
        Row: {
          active: boolean | null
          failed_24h: number | null
          jobid: number | null
          jobname: string | null
          last_message: string | null
          last_run_at: string | null
          last_status: string | null
          last_success_at: string | null
          ok_24h: number | null
          schedule: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      explore_moments: {
        Row: {
          aspect_ratio: number | null
          course_id: string | null
          course_name: string | null
          created_at: string | null
          display_order: number | null
          duration_seconds: number | null
          likes_count: number | null
          media_type: string | null
          media_url: string | null
          moment_id: string | null
          region_key: string | null
          source_id: string | null
          source_type: string | null
          stream_id: string | null
          thumbnail_url: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      featured_creators: {
        Row: {
          actor_id: string | null
          actor_type: string | null
          added_at: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      gam_course_legends_view: {
        Row: {
          attained_at: string | null
          category: string | null
          course_id: string | null
          course_name: string | null
          course_thumbnail: string | null
          id: string | null
          is_current: boolean | null
          rank: number | null
          trigger_whs_score_id: string | null
          updated_at: string | null
          user_display_name: string | null
          user_hcp: number | null
          user_home_club: string | null
          user_id: string | null
          user_photo_url: string | null
          value: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "gam_course_legends_trigger_whs_score_id_fkey"
            columns: ["trigger_whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "gam_course_legends_trigger_whs_score_id_fkey"
            columns: ["trigger_whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      gam_friend_handicap_leaderboard_view: {
        Row: {
          badges_earned: number | null
          eg_app_connected: boolean | null
          eg_handicap_index: number | null
          home_club: string | null
          legend_titles: number | null
          lifetime_birdies: number | null
          lifetime_eagles: number | null
          lifetime_holes_in_one: number | null
          lifetime_rounds: number | null
          lifetime_sub_80s: number | null
          profile_photo_url: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      gam_rivalry_results_flat_view: {
        Row: {
          course_id: string | null
          course_name: string | null
          gross_outcome: string | null
          play_date: string | null
          rival_gross: number | null
          rival_score_id: string | null
          rival_stableford: number | null
          rival_user_id: string | null
          slot_index: number | null
          slot_kind: string | null
          stableford_outcome: string | null
          user_gross: number | null
          user_id: string | null
          user_score_id: string | null
          user_stableford: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      gam_round_net: {
        Row: {
          course_handicap: number | null
          course_id: string | null
          gross_score: number | null
          net_score: number | null
          play_date: string | null
          user_id: string | null
          whs_score_id: string | null
        }
        ComputedFields: never
        Insert: {
          course_handicap?: never
          course_id?: string | null
          gross_score?: number | null
          net_score?: never
          play_date?: string | null
          user_id?: string | null
          whs_score_id?: string | null
        }
        Update: {
          course_handicap?: never
          course_id?: string | null
          gross_score?: number | null
          net_score?: never
          play_date?: string | null
          user_id?: string | null
          whs_score_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_round_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_round_stats_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: true
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "gam_round_stats_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: true
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      gam_user_course_record_view: {
        Row: {
          course_id: string | null
          course_name: string | null
          legend_titles: number | null
          podium_positions: number | null
          rank_best_score_diff: number | null
          rank_best_stableford_90d: number | null
          rank_lowest_gross: number | null
          rank_most_birdies_90d: number | null
          rank_most_rounds_90d: number | null
          top_10_positions: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gam_course_legends_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      geography_columns: {
        Row: {
          coord_dimension: number | null
          f_geography_column: unknown
          f_table_catalog: unknown
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      geometry_columns: {
        Row: {
          coord_dimension: number | null
          f_geometry_column: unknown
          f_table_catalog: string | null
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Update: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          actor_id: string | null
          actor_type: string | null
          content: string | null
          created_at: string | null
          id: string | null
          is_edited: boolean | null
          media_type: string | null
          media_url: string | null
          parent_comment_id: string | null
          post_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_type?: string | null
          content?: string | null
          created_at?: string | null
          id?: string | null
          is_edited?: boolean | null
          media_type?: string | null
          media_url?: string | null
          parent_comment_id?: string | null
          post_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_type?: string | null
          content?: string | null
          created_at?: string | null
          id?: string | null
          is_edited?: boolean | null
          media_type?: string | null
          media_url?: string | null
          parent_comment_id?: string | null
          post_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_v2_parent_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "comments_v2"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_v2_parent_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      pro_tour_course_events: {
        Row: {
          course_id: string | null
          event_name: string | null
          finish: string | null
          played_on: string | null
          source: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_golfer_blurbs: {
        Row: {
          handicap: number | null
          home_club: string | null
          user_id: string | null
          visible_handicap: number | null
        }
        ComputedFields: never
        Insert: {
          handicap?: number | null
          home_club?: string | null
          user_id?: string | null
          visible_handicap?: never
        }
        Update: {
          handicap?: number | null
          home_club?: string | null
          user_id?: string | null
          visible_handicap?: never
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          actor_type: string | null
          background_image_url: string | null
          bio: string | null
          city: string | null
          college_id: string | null
          country: string | null
          cover_photo_url: string | null
          created_at: string | null
          display_name: string | null
          eg_handicap_index: number | null
          first_name: string | null
          header_photo_url: string | null
          home_club: string | null
          home_club_business_id: string | null
          home_club_id: string | null
          id: string | null
          instagram_handle: string | null
          is_business_verified: boolean | null
          is_official_club: boolean | null
          is_public: boolean | null
          is_verified: boolean | null
          is_verified_business: boolean | null
          is_verified_golfer: boolean | null
          last_name: string | null
          manual_handicap_index: number | null
          primary_club_id: string | null
          profile_photo_url: string | null
          profile_type: string | null
          profile_video_thumbnail_url: string | null
          profile_video_url: string | null
          social_links: Json | null
          tiktok_handle: string | null
          twitter_handle: string | null
          user_type: Database["public"]["Enums"]["user_type"] | null
          username: string | null
          website_url: string | null
          websites: string[] | null
          youtube_handle: string | null
        }
        ComputedFields: never
        Insert: {
          actor_type?: string | null
          background_image_url?: string | null
          bio?: string | null
          city?: string | null
          college_id?: string | null
          country?: string | null
          cover_photo_url?: string | null
          created_at?: string | null
          display_name?: string | null
          eg_handicap_index?: never
          first_name?: string | null
          header_photo_url?: string | null
          home_club?: string | null
          home_club_business_id?: string | null
          home_club_id?: string | null
          id?: string | null
          instagram_handle?: string | null
          is_business_verified?: boolean | null
          is_official_club?: boolean | null
          is_public?: boolean | null
          is_verified?: boolean | null
          is_verified_business?: boolean | null
          is_verified_golfer?: boolean | null
          last_name?: string | null
          manual_handicap_index?: never
          primary_club_id?: string | null
          profile_photo_url?: string | null
          profile_type?: string | null
          profile_video_thumbnail_url?: string | null
          profile_video_url?: string | null
          social_links?: Json | null
          tiktok_handle?: string | null
          twitter_handle?: string | null
          user_type?: Database["public"]["Enums"]["user_type"] | null
          username?: string | null
          website_url?: string | null
          websites?: string[] | null
          youtube_handle?: string | null
        }
        Update: {
          actor_type?: string | null
          background_image_url?: string | null
          bio?: string | null
          city?: string | null
          college_id?: string | null
          country?: string | null
          cover_photo_url?: string | null
          created_at?: string | null
          display_name?: string | null
          eg_handicap_index?: never
          first_name?: string | null
          header_photo_url?: string | null
          home_club?: string | null
          home_club_business_id?: string | null
          home_club_id?: string | null
          id?: string | null
          instagram_handle?: string | null
          is_business_verified?: boolean | null
          is_official_club?: boolean | null
          is_public?: boolean | null
          is_verified?: boolean | null
          is_verified_business?: boolean | null
          is_verified_golfer?: boolean | null
          last_name?: string | null
          manual_handicap_index?: never
          primary_club_id?: string | null
          profile_photo_url?: string | null
          profile_type?: string | null
          profile_video_thumbnail_url?: string | null
          profile_video_url?: string | null
          social_links?: Json | null
          tiktok_handle?: string | null
          twitter_handle?: string | null
          user_type?: Database["public"]["Enums"]["user_type"] | null
          username?: string | null
          website_url?: string | null
          websites?: string[] | null
          youtube_handle?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_user_profiles_home_club"
            columns: ["home_club_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "fk_user_profiles_home_club"
            columns: ["home_club_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_user_profiles_home_club"
            columns: ["home_club_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "user_profiles_college_id_fkey"
            columns: ["college_id"]
            isOneToOne: false
            referencedRelation: "college_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_home_club_business_id_fkey"
            columns: ["home_club_business_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_primary_club_id_fkey"
            columns: ["primary_club_id"]
            isOneToOne: false
            referencedRelation: "golf_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      review_post_like_count_drift: {
        Row: {
          business_post_like_count: number | null
          content_reaction_count: number | null
          expected_like_count: number | null
          post_id: string | null
          source_review_id: string | null
          stored_like_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "posts_source_review_id_fkey"
            columns: ["source_review_id"]
            isOneToOne: false
            referencedRelation: "course_ratings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      round_post_like_count_drift: {
        Row: {
          business_post_like_count: number | null
          content_reaction_count: number | null
          expected_like_count: number | null
          post_id: string | null
          stored_like_count: number | null
          user_id: string | null
          whs_score_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_profile_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "posts_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_course_bests"
            referencedColumns: ["best_score_id"]
          },
          {
            foreignKeyName: "posts_whs_score_id_fkey"
            columns: ["whs_score_id"]
            isOneToOne: false
            referencedRelation: "whs_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      season_leaderboard_view: {
        Row: {
          season_id: string | null
          season_name: string | null
          season_rank: number | null
          season_slug: string | null
          total_xp: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      sr_tournament_course_resolution: {
        Row: {
          golf_course_id: string | null
          resolution: string | null
          tournament_id: string | null
          venue_course_name: string | null
          venue_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      stat_browse_base: {
        Row: {
          all_rounds: number | null
          avg_to_par: number | null
          community_rating: number | null
          country: string | null
          course_id: string | null
          course_record: number | null
          global_rank: number | null
          image_url: string | null
          members: number | null
          name: string | null
          open_crowns: number | null
          played_members: number | null
          region: string | null
          regional_rank: number | null
          review_count: number | null
          rounds: number | null
          sub_country: string | null
          tee_label: string | null
          total_yards: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      tourhub_leaderboard_latest: {
        Row: {
          espn_event_id: string | null
          fetched_at: string | null
          payload: Json | null
          round: number | null
          status: string | null
          tour: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      user_achievements_view: {
        Row: {
          achievement_id: string | null
          category: string | null
          code: string | null
          description: string | null
          icon_key: string | null
          is_unlocked: boolean | null
          name: string | null
          points: number | null
          sort_order: number | null
          source_context: Json | null
          unlocked_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      user_course_activity: {
        Row: {
          course_id: string | null
          edited_at: string | null
          first_activity_at: string | null
          has_played: boolean | null
          has_rating: boolean | null
          has_review: boolean | null
          played_at: string | null
          rating_value: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      user_friend_pairs: {
        Row: {
          u1: string | null
          u2: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      user_season_xp_view: {
        Row: {
          season_id: string | null
          season_name: string | null
          season_slug: string | null
          total_xp: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      user_top_ten_courses_view: {
        Row: {
          country: string | null
          course_id: string | null
          created_at: string | null
          global_rank: number | null
          id: string | null
          name: string | null
          position: number | null
          region: string | null
          regional_rank: number | null
          sub_country: string | null
          thumbnail_image: string | null
          updated_at: string | null
          usa_rank: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "user_top_ten_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "user_top_ten_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_top_ten_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      user_top100_progress_view: {
        Row: {
          courses_played_in_list: number | null
          courses_rated_in_list: number | null
          list_id: string | null
          list_name: string | null
          list_slug: string | null
          total_courses_in_list: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      user_top100_rated_courses: {
        Row: {
          course_id: string | null
          first_rated_at: string | null
          last_rated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "featured_creators"
            referencedColumns: ["actor_id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "gam_friend_handicap_leaderboard_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_golfer_blurbs"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_top100_progress_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "course_top100_memberships_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "course_top100_memberships_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_top100_memberships_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      vw_course_activity_30d: {
        Row: {
          course_id: string | null
          last_moment_at: string | null
          moments_30d: number | null
          moments_7d: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_pooling_watch"
            referencedColumns: ["golf_course_id"]
          },
          {
            foreignKeyName: "posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "golf_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "stat_browse_base"
            referencedColumns: ["course_id"]
          },
        ]
      }
      vw_region_activity_30d: {
        Row: {
          moments_30d: number | null
          moments_7d: number | null
          region_id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_theme_activity_30d: {
        Row: {
          moments_30d: number | null
          moments_7d: number | null
          slug: string | null
          theme_id: string | null
          title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      whs_friend_course_bests: {
        Row: {
          best_gross: number | null
          best_play_date: string | null
          best_score_id: string | null
          course_id: string | null
          friend_connection_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "whs_scores_connection_id_fkey"
            columns: ["friend_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_scores_connection_id_fkey"
            columns: ["friend_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_scores_connection_id_fkey"
            columns: ["friend_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_scores_connection_id_fkey"
            columns: ["friend_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
          {
            foreignKeyName: "whs_scores_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "whs_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      whs_friend_matches: {
        Row: {
          first_seen_at: string | null
          friend_connection_id: string | null
          friend_handicap_index: number | null
          friend_home_club: string | null
          friend_name: string | null
          friend_passport_id: number | null
          friend_privacy_mode: string | null
          friend_row_id: string | null
          friend_thumbnail_url: string | null
          friend_user_id: string | null
          is_clbhouz_user: boolean | null
          last_round_adjusted_gross: number | null
          last_round_course_name: string | null
          last_round_played_at: string | null
          last_seen_at: string | null
          owner_connection_id: string | null
          owner_user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "whs_friends_connection_id_fkey"
            columns: ["owner_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whs_friends_connection_id_fkey"
            columns: ["owner_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_matches"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_friends_connection_id_fkey"
            columns: ["owner_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_friend_window_rankings"
            referencedColumns: ["friend_connection_id"]
          },
          {
            foreignKeyName: "whs_friends_connection_id_fkey"
            columns: ["owner_connection_id"]
            isOneToOne: false
            referencedRelation: "whs_invite_status"
            referencedColumns: ["redeemer_connection_id"]
          },
        ]
      }
      whs_friend_window_rankings: {
        Row: {
          friend_connection_id: string | null
          friend_row_id: string | null
          last_8_avg_diff: number | null
          last_8_rounds: number | null
          owner_user_id: string | null
          this_month_avg_diff: number | null
          this_month_rounds: number | null
          this_year_avg_diff: number | null
          this_year_rounds: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      whs_handicap_distribution: {
        Row: {
          bucket: string | null
          total_count: number | null
          user_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      whs_invite_status: {
        Row: {
          id: string | null
          invite_code: string | null
          invitee_home_club: string | null
          invitee_name: string | null
          invitee_passport_id: number | null
          inviter_user_id: string | null
          redeemed_at: string | null
          redeemed_by_user_id: string | null
          redeemer_connection_id: string | null
          sent_at: string | null
          share_method: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _get_user_friend_set: { Args: { p_user_id: string }; Returns: string[] }
      _played_course_pairs: {
        Args: { p_user_id?: string }
        Returns: {
          course_id: string
          ticked_at: string
          user_id: string
          via_rating: boolean
          via_round: boolean
          via_tick: boolean
        }[]
      }
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string }
        Returns: undefined
      }
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown }
        Returns: unknown
      }
      _postgis_pgsql_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _postgis_scripts_pgsql_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown }
        Returns: number
      }
      _postgis_stats: {
        Args: { ""?: string; att_name: string; tbl: unknown }
        Returns: string
      }
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      _st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_sortablehash: { Args: { geom: unknown }; Returns: number }
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_voronoi: {
        Args: {
          clip?: unknown
          g1: unknown
          return_polygons?: boolean
          tolerance?: number
        }
        Returns: unknown
      }
      _st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      accept_business_invite: { Args: { p_token: string }; Returns: Json }
      accept_golfer_verification_invite: {
        Args: { p_evidence_url?: string; p_note?: string; p_request_id: string }
        Returns: undefined
      }
      add_comment_v2: {
        Args: {
          p_actor_id?: string
          p_actor_type?: string
          p_content?: string
          p_media_type?: string
          p_media_url?: string
          p_parent_id?: string
          p_target_id: string
          p_target_secondary_id?: string
          p_target_type: string
        }
        Returns: Json
      }
      add_profile_person: {
        Args: { p_business_id: string; p_job_title: string; p_user_id: string }
        Returns: string
      }
      addauth: { Args: { "": string }; Returns: boolean }
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              new_dim: number
              new_srid_in: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
      admin_analytics_spans: {
        Args: { p_from: string; p_include_staff?: boolean; p_to: string }
        Returns: {
          area: string
          is_dev: boolean
          label: string
          path: string
          route: string
          secs: number
          seen_at: string
          sid: string
          user_id: string
        }[]
      }
      admin_count_owgr_events_needing_course: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      admin_create_club_for_course: {
        Args: { p_club_name?: string; p_course_id: string }
        Returns: string
      }
      admin_deletion_integrity: {
        Args: Record<PropertyKey, never>
        Returns: {
          live_sessions: number
          orphan_profiles: number
          unbanned: number
          worst_seen: string
        }[]
      }
      admin_get_owgr_event_courses: {
        Args: Record<PropertyKey, never>
        Returns: {
          candidate_count: number
          country: string
          course_name: string
          event_name: string
          events: number
          golf_course_id: string
          id: string
          last_played: string
          played: Json
          pros: number
          seed: string
          status: string
          years: number[]
        }[]
      }
      admin_get_untagged_course_media: {
        Args: { p_course_id: string }
        Returns: {
          created_at: string
          duration_seconds: number
          media_id: string
          media_type: string
          media_url: string
          owner_id: string
          owner_name: string
          poster_url: string
          source: string
          stream_id: string
        }[]
      }
      admin_guard: { Args: Record<PropertyKey, never>; Returns: undefined }
      admin_is_bot_ua: { Args: { p_ua: string }; Returns: boolean }
      admin_is_full: { Args: Record<PropertyKey, never>; Returns: boolean }
      admin_is_passive_event: { Args: { p_name: string }; Returns: boolean }
      admin_launch_authority: {
        Args: { _body_name: string; _country_id: string }
        Returns: number
      }
      admin_member_screens: {
        Args: { p_session_id?: string; p_since: string; p_user_id: string }
        Returns: {
          area: string
          event_id: string
          is_dev: boolean
          label: string
          path: string
          secs: number
          seen_at: string
          sid: string
        }[]
      }
      admin_overview_metrics: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_7d: number
          expiring_7d: number
          invites_pending: number
          panel_full_admins: number
          panel_limited_admins: number
          total_users: number
        }[]
      }
      admin_review_wagr_link: {
        Args: { p_approve: boolean; p_note?: string; p_user: string }
        Returns: {
          last_error: string | null
          last_synced_at: string | null
          requested_at: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
          wagr_country: string | null
          wagr_name: string | null
          wagr_player_id: number
          wagr_slug: string
        }
        SetofOptions: {
          from: "*"
          to: "amateur_rank_links"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_route_for_path: { Args: { p_path: string }; Returns: string }
      admin_run_cron_job: { Args: { p_jobid: number }; Returns: Json }
      admin_set_app_config: {
        Args: { p_key: string; p_value: string }
        Returns: Json
      }
      admin_set_course_club: {
        Args: { p_club_id: string; p_course_id: string }
        Returns: undefined
      }
      admin_set_cron_job_active: {
        Args: { p_active: boolean; p_jobid: number }
        Returns: Json
      }
      admin_set_owgr_event_course: {
        Args: { p_course_id: string; p_id: string }
        Returns: undefined
      }
      admin_set_pro_owgr: {
        Args: { p_owgr_url: string; p_user_id: string }
        Returns: Json
      }
      admin_set_staff_account: {
        Args: { p_staff: boolean; p_user_id: string }
        Returns: Json
      }
      admin_set_test_user_photo: {
        Args: { p_photo_url: string }
        Returns: undefined
      }
      admin_settings_is_full: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      admin_story_checks: {
        Args: {
          p_body: Json
          p_categories: string[]
          p_headline: string
          p_image_credit: string
          p_image_url: string
          p_kind: string
          p_standfirst: string
          p_tournament: string
        }
        Returns: Json
      }
      admin_story_read_secs: { Args: { p_body: Json }; Returns: number }
      admin_story_reads: {
        Args: { p_since: string }
        Returns: {
          came_from: string
          kind: string
          secs: number
          seen_at: string
          slug: string
          user_id: string
        }[]
      }
      admin_tag_hole_media: {
        Args: { p_course_id: string; p_hole_no: number; p_media_id: string }
        Returns: string
      }
      admin_tag_place_media: {
        Args: { p_course_id: string; p_media_id: string; p_place: string }
        Returns: string
      }
      admin_untag_hole_media: { Args: { p_tag_id: string }; Returns: string }
      admin_untag_place_media: { Args: { p_tag_id: string }; Returns: string }
      admin_waitlist_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          body_name: string
          country_id: string
          joined_last_7d: number
          latest_join: string
          total: number
        }[]
      }
      aggregate_business_daily_metrics: {
        Args: { target_date?: string }
        Returns: undefined
      }
      aggregate_profile_daily_metrics: {
        Args: { target_date?: string }
        Returns: undefined
      }
      amateur_results_visible: { Args: { p_user: string }; Returns: boolean }
      answer_pro_question: {
        Args: { p_answer: string; p_question_id: string }
        Returns: undefined
      }
      approve_business_verification: {
        Args: { _admin_note?: string; _request_id: string }
        Returns: Json
      }
      approve_course_claim: {
        Args: { _request_id: string }
        Returns: undefined
      }
      archive_season_podium: {
        Args: { p_season_id: string }
        Returns: undefined
      }
      are_friends: { Args: { a: string; b: string }; Returns: boolean }
      are_users_blocked: {
        Args: { user_a: string; user_b: string }
        Returns: boolean
      }
      ask_pro_question: {
        Args: { p_pro_id: string; p_question: string }
        Returns: string
      }
      auto_flip_season: { Args: Record<PropertyKey, never>; Returns: undefined }
      backfill_course_top100_memberships: {
        Args: Record<PropertyKey, never>
        Returns: {
          courses_added: number
          details: string
          list_slug: string
          status: string
        }[]
      }
      backfill_round_posts: { Args: { p_per_user?: number }; Returns: number }
      backfill_system_state_daily: {
        Args: { p_days?: number }
        Returns: {
          out_days: number
          out_subsystem: string
        }[]
      }
      backfill_unmapped_round_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      base_club_name: { Args: { p_course_name: string }; Returns: string }
      block_user: { Args: { p_blocked_id: string }; Returns: undefined }
      board_pool: {
        Args: {
          p_band?: string
          p_competition?: string
          p_course_id?: string
          p_courses?: string
          p_region_kind?: string
          p_region_value?: string
          p_scope?: string
          p_viewer: string
          p_window?: string
        }
        Returns: {
          albatrosses: number
          beat_par: boolean
          birdies: number
          clean_card: boolean
          country: string
          course_id: string
          course_name: string
          course_par: number
          delta_index: number
          eagles: number
          gross_score: number
          hcp_at_time: number
          holes_in_one: number
          is_competition: boolean
          net_score: number
          ok_band: boolean
          ok_competition: boolean
          ok_courses: boolean
          ok_region: boolean
          ok_scope: boolean
          ok_window: boolean
          play_date: string
          stableford_points: number
          sub_70: boolean
          sub_80: boolean
          sub_country: string
          user_id: string
          whs_score_id: string
        }[]
      }
      board_qualifies: {
        Args: {
          p_ace?: number
          p_alb?: number
          p_birdies: number
          p_board: string
          p_clean?: boolean
          p_delta: number
          p_eagle?: number
          p_gross: number
          p_net: number
          p_par: number
          p_play_date: string
          p_sf: number
        }
        Returns: boolean
      }
      board_window_from: { Args: { p_window: string }; Returns: string }
      build_tour_sunday_message: {
        Args: { p_as_of?: string }
        Returns: {
          body: string
          is_major: boolean
          lead_tournament: string
          live_count: number
          title: string
          tour_name: string
        }[]
      }
      build_tour_thursday_message: {
        Args: { p_as_of?: string }
        Returns: {
          body: string
          event_count: number
          is_major: boolean
          lead_tournament: string
          title: string
          tour_name: string
        }[]
      }
      business_is_new_and_unowned: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: boolean
      }
      calculate_user_division: {
        Args: { p_courses_logged: number }
        Returns: string
      }
      can_appear_in_leaderboard: {
        Args: { _scope?: string; _target: string; _viewer: string }
        Returns: boolean
      }
      can_manage_business: { Args: { _business_id: string }; Returns: boolean }
      can_manage_business_post: {
        Args: { p_actor_id: string; p_actor_type: string; p_author: string }
        Returns: boolean
      }
      can_moderate: { Args: Record<PropertyKey, never>; Returns: boolean }
      can_view_followers_post: {
        Args: {
          p_actor_id: string
          p_actor_type: string
          p_post_user_id: string
        }
        Returns: boolean
      }
      can_view_handicap: {
        Args: { _target: string; _viewer: string }
        Returns: boolean
      }
      can_view_top_ten: {
        Args: { p_owner: string; p_viewer?: string }
        Returns: boolean
      }
      can_view_top100: {
        Args: { p_owner_user_id: string; p_viewer_user_id: string }
        Returns: boolean
      }
      cancel_coach_dates: { Args: { p_link_id: string }; Returns: Json }
      cancel_coach_request: { Args: { p_link_id: string }; Returns: Json }
      cancel_coach_suggestion: { Args: { p_link_id: string }; Returns: Json }
      canonical_club_name_v2: { Args: { p_name: string }; Returns: string }
      capture_all_leaderboard_snapshots: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      capture_course_tee_sets_history: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      capture_courses_snapshot: { Args: { p_sort: string }; Returns: undefined }
      capture_global_snapshot: {
        Args: { p_metric: string }
        Returns: undefined
      }
      capture_handicap_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      capture_leaderboard_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      capture_top100_alltime_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      capture_top100_golfer_ranks: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      capture_top100_snapshot: {
        Args: { p_season_id: string }
        Returns: undefined
      }
      capture_tour_standings_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      change_username: { Args: { p_username: string }; Returns: Json }
      check_and_award_badges: {
        Args: { user_id_param: string }
        Returns: {
          newly_awarded_badges: Json
        }[]
      }
      check_email_exists: { Args: { lookup_email: string }; Returns: boolean }
      check_expiring_admin_access: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      claim_push_queue_batch: {
        Args: { p_limit?: number }
        Returns: {
          body: string | null
          claimed_at: string | null
          created_at: string | null
          data: Json | null
          device_id: string | null
          error: string | null
          id: string
          sent_at: string | null
          title: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "push_notification_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_whs_release_batch: {
        Args: { p_claim_token: string; p_limit: number; p_run_date: string }
        Returns: {
          attempts: number
          claim_token: string | null
          claimed_at: string | null
          completed_at: string | null
          connection_id: string
          enqueued_at: string
          failed_at: string | null
          handicap_index_pending: number | null
          id: number
          last_error: string | null
          released_at: string | null
          rounds_new: number
          run_date: string
          run_hour: number
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "whs_sync_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_whs_sync_batch: {
        Args: {
          p_claim_token: string
          p_limit: number
          p_max_attempts?: number
          p_stale_after?: string
        }
        Returns: {
          attempts: number
          claim_token: string | null
          claimed_at: string | null
          completed_at: string | null
          connection_id: string
          enqueued_at: string
          failed_at: string | null
          handicap_index_pending: number | null
          id: number
          last_error: string | null
          released_at: string | null
          rounds_new: number
          run_date: string
          run_hour: number
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "whs_sync_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      cleanup_expired_dismissals: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_open_to_play: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_gate_attempts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_stale_typing_indicators: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_unverified_profiles: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      clear_typing_indicator: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      club_base_name: { Args: { p: string }; Returns: string }
      club_key_v2: { Args: { p_name: string }; Returns: string }
      coach_add_golfer: {
        Args: {
          p_business_id?: string
          p_end?: string
          p_golfer_id: string
          p_start?: string
        }
        Returns: Json
      }
      coach_apply_period: {
        Args: { p_end: string; p_link: string; p_start: string }
        Returns: undefined
      }
      coach_card: {
        Args: { p_business_id: string; p_coach_user_id: string }
        Returns: Json
      }
      coach_clear_proposal: { Args: { p_link: string }; Returns: undefined }
      coach_display_name: {
        Args: { p_business_id: string; p_coach_user_id: string }
        Returns: string
      }
      coach_effective_start: {
        Args: { p_ignore: string; p_month: string; p_user: string }
        Returns: string
      }
      coach_expire_stale: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      coach_finder: { Args: { p_query?: string }; Returns: Json }
      coach_golfer_picker: {
        Args: {
          p_business_id?: string
          p_coach_user_id?: string
          p_query?: string
        }
        Returns: Json
      }
      coach_index_at: {
        Args: { p_at: string; p_user: string }
        Returns: number
      }
      coach_is_mine: {
        Args: { p_business_id: string; p_coach_user_id: string }
        Returns: boolean
      }
      coach_level_band: { Args: { p_index: number }; Returns: string }
      coach_link_change: {
        Args: {
          p_link: Omit<
            Database["public"]["Tables"]["coach_links"]["Row"],
            Database["public"]["Tables"]["coach_links"]["ComputedFields"]
          >
        }
        Returns: number
      }
      coach_link_measured: {
        Args: {
          p_link: Omit<
            Database["public"]["Tables"]["coach_links"]["Row"],
            Database["public"]["Tables"]["coach_links"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      coach_month_end: { Args: { p_month: string }; Returns: string }
      coach_month_label: { Args: { p_month: string }; Returns: string }
      coach_month_start: { Args: { p_month: string }; Returns: string }
      coach_notify: {
        Args: {
          p_actor: string
          p_data: Json
          p_link: string
          p_message: string
          p_title: string
          p_to: string[]
          p_type: string
        }
        Returns: undefined
      }
      coach_period_error: {
        Args: {
          p_current_ok: boolean
          p_end: string
          p_ignore: string
          p_start: string
          p_user: string
        }
        Returns: string
      }
      coach_period_floor: { Args: Record<PropertyKey, never>; Returns: string }
      coach_picker_status: {
        Args: { p_business_id: string; p_coach_user_id: string; p_user: string }
        Returns: Json
      }
      coach_reopenable: {
        Args: {
          p_business_id: string
          p_coach_user_id: string
          p_month: string
          p_user: string
        }
        Returns: string
      }
      coach_settle_dates: {
        Args: { p_link: string; p_status: string }
        Returns: undefined
      }
      coach_settle_notifications: {
        Args: { p_link: string; p_status: string }
        Returns: undefined
      }
      coach_side_members: {
        Args: { p_business_id: string; p_coach_user_id: string }
        Returns: string[]
      }
      coach_start_index: {
        Args: { p_at: string; p_user: string }
        Returns: number
      }
      compute_all_friend_featured_rounds: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      compute_all_friend_rivalries: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      compute_friend_featured_round: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      compute_friend_rivalries: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      compute_player_ratings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      compute_top_ten_chart: { Args: { p_week?: string }; Returns: number }
      contains_banned_term: { Args: { _text: string }; Returns: boolean }
      count_orphan_posts: { Args: Record<PropertyKey, never>; Returns: number }
      count_shared_rounds_batch:
        | { Args: { p_target_ids: string[] }; Returns: Json }
        | { Args: { p_target_ids: string[]; p_user_id: string }; Returns: Json }
      create_business_account: {
        Args: {
          p_category?: string
          p_club_name?: string
          p_description?: string
          p_name: string
        }
        Returns: string
      }
      create_creator_page: {
        Args: {
          p_avatar_url?: string
          p_bio?: string
          p_display_name: string
          p_slug?: string
        }
        Returns: string
      }
      create_generic_invite: { Args: { p_source?: string }; Returns: Json }
      create_post_v2: {
        Args: {
          p_actor_id: string
          p_actor_type: string
          p_content: string
          p_course_id?: string
          p_has_media?: boolean
          p_scheduled_at?: string
          p_visibility?: string
        }
        Returns: Json
      }
      create_round_posts: { Args: Record<PropertyKey, never>; Returns: number }
      current_auth_uid: { Args: Record<PropertyKey, never>; Returns: string }
      decide_business_access_request: {
        Args: { p_decision: string; p_request_id: string; p_role?: string }
        Returns: Json
      }
      decide_golfer_verification: {
        Args: {
          p_decision: string
          p_note?: string
          p_player_id?: string
          p_reason?: string
          p_request_id: string
        }
        Returns: undefined
      }
      decline_golfer_verification_invite: {
        Args: { p_note?: string; p_request_id: string }
        Returns: Json
      }
      decline_pro_question: {
        Args: { p_question_id: string }
        Returns: undefined
      }
      decrement_slots_if_available: {
        Args: { p_game_id: string }
        Returns: undefined
      }
      delete_business_team_member: {
        Args: { p_business_id: string; p_user_profile_id: string }
        Returns: boolean
      }
      delete_comment_v2: { Args: { p_id: string }; Returns: Json }
      delete_course_review_v2: { Args: { p_rating_id: string }; Returns: Json }
      delete_message_for_me: {
        Args: { p_message_id: string }
        Returns: undefined
      }
      detect_shared_rounds: {
        Args: { p_rival_user_id: string; p_user_id: string }
        Returns: Json
      }
      disablelongtransactions: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      discard_pending_review: {
        Args: { p_pending_id: string }
        Returns: boolean
      }
      dismiss_golfer_candidate: {
        Args: { p_reason?: string; p_user_id: string }
        Returns: Json
      }
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { column_name: string; table_name: string }; Returns: string }
      dropgeometrytable:
        | {
            Args: {
              catalog_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string }
      echo_get_course_context: {
        Args: { p_country?: string; p_limit?: number; p_query?: string }
        Returns: Json
      }
      echo_get_player_context: {
        Args: { p_player_name: string }
        Returns: Json
      }
      echo_get_tournament_context: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      echo_get_user_context: { Args: { p_user_id: string }; Returns: Json }
      edit_comment_v2: {
        Args: { p_content: string; p_id: string }
        Returns: Json
      }
      emit_championship_dispatch: {
        Args: {
          p_body: string
          p_kind: string
          p_season_id: string
          p_subject_display_name: string
          p_subject_user_id: string
        }
        Returns: string
      }
      enablelongtransactions: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      ensure_round_post: { Args: { p_whs_score_id: string }; Returns: string }
      ensure_user_season_stats: { Args: { p_user_id: string }; Returns: string }
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      evaluate_user_top100_badges: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      expire_pings: { Args: Record<PropertyKey, never>; Returns: undefined }
      explore_courses_by_rating: {
        Args: {
          p_country?: string
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_sub_country?: string
        }
        Returns: {
          average_rating: number
          club_id: string
          continent: Database["public"]["Enums"]["continent"]
          country: string
          country_code: string
          country_rank: number
          course_type: Database["public"]["Enums"]["course_type"]
          created_at: string
          description: string
          global_rank: number
          has_hosted_major: boolean
          id: string
          latitude: number
          longitude: number
          major_championships: string[]
          name: string
          region: string
          region_key: string
          regional_rank: number
          sub_country: string
          thumbnail_image: string
          top100_url: string
          updated_at: string
          usa_rank: number
          website_url: string
        }[]
      }
      export_my_rounds: {
        Args: Record<PropertyKey, never>
        Returns: {
          adjusted_gross: number
          competition: boolean
          counted: boolean
          country: string
          course: string
          course_handicap: number
          course_rating: number
          differential: number
          gross: number
          hole_scores: Json
          holes_played: number
          index_at_time: number
          net: number
          play_date: string
          slope_rating: number
          stableford: number
        }[]
      }
      fetch_social_feed_posts: {
        Args: {
          current_offset: number
          followed_user_ids: string[]
          posts_per_page: number
        }
        Returns: {
          comments_count: number
          content: string
          created_at: string
          id: string
          interaction_type: string
          likes_count: number
          post_media: Json
          post_tags: Json
          shares_count: number
          user_id: string
        }[]
      }
      finalize_post_v2: { Args: { p_post_id: string }; Returns: Json }
      find_best_trigram_match: {
        Args: { country_filter?: string; input_name: string }
        Returns: {
          id: string
          name: string
          similarity: number
        }[]
      }
      find_golfers_v1: {
        Args: { p_limit?: number; p_query?: string }
        Returns: Json
      }
      find_users_featuring_poster: {
        Args: { p_connection_id: string }
        Returns: {
          user_id: string
        }[]
      }
      flag_verification_recheck: {
        Args: { p_business_id: string; p_reason?: string; p_state: string }
        Returns: undefined
      }
      friend_content_nightly: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      gam_badge_population_share: {
        Args: Record<PropertyKey, never>
        Returns: {
          badge_id: string
          denominator: number
          holders: number
        }[]
      }
      gam_delta_index_guard: { Args: { p_move: number }; Returns: number }
      gam_legend_category_label: {
        Args: { p_category: string }
        Returns: string
      }
      gam_lock_for_eval: { Args: { p_whs_score_id: string }; Returns: boolean }
      gam_mark_badge_seen: { Args: { p_badge_id: string }; Returns: undefined }
      gam_requeue_scores: { Args: { p_score_ids: string[] }; Returns: number }
      gam_reset_user: {
        Args: { p_user_id: string }
        Returns: {
          badges_deleted: number
          legends_deleted: number
          milestones_deleted: number
          rounds_queued: number
          streaks_deleted: number
        }[]
      }
      gam_streak_type_label: {
        Args: { p_streak_type: string }
        Returns: string
      }
      gam_top100_threshold_distribution: {
        Args: { p_thresholds?: number[] }
        Returns: {
          denominator: number
          list_slug: string
          members_at_or_above: number
          threshold: number
        }[]
      }
      gam_user_courses: {
        Args: Record<PropertyKey, never>
        Returns: {
          avg_to_par: number
          birdies_count: number
          birdies_pct: number
          birdies_pct_exact: number
          bogeys_plus_count: number
          bogeys_plus_pct: number
          bogeys_plus_pct_exact: number
          course_id: string
          course_name: string
          eagles_plus_count: number
          eagles_plus_pct: number
          eagles_plus_pct_exact: number
          hardest_hole_avg: number
          hardest_hole_no: number
          last_played: string
          pars_count: number
          pars_pct: number
          pars_pct_exact: number
          rounds_count: number
        }[]
      }
      gate_invite_context: { Args: { p_code: string }; Returns: Json }
      gate_profile_context: { Args: { p_username: string }; Returns: Json }
      generate_weekly_pickem: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      generate_whs_invite_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      geo_region_from_coords: {
        Args: { p_lat: number; p_lon: number; p_sub: string }
        Returns: string
      }
      geo_resolve: { Args: { p_raw: string; p_sub: string }; Returns: string }
      geometry: { Args: { "": string }; Returns: unknown }
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geomfromewkt: { Args: { "": string }; Returns: unknown }
      get_active_season: {
        Args: Record<PropertyKey, never>
        Returns: {
          days_remaining: number
          end_date: string
          id: string
          name: string
          season_number: number
          start_date: string
        }[]
      }
      get_activity_feed: {
        Args: {
          p_actor_id?: string
          p_actor_type?: string
          p_cursor?: string
          p_filter?: string
          p_page_size?: number
          p_user_id: string
        }
        Returns: {
          actor_avatar_url: string
          actor_display_name: string
          actor_kind: string
          actor_route_id: string
          actor_user_id: string
          actor_username: string
          created_at: string
          data: Json
          entity_id: string
          entity_type: string
          is_read: boolean
          liker_avatar_urls: Json
          message: string
          notif_id: string
          notif_type: string
          target_course_image: string
          target_course_name: string
          target_poster_url: string
          target_review_rating: number
          title: string
        }[]
      }
      get_activity_friend_requests: {
        Args: { p_user_id: string }
        Returns: {
          mutual_friend_count: number
          request_id: string
          requested_at: string
          requester_avatar_url: string
          requester_display_name: string
          requester_user_id: string
          requester_username: string
        }[]
      }
      get_activity_round_summaries: {
        Args: { p_score_ids: string[] }
        Returns: {
          at_viewer_club: boolean
          avg_to_par_here: number
          course_id: string
          course_name: string
          course_par: number
          gross: number
          hole_to_par: number[]
          holes_played: number
          other_rounds_here: number
          to_par: number
          user_id: string
          whs_score_id: string
        }[]
      }
      get_actor_dm_unread_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor_id: string
          actor_type: string
          unread_count: number
        }[]
      }
      get_actor_social_counts: {
        Args: { p_actor_id: string; p_actor_type: string }
        Returns: {
          followers: number
          following: number
          friends: number
        }[]
      }
      get_adhoc_rivalry: {
        Args: { p_rival_user_id: string }
        Returns: {
          computed_at: string
          gross_record: Json
          rival_friend_row_id: string
          rival_handicap: number
          rival_trend_delta: number
          rival_user_id: string
          shared_round_results: Json
          shared_rounds_count: number
          shared_rounds_last_90d: number
          slot_index: number
          slot_kind: string
          stableford_record: Json
          user_id: string
        }[]
      }
      get_admin_active_windows: {
        Args: { p_spark_days?: number }
        Returns: Json
      }
      get_admin_analytics_behaviour: {
        Args: { p_days?: number }
        Returns: Json
      }
      get_admin_analytics_health: { Args: { p_days?: number }; Returns: Json }
      get_admin_analytics_journeys: { Args: { p_days?: number }; Returns: Json }
      get_admin_analytics_live: {
        Args: { p_include_staff?: boolean }
        Returns: Json
      }
      get_admin_analytics_screens: { Args: { p_days?: number }; Returns: Json }
      get_admin_app_errors: {
        Args: { p_days?: number; p_limit?: number; p_offset?: number }
        Returns: Json
      }
      get_admin_audiences: { Args: Record<PropertyKey, never>; Returns: Json }
      get_admin_cc_engine: {
        Args: { p_days?: number; p_tz?: string }
        Returns: Json
      }
      get_admin_command_centre: { Args: { p_tz?: string }; Returns: Json }
      get_admin_command_centre_v2: {
        Args: { p_days?: number; p_tz?: string }
        Returns: Json
      }
      get_admin_course_coverage: { Args: { p_limit?: number }; Returns: Json }
      get_admin_dashboard_glance: { Args: { p_tz?: string }; Returns: Json }
      get_admin_event_aggregates: {
        Args: {
          p_days?: number
          p_include_staff?: boolean
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_sort?: string
          p_stopped_min_count?: number
          p_stopped_min_users?: number
        }
        Returns: Json
      }
      get_admin_event_daily: {
        Args: { p_days?: number; p_name: string; p_tz?: string }
        Returns: Json
      }
      get_admin_event_occurrences: {
        Args: {
          p_before_at?: string
          p_before_id?: string
          p_days?: number
          p_limit?: number
          p_name: string
        }
        Returns: Json
      }
      get_admin_feeds_health: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_admin_funnel_cohorts: { Args: { p_weeks?: number }; Returns: Json }
      get_admin_health_app: { Args: { p_build_id?: string }; Returns: Json }
      get_admin_health_golf: { Args: Record<PropertyKey, never>; Returns: Json }
      get_admin_health_jobs: { Args: Record<PropertyKey, never>; Returns: Json }
      get_admin_health_log: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_kind?: string
          p_limit?: number
        }
        Returns: Json
      }
      get_admin_help_insight: { Args: { p_days?: number }; Returns: Json }
      get_admin_inbox_flow: { Args: { p_days?: number }; Returns: Json }
      get_admin_intraday: { Args: { p_tz?: string }; Returns: Json }
      get_admin_member_actions: { Args: { p_days?: number }; Returns: Json }
      get_admin_member_activity: {
        Args: { p_days?: number; p_user_id: string }
        Returns: Json
      }
      get_admin_member_behaviour: {
        Args: { p_days?: number; p_user_id: string }
        Returns: Json
      }
      get_admin_member_extras: { Args: { p_user_id: string }; Returns: Json }
      get_admin_member_last_seen: {
        Args: { p_days?: number }
        Returns: {
          active_24h: boolean
          last_seen_at: string
          user_id: string
        }[]
      }
      get_admin_member_overview: { Args: { p_user_id: string }; Returns: Json }
      get_admin_member_session: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: Json
      }
      get_admin_member_sessions: {
        Args: { p_before?: string; p_limit?: number; p_user_id: string }
        Returns: Json
      }
      get_admin_members_overview: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_admin_newsroom: { Args: Record<PropertyKey, never>; Returns: Json }
      get_admin_north_star: { Args: Record<PropertyKey, never>; Returns: Json }
      get_admin_ops_health: {
        Args: { p_build_id?: string; p_days?: number }
        Returns: Json
      }
      get_admin_overview_metrics: {
        Args: { p_days?: number; p_tz?: string }
        Returns: Json
      }
      get_admin_retention: { Args: { p_days?: number }; Returns: Json }
      get_admin_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["admin_role"]
      }
      get_admin_settings: { Args: Record<PropertyKey, never>; Returns: Json }
      get_admin_story_insight: {
        Args: { p_id: string; p_kind: string }
        Returns: Json
      }
      get_admin_top_content: {
        Args: {
          p_days?: number
          p_include_staff?: boolean
          p_min_sample?: number
        }
        Returns: Json
      }
      get_admin_verified: { Args: Record<PropertyKey, never>; Returns: Json }
      get_all_users_admin: {
        Args: Record<PropertyKey, never>
        Returns: {
          auth_created_at: string
          display_name: string
          email: string
          email_confirmed_at: string
          home_club: string
          id: string
          is_public: boolean
          last_sign_in_at: string
          profile_created_at: string
          role: Database["public"]["Enums"]["app_role"]
          username: string
        }[]
      }
      get_beat_the_model: {
        Args: { p_tour: string; p_year: number }
        Returns: {
          avg_percentile: number
          display_name: string
          is_viewer: boolean
          picks: number
          profile_photo_url: string
          top10: number
          user_id: string
          username: string
          wins: number
        }[]
      }
      get_blocked_user_ids: {
        Args: { _user_id: string }
        Returns: {
          blocked_id: string
        }[]
      }
      get_board_course_players: {
        Args: {
          p_band?: string
          p_competition?: string
          p_course_id: string
          p_limit?: number
          p_scope?: string
          p_viewer: string
          p_window?: string
        }
        Returns: {
          best_gross: number
          best_to_par: number
          display_name: string
          last_played: string
          profile_photo_url: string
          rounds: number
          user_id: string
        }[]
      }
      get_board_courses: {
        Args: {
          p_band?: string
          p_competition?: string
          p_course_id?: string
          p_courses?: string
          p_limit?: number
          p_region_kind?: string
          p_region_value?: string
          p_scope?: string
          p_sort?: string
          p_viewer: string
          p_window?: string
        }
        Returns: {
          area: string
          course_id: string
          eagle_rounds: number
          is_new: boolean
          low_by: string
          low_gross: number
          low_to_par: number
          members: number
          name: string
          plays_to: number
          prev_rounds: number
          rating: number
          rating_count: number
          rounds: number
          thumbnail_image: string
          total_courses: number
        }[]
      }
      get_board_facets: {
        Args: {
          p_band?: string
          p_board?: string
          p_competition?: string
          p_course_id?: string
          p_courses?: string
          p_region_kind?: string
          p_region_value?: string
          p_scope?: string
          p_viewer: string
          p_window?: string
        }
        Returns: {
          axis: string
          key: string
          label: string
          n: number
        }[]
      }
      get_board_page: {
        Args: {
          p_band?: string
          p_board?: string
          p_competition?: string
          p_course_id?: string
          p_courses?: string
          p_limit?: number
          p_offset?: number
          p_region_kind?: string
          p_region_value?: string
          p_scope?: string
          p_viewer: string
          p_window?: string
        }
        Returns: {
          albatrosses: number
          beat_par: boolean
          birdies: number
          clean_card: boolean
          course_id: string
          course_name: string
          course_par: number
          delta_index: number
          display_name: string
          eagles: number
          gross_score: number
          hcp_at_time: number
          holes_in_one: number
          is_competition: boolean
          is_tie: boolean
          net_score: number
          play_date: string
          pool_courses: number
          pool_members: number
          pool_rounds: number
          pos: number
          profile_photo_url: string
          sort_value: number
          stableford_points: number
          sub_70: boolean
          sub_80: boolean
          total_count: number
          user_id: string
          whs_score_id: string
        }[]
      }
      get_board_rotation: {
        Args: { p_min_rows?: number; p_viewer: string }
        Returns: {
          board: string
          n: number
          viewer_pos: number
          win: string
        }[]
      }
      get_business_access_level: {
        Args: { p_business_id: string; p_user_profile_id: string }
        Returns: string
      }
      get_business_audience: { Args: { p_business_id: string }; Returns: Json }
      get_business_club_member_count: {
        Args: { p_business_id: string }
        Returns: number
      }
      get_business_course_activity: {
        Args: { p_business_id: string; p_days?: number }
        Returns: Json
      }
      get_business_engagement: {
        Args: { p_business_id: string; p_days?: number }
        Returns: Json
      }
      get_business_follower_golf: {
        Args: { p_business_id: string }
        Returns: Json
      }
      get_business_followers: {
        Args: { p_business_id: string; p_days?: number }
        Returns: Json
      }
      get_business_insights: {
        Args: { p_business_id: string; p_days?: number }
        Returns: Json
      }
      get_business_insights_funnel: {
        Args: { p_business_id: string; p_days?: number }
        Returns: Json
      }
      get_business_invite_suggestions: {
        Args: { p_business_id: string }
        Returns: Json
      }
      get_business_mentions: { Args: { p_business_id: string }; Returns: Json }
      get_business_people: { Args: { p_business_id: string }; Returns: Json }
      get_business_post_reach: {
        Args: { p_business_id: string; p_days?: number }
        Returns: Json
      }
      get_business_profile_analytics: {
        Args: { p_business_profile_id: string; p_days?: number }
        Returns: {
          click_outs: number
          day: string
          directory_impressions: number
          mentions: number
          message_clicks: number
          post_engagements: number
          post_views: number
          profile_views: number
        }[]
      }
      get_business_profile_headline_stats: {
        Args: { p_business_profile_id: string; p_days?: number }
        Returns: Json
      }
      get_business_profile_people_admin: {
        Args: { p_business_id: string }
        Returns: Json
      }
      get_business_relationship_status: {
        Args: { target_business_id: string }
        Returns: Json
      }
      get_business_review_summary: {
        Args: { p_business_id: string; p_days?: number }
        Returns: Json
      }
      get_business_reviews: {
        Args: {
          p_business_id: string
          p_filter?: string
          p_limit?: number
          p_offset?: number
          p_sort?: string
        }
        Returns: Json
      }
      get_business_reviews_v2: {
        Args: {
          p_business_id: string
          p_course_id?: string
          p_filter?: string
          p_limit?: number
          p_offset?: number
          p_sort?: string
        }
        Returns: Json
      }
      get_business_team_activity: {
        Args: { p_business_id: string }
        Returns: Json
      }
      get_business_team_feed: { Args: { p_business_id: string }; Returns: Json }
      get_business_week: { Args: { p_business_id: string }; Returns: Json }
      get_career_leaderboard: {
        Args: { p_limit?: number; p_metric: string; p_viewer: string }
        Returns: {
          courses: number
          display_name: string
          field_avg: number
          home_club: string
          is_tie: boolean
          is_viewer: boolean
          last_course_name: string
          photo_url: string
          pos: number
          rated: number
          total_members: number
          user_id: string
          value: number
        }[]
      }
      get_championship_dispatches: {
        Args: { p_limit?: number }
        Returns: {
          body: string
          id: string
          kind: string
          subject_display_name: string
          subject_user_id: string
          surfaced_at: string
        }[]
      }
      get_championship_leaderboard: {
        Args: {
          p_club_id: string
          p_country: string
          p_current_user_id: string
          p_limit: number
          p_offset: number
          p_scope: string
        }
        Returns: {
          courses_logged: number
          courses_to_next_division: number
          display_name: string
          division_id: string
          division_name: string
          division_ring_color: string
          home_club: string
          is_active_streak: boolean
          is_friend: boolean
          is_rival: boolean
          last_activity_at: string
          profile_photo_url: string
          rank: number
          rank_change_today: number
          rank_change_week: number
          streak_days: number
          user_id: string
          username: string
          zone_type: string
        }[]
      }
      get_championship_leaderboard_alltime: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_current_user_id?: string
          p_limit?: number
          p_offset?: number
          p_scope?: string
        }
        Returns: {
          current_division: string
          display_name: string
          home_club: string
          is_friend: boolean
          is_rival: boolean
          profile_photo_url: string
          rank: number
          total_courses: number
          user_id: string
          username: string
        }[]
      }
      get_circle_activity: {
        Args: { p_user_id: string }
        Returns: {
          connection_id: string
          course_image: string
          course_name: string
          feat_tone: string
          feat_type: string
          feat_value: string
          friend_avatar: string
          friend_name: string
          friend_user_id: string
          play_date: string
          score_id: string
        }[]
      }
      get_clip_of_the_week: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          caption: string
          comment_count: number
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          hls_url: string
          is_verified: boolean
          like_count: number
          post_id: string
          post_tags: Json
          thumbnail_url: string
          user_id: string
          username: string
          why_ai: string
        }[]
      }
      get_cloudflare_secrets: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_club_course_analytics: {
        Args: { p_golf_course_id: string }
        Returns: {
          avg_gross: number
          club_courses: Json
          competition: Json
          complete_rounds: number
          course_id: string
          course_name: string
          first_round: string
          handicap_bands: Json
          handicap_rounds: number
          hole_rows: number
          holes: Json
          last_round: string
          members: number
          months: Json
          outcomes: Json
          outcomes_total: number
          record_book: Json
          rounds: number
          si_advice: Json
          si_advice_state: string
          si_band_rows: Json
          tees: Json
          weekdays: Json
          years: Json
        }[]
      }
      get_coach_golfers: {
        Args: { p_business_id?: string; p_coach_user_id?: string }
        Returns: Json
      }
      get_coach_levels: {
        Args: { p_business_id?: string; p_coach_user_id?: string }
        Returns: Json
      }
      get_coach_peers: {
        Args: { p_business_id?: string; p_coach_user_id?: string }
        Returns: Json
      }
      get_coach_results: {
        Args: { p_business_id?: string; p_coach_user_id?: string }
        Returns: Json
      }
      get_competition_boards: {
        Args: {
          p_limit?: number
          p_min_members?: number
          p_podium?: number
          p_scope?: string
          p_viewer: string
          p_window?: string
        }
        Returns: {
          comp_date: string
          course_id: string
          course_name: string
          course_par: number
          display_name: string
          gross_score: number
          is_tie: boolean
          members: number
          net_score: number
          pos: number
          profile_photo_url: string
          rounds: number
          user_id: string
          whs_score_id: string
        }[]
      }
      get_connect_circle_preview: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_connect_intro_band: {
        Args: { p_course_id: string; p_hcp: number }
        Returns: Json
      }
      get_continue_watching: {
        Args: { p_format?: string; p_limit?: number; p_user_id: string }
        Returns: {
          comment_count: number
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_username: string
          display_order: number
          duration_seconds: number
          height: number
          last_interaction_at: string
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_content: string
          post_created_at: string
          post_id: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          progress_seconds: number
          share_count: number
          stream_id: string
          total_seconds: number
          width: number
        }[]
      }
      get_conversation_detail: {
        Args: { p_conversation_id: string }
        Returns: {
          avatar_url: string
          conversation_id: string
          created_at: string
          created_by_user: string
          members: Json
          title: string
          type: string
        }[]
      }
      get_countries_leaderboard: {
        Args: {
          p_current_user_id?: string
          p_limit?: number
          p_offset?: number
          p_scope?: string
        }
        Returns: {
          avatar_url: string
          countries_count: number
          country_list: string[]
          courses_count: number
          display_name: string
          home_club: string
          is_friend: boolean
          rank: number
          user_id: string
          username: string
        }[]
      }
      get_course_band_average: {
        Args: { p_course_id: string; p_index: number }
        Returns: {
          avg_gross: number
          golfers: number
          rounds: number
        }[]
      }
      get_course_countries: {
        Args: Record<PropertyKey, never>
        Returns: {
          country_name: string
          course_count: number
        }[]
      }
      get_course_crown_activity: {
        Args: { p_course_id: string }
        Returns: {
          changes_30d: number
          last_change_at: string
        }[]
      }
      get_course_familiarity: {
        Args: { p_course_id: string; p_user_ids: string[] }
        Returns: {
          best_gross: number
          rounds: number
          user_id: string
        }[]
      }
      get_course_field_sizes: {
        Args: { p_course_ids: string[]; p_exclude_user_id: string }
        Returns: {
          course_id: string
          course_players: number
          course_rounds: number
        }[]
      }
      get_course_geography: {
        Args: { p_region_limit?: number; p_viewer: string }
        Returns: {
          active: number
          catalogue: number
          level: string
          name: string
          parent: string
          thumb: string
          you_played: number
        }[]
      }
      get_course_hall_of_fame: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_id: string
          course_name: string
          hall_of_fame_category: string
          lifetime_avg_rating: number
          lifetime_plays: number
          location: string
          season_wins: number
          thumbnail_url: string
        }[]
      }
      get_course_hole_analysis: { Args: { p_course_id: string }; Returns: Json }
      get_course_hole_field: {
        Args: { p_course_id: string; p_exclude_user_id: string }
        Returns: Json
      }
      get_course_hole_ranks: {
        Args: { p_course_ids: string[] }
        Returns: {
          avg_to_par: number
          course_id: string
          difficulty_rank: number
          hole_no: number
          holes_ranked: number
          rounds: number
        }[]
      }
      get_course_honours: {
        Args: { p_course_id: string }
        Returns: {
          display_name: string
          hole_no: number
          is_competition: boolean
          kind: string
          par: number
          play_date: string
          strokes: number
          user_id: string
          whs_score_id: string
          yards: number
        }[]
      }
      get_course_last_round: { Args: { p_course_id: string }; Returns: string }
      get_course_lately: {
        Args: { p_course_id: string; p_limit?: number; p_offset?: number }
        Returns: {
          avg_topar: number
          best_gross: number
          best_gross_date: string
          best_topar: number
          course_handicap: number
          course_id: string
          course_name: string
          course_par: number
          delta: number
          display_name: string
          golfers: number
          gross_score: number
          in_circle: boolean
          is_competition: boolean
          last_better: string
          net_score: number
          play_date: string
          pos: number
          prior_n: number
          profile_photo_url: string
          total_count: number
          user_id: string
          whs_score_id: string
          window_avg_topar: number
        }[]
      }
      get_course_lately_baseline: {
        Args: { p_course_id: string }
        Returns: number
      }
      get_course_leaderboard: {
        Args: {
          p_country: string
          p_current_user_id: string
          p_exclude_countries: string[]
          p_limit: number
          p_offset: number
          p_sort_by: string
          p_sort_order: string
          p_sub_country: string
          p_time_period: string
        }
        Returns: {
          avg_rating: number
          city: string
          club_name: string
          country: string
          course_id: string
          course_name: string
          has_played: boolean
          image_url: string
          rank: number
          rank_change: number
          rating_count: number
          region: string
          total_rounds: number
        }[]
      }
      get_course_legends: {
        Args: { p_course_id: string; p_viewer_id?: string }
        Returns: {
          attained_at: string
          category: string
          delta: number
          is_self: boolean
          rank: number
          rank_30d: number
          total_count_in_category: number
          user_display_name: string
          user_home_club: string
          user_id: string
          user_photo_url: string
          value: number
        }[]
      }
      get_course_media: {
        Args: {
          p_course_id: string
          p_cursor?: string
          p_filter?: string
          p_page_size?: number
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_country: string
          course_region: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          share_count: number
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_course_media_counts: {
        Args: { p_course_id: string; p_user_id: string }
        Returns: {
          photos: number
          videos: number
        }[]
      }
      get_course_media_v2: {
        Args: {
          p_course_id: string
          p_cursor?: string
          p_filter?: string
          p_page_size?: number
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_country: string
          course_region: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          share_count: number
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_course_meta: { Args: { p_course_id: string }; Returns: Json }
      get_course_net_board: {
        Args: { p_course_id: string; p_viewer_id?: string }
        Returns: {
          attained_at: string
          category: string
          delta: number
          is_self: boolean
          rank: number
          rank_30d: number
          total_count_in_category: number
          user_display_name: string
          user_home_club: string
          user_id: string
          user_photo_url: string
          value: number
        }[]
      }
      get_course_of_the_week: {
        Args: Record<PropertyKey, never>
        Returns: {
          avg_rating: number
          country: string
          course_id: string
          course_name: string
          list_label: string
          list_rank: number
          quote: string
          region: string
          review_count: number
          reviewer_name: string
          reviews_this_week: number
          thumbnail_image: string
        }[]
      }
      get_course_pro_hole_analysis: {
        Args: { p_course_id: string }
        Returns: Json
      }
      get_course_rating_standing: {
        Args: { p_course_id: string; p_list_slug?: string }
        Returns: {
          list_label: string
          list_slug: string
          pool_size: number
          standing: number
        }[]
      }
      get_course_record_holders: {
        Args: { p_course_ids: string[] }
        Returns: {
          course_id: string
          holder_id: string
          holder_name: string
          record_gross: number
        }[]
      }
      get_course_regions: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_count: number
          region_name: string
        }[]
      }
      get_course_regulars: {
        Args: { p_course_ids?: string[] }
        Returns: {
          course_id: string
          holder_avatar: string
          holder_id: string
          holder_name: string
          rounds_90d: number
        }[]
      }
      get_course_stats_batch: {
        Args: { p_course_ids: string[] }
        Returns: Json[]
      }
      get_course_stats_detail: {
        Args: { p_course_id: string }
        Returns: {
          avg_over_par: number
          circle_played: number
          course_id: string
          harder_than_pct: number
          hardest_hole_no: number
          hardest_hole_par: number
          hardest_hole_plays: number
          rounds_tracked: number
          top100_list: string
          top100_rank: number
          your_best: number
          your_best_at: string
          your_rounds: number
        }[]
      }
      get_course_sub_regions: {
        Args: { p_region: string }
        Returns: {
          course_count: number
          sub_region_name: string
        }[]
      }
      get_course_tee_sets: { Args: { p_golf_course_id: string }; Returns: Json }
      get_course_top_ten_standing: { Args: { p_course: string }; Returns: Json }
      get_courses_by_round_volume: {
        Args: { p_min_rounds?: number }
        Returns: Json
      }
      get_courses_standout_rounds: {
        Args: { p_days?: number; p_limit?: number; p_per_member?: number }
        Returns: {
          albatrosses: number
          birdies: number
          course_handicap: number
          course_id: string
          course_image: string
          course_name: string
          course_par: number
          course_region: string
          course_sub_country: string
          display_name: string
          eagles: number
          feat_holes: number[]
          feat_kind: string
          feat_par: number
          feat_yards: number
          gross_score: number
          holes_in_one: number
          is_competition: boolean
          longest_birdie_run: number
          net_score: number
          play_date: string
          pos: number
          profile_photo_url: string
          stableford_points: number
          user_id: string
          whs_score_id: string
        }[]
      }
      get_creator_videos: {
        Args: {
          p_actor_id: string
          p_actor_type: string
          p_before?: string
          p_limit?: number
        }
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          region: string
          stream_id: string
          width: number
        }[]
      }
      get_cron_job_health: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean | null
          failed_24h: number | null
          jobid: number | null
          jobname: string | null
          last_message: string | null
          last_run_at: string | null
          last_status: string | null
          last_success_at: string | null
          ok_24h: number | null
          schedule: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "cron_job_health"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_current_username: { Args: { _user_id: string }; Returns: string }
      get_deleted_message_ids_for_me: {
        Args: { p_conversation_id: string }
        Returns: string[]
      }
      get_directory_recent_ratings: {
        Args: { p_country?: string; p_limit?: number }
        Returns: {
          avg_overall_score: number
          country: string
          course_id: string
          course_name: string
          last_rated_at: string
          review_count: number
          sub_country: string
          thumbnail_image: string
        }[]
      }
      get_discover_courses_this_week: {
        Args: { p_limit?: number }
        Returns: {
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          course_thumbnail: string
          course_type: string
          player_count: number
          round_count: number
        }[]
      }
      get_division_config: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          division_id: string
          ring_color: string
          sort_order: number
          threshold: number
        }[]
      }
      get_echo_engine_health_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_eg_sync_health: { Args: Record<PropertyKey, never>; Returns: Json }
      get_event_winning_scores: {
        Args: { p_tournament_id: string }
        Returns: {
          start_date: string
          tournament_id: string
          winning_score: number
        }[]
      }
      get_exploration_leaderboard: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_current_user_id?: string
          p_limit?: number
          p_metric?: string
          p_offset?: number
          p_scope: string
        }
        Returns: {
          avatar_url: string
          continent_list: string[]
          continents_count: number
          countries_count: number
          country_list: string[]
          courses_count: number
          display_name: string
          home_club: string
          home_club_id: string
          is_friend: boolean
          rank: number
          region_list: string[]
          regions_count: number
          user_id: string
          username: string
        }[]
      }
      get_explore_feed:
        | {
            Args: {
              p_cursor?: string
              p_page_size?: number
              p_region?: string
              p_search_query?: string
              p_seen_post_ids?: string[]
              p_user_id: string
            }
            Returns: {
              business_is_verified: boolean
              business_logo_url: string
              business_name: string
              comment_count: number
              course_country: string
              course_region: string
              creator_avatar_url: string
              creator_display_name: string
              creator_is_verified: boolean
              creator_relation: string
              creator_username: string
              display_order: number
              duration_seconds: number
              engagement_score: number
              height: number
              is_followed_by_me: boolean
              is_liked_by_me: boolean
              like_count: number
              media_id: string
              media_type: string
              media_url: string
              post_actor_id: string
              post_actor_type: string
              post_content: string
              post_created_at: string
              post_id: string
              post_status: string
              post_user_id: string
              poster_url: string
              review_clubhouse_score: number
              review_condition_score: number
              review_course_country: string
              review_course_id: string
              review_course_image: string
              review_course_name: string
              review_course_region: string
              review_course_sub_country: string
              review_design_score: number
              review_facilities_score: number
              review_rating: number
              review_text: string
              share_count: number
              source_review_id: string
              stream_id: string
              width: number
            }[]
          }
        | {
            Args: {
              p_cursor?: string
              p_page_size?: number
              p_region?: string
              p_search_query?: string
              p_seen_post_ids?: string[]
              p_user_id: string
              p_viewer_actor_id?: string
              p_viewer_actor_type?: string
            }
            Returns: {
              business_is_verified: boolean
              business_logo_url: string
              business_name: string
              comment_count: number
              course_country: string
              course_region: string
              creator_avatar_url: string
              creator_display_name: string
              creator_is_verified: boolean
              creator_relation: string
              creator_username: string
              display_order: number
              duration_seconds: number
              engagement_score: number
              height: number
              is_followed_by_me: boolean
              is_liked_by_me: boolean
              like_count: number
              media_id: string
              media_type: string
              media_url: string
              post_actor_id: string
              post_actor_type: string
              post_content: string
              post_created_at: string
              post_id: string
              post_status: string
              post_tags: Json
              post_user_id: string
              poster_url: string
              review_clubhouse_score: number
              review_condition_score: number
              review_course_id: string
              review_course_image: string
              review_course_name: string
              review_design_score: number
              review_facilities_score: number
              review_rating: number
              share_count: number
              source_review_id: string
              stream_id: string
              width: number
            }[]
          }
      get_explore_feed_v2: {
        Args: {
          p_cursor?: string
          p_page_size?: number
          p_region?: string
          p_search_query?: string
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_country: string
          course_region: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          share_count: number
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_explore_hero: {
        Args: { p_mood: string; p_user_id: string }
        Returns: {
          context_stats: Json
          course_id: string
          course_name: string
          filter_tier: string
          global_rank: number
          hero_image_url: string
          list_label: string
          list_rank: number
          location_primary: string
          location_secondary: string
          rating_avg: number
          review_count: number
          why_ai: string
        }[]
      }
      get_explore_people_row: {
        Args: { p_limit?: number }
        Returns: {
          actor_id: string
          avatar_url: string
          display_name: string
          handle: string
          has_new: boolean
          is_creator: boolean
          is_verified: boolean
          latest_at: string
          new_post_ids: string[]
          tier: string
          videos: number
        }[]
      }
      get_explore_recommendations: {
        Args: { p_limit?: number; p_mood: string; p_user_id: string }
        Returns: {
          context_stats: Json
          course_id: string
          course_name: string
          global_rank: number
          hero_image_url: string
          location_primary: string
          location_secondary: string
          match_label: string
          rating_avg: number
          review_count: number
          why_ai: string
        }[]
      }
      get_explore_stream: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_county?: string
          p_cursor?: Json
          p_limit?: number
          p_scope?: string
          p_view?: string
          p_viewer: string
        }
        Returns: {
          consequence: Json
          facts: Json
          id: string
          kind: string
          lane: string
          next_cursor: Json
          relaxed: boolean
          ring: string
          score: number
          seen: boolean
          subject: Json
          who: Json
        }[]
      }
      get_fast_climbers: {
        Args: { days_param?: number; limit_param?: number }
        Returns: {
          courses_logged_recently: number
          display_name: string
          global_rank: number
          home_club: string
          profile_photo_url: string
          total_top100_played: number
          user_id: string
          username: string
        }[]
      }
      get_feats_window: {
        Args: { p_viewer?: string; p_window?: string }
        Returns: {
          denominator: number
          denominator_unit: string
          events: number
          feat_kind: string
          latest_course_id: string
          latest_course_name: string
          latest_display_name: string
          latest_photo_url: string
          latest_play_date: string
          latest_score_id: string
          latest_user_id: string
          members: number
          rounds_estimated: number
          rounds_with: number
          total_holes: number
          total_members: number
          total_rounds: number
          viewer_events: number
          viewer_rounds_with: number
        }[]
      }
      get_featured_creators: {
        Args: { p_limit?: number }
        Returns: {
          actor_id: string
          actor_type: string
          area: string
          avatar_url: string
          display_name: string
          handle: string
          is_verified: boolean
          latest_video_at: string
          sort_order: number
          videos_7d: number
        }[]
      }
      get_featured_groups: {
        Args: { p_round?: number; p_tournament_id: string }
        Returns: Json
      }
      get_featured_round: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_county?: string
          p_days?: number
          p_scope?: string
          p_viewer: string
        }
        Returns: {
          albatrosses: number
          birdies: number
          clean_card: boolean
          course_id: string
          course_name: string
          course_par: number
          display_name: string
          eagles: number
          gross: number
          holes_in_one: number
          image_url: string
          joint_count: number
          joint_name: string
          net_score: number
          photo_url: string
          play_date: string
          reason: string
          stableford: number
          tier: number
          to_par: number
          user_id: string
          vs_hcp: number
          whs_score_id: string
        }[]
      }
      get_follow_tile_media: {
        Args: { p_business_ids: string[]; p_user_ids: string[] }
        Returns: {
          aspect_ratio: number
          id: string
          image_url: string
          kind: string
          media_type: string
          posted_at: string
        }[]
      }
      get_friend_course_activity: {
        Args: { p_course_ids: string[]; p_user_id: string }
        Returns: {
          course_id: string
          friend_played_count: number
          network_rating_avg: number
          network_rating_count: number
          nudge_dismissed_recently: boolean
          self_has_played: boolean
          self_has_reviewed: boolean
          top_friend_avatars: string[]
          top_friend_names: string[]
        }[]
      }
      get_friend_hybrid_snapshot: {
        Args: { p_target_user_id: string; p_viewer_id: string }
        Returns: Json
      }
      get_friend_leaderboard: {
        Args: { p_user_id: string }
        Returns: {
          friend_connection_id: string
          friend_handicap_index: number
          friend_home_club: string
          friend_name: string
          friend_passport_id: number
          friend_profile_photo_url: string
          friend_row_id: string
          friend_thumbnail_url: string
          friend_user_id: string
          handicap_30d_ago: number
          handicap_30d_delta: number
          is_clbhouz_user: boolean
          is_self: boolean
          last_round_course_name: string
          last_round_played_at: string
          rounds_last_30d: number
        }[]
      }
      get_friend_leaderboard_rank_deltas: {
        Args: { p_max_window_days?: number }
        Returns: {
          actual_window_days: number
          friend_row_id: string
          is_new: boolean
          rank_delta: number
        }[]
      }
      get_friend_leaderboard_weekly_banner: {
        Args: Record<PropertyKey, never>
        Returns: {
          banner_type: string
          friend_row_id: string
          metric_label: string
          metric_value: number
        }[]
      }
      get_friend_played_recommendations: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          country: string
          course_id: string
          course_name: string
          friend_played_count: number
          friend_rating_avg: number
          rating_avg: number
          region: string
          review_count: number
          thumbnail_image: string
          top_friend_names: string[]
        }[]
      }
      get_friend_recent_rounds: {
        Args: { p_friend_connection_id: string; p_limit?: number }
        Returns: {
          adjusted_gross: number
          course_name: string
          handicap_differential: number
          handicap_index_at_time: number
          is_counter: boolean
          play_date: string
          score_id: string
        }[]
      }
      get_friend_rounds_since_last_visit: {
        Args: { p_limit?: number }
        Returns: Json
      }
      get_friend_view_rivalries_for_owner: {
        Args: { p_owner_user_id: string; p_viewer_id: string }
        Returns: {
          computed_at: string
          gross_record: NonNullable<Json>
          rival_friend_row_id: string | null
          rival_handicap: number | null
          rival_trend_delta: number | null
          rival_user_id: string | null
          shared_round_results: NonNullable<Json>
          shared_rounds_count: number
          shared_rounds_last_90d: number
          slot_index: number
          slot_kind: string
          stableford_record: NonNullable<Json>
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "friend_rivalry"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_friend_view_rivalry: {
        Args: { p_friend_id: string; p_rival_id: string; p_viewer_id: string }
        Returns: {
          computed_at: string
          gross_record: NonNullable<Json>
          rival_friend_row_id: string | null
          rival_handicap: number | null
          rival_trend_delta: number | null
          rival_user_id: string | null
          shared_round_results: NonNullable<Json>
          shared_rounds_count: number
          shared_rounds_last_90d: number
          slot_index: number
          slot_kind: string
          stableford_record: NonNullable<Json>
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "friend_rivalry"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_friends_feed_v3: {
        Args: {
          p_cursor?: string
          p_mode?: string
          p_page_size?: number
          p_search_query?: string
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_avg_overall_score: number
          course_country: string
          course_global_rank: number
          course_id: string
          course_latitude: number
          course_longitude: number
          course_name: string
          course_region: string
          course_thumbnail_image: string
          creator_avatar_url: string
          creator_display_name: string
          creator_handicap_index: number
          creator_home_club: string
          creator_home_club_visibility: string
          creator_is_verified: boolean
          creator_relation: string
          creator_show_handicap: boolean
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_country: string
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_course_region: string
          review_course_sub_country: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          review_text: string
          share_count: number
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_friends_first_post_ids: {
        Args: {
          p_current_user_id: string
          p_limit: number
          p_max_duration?: number
          p_media_type?: string
          p_min_duration?: number
          p_offset: number
        }
        Returns: {
          is_friend: boolean
          post_id: string
        }[]
      }
      get_friends_who_earned_badge: {
        Args: { p_badge_id: string; p_limit?: number; p_viewer_user_id: string }
        Returns: {
          earned_at: string
          friend_avatar_url: string
          friend_name: string
          friend_tier: number
          friend_user_id: string
        }[]
      }
      get_friends_who_held_legend: {
        Args: {
          p_category: string
          p_course_id: string
          p_limit?: number
          p_viewer_user_id: string
        }
        Returns: {
          attained_at: string
          friend_avatar_url: string
          friend_name: string
          friend_user_id: string
          rank: number
          value: number
        }[]
      }
      get_gam_launch_payload: { Args: { p_user_id: string }; Returns: Json }
      get_global_country_breakdown: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          country: string
          member_count: number
        }[]
      }
      get_global_course_videos: {
        Args: { p_limit?: number; p_offset?: number; p_user_id: string }
        Returns: {
          course_id: string
          course_name: string
          created_at: string
          creator_avatar_url: string
          creator_name: string
          duration_ms: number
          hls_url: string
          like_count: number
          media_id: string
          post_id: string
          poster_url: string
        }[]
      }
      get_global_medal_rank: {
        Args: { p_user_id: string }
        Returns: {
          global_rank: number
          medals: number
          total_players: number
        }[]
      }
      get_handicap_cuts:
        | {
            Args: { p_days?: number; p_limit?: number; p_points?: number }
            Returns: {
              current_index: number
              display_name: string
              move: number
              previous_index: number
              profile_photo_url: string
              series: number[]
              user_id: string
            }[]
          }
        | {
            Args: {
              p_days?: number
              p_limit?: number
              p_min_points?: number
              p_points?: number
            }
            Returns: {
              current_index: number
              display_name: string
              move: number
              previous_index: number
              profile_photo_url: string
              series: number[]
              user_id: string
            }[]
          }
      get_handicap_improvement_leaderboard: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_current_user_id?: string
          p_limit?: number
          p_offset?: number
          p_scope: string
        }
        Returns: {
          club_name: string
          current_handicap: number
          display_name: string
          improvement: number
          previous_handicap: number
          primary_club_id: string
          profile_photo_url: string
          rank: number
          user_id: string
          username: string
        }[]
      }
      get_handicap_waitlist_counts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_hero_course_fact: {
        Args: { p_course_id: string }
        Returns: {
          avg_over_par: number
          fact_kind: string
          hole_no: number
          hole_over: number
          hole_par: number
          hole_plays: number
          player_count: number
          record_gross: number
          record_holder: string
          rounds_tracked: number
        }[]
      }
      get_hole_media: {
        Args: { p_course_id: string; p_hole_no: number }
        Returns: {
          added_at: string
          course_id: string
          course_name: string
          credit_actor_id: string
          credit_actor_type: string
          credit_is_verified: boolean
          duration_seconds: number
          hole_no: number
          id: string
          media_type: string
          media_url: string
          member_avatar_url: string
          member_id: string
          member_name: string
          par: number
          poster_url: string
          source_post_id: string
          stream_id: string
          yards: number
        }[]
      }
      get_home_clubs: { Args: Record<PropertyKey, never>; Returns: Json }
      get_home_clubs_for_user:
        | { Args: { p_user_profile_id: string }; Returns: Json }
        | {
            Args: { p_user_profile_id: string; p_viewer_id: string }
            Returns: Json
          }
      get_home_clubs_for_users:
        | { Args: { p_user_profile_ids: string[] }; Returns: Json }
        | {
            Args: { p_user_profile_ids: string[]; p_viewer_id: string }
            Returns: Json
          }
      get_inbox: {
        Args: { p_actor_id: string; p_actor_type: string }
        Returns: {
          avatar_url: string
          conversation_id: string
          is_archived: boolean
          is_muted: boolean
          last_message_at: string
          last_message_preview: string
          my_role: string
          participants: Json
          title: string
          type: string
          unread_count: number
        }[]
      }
      get_inviter_first_name: { Args: { p_ref: string }; Returns: string }
      get_latest_course_media: {
        Args: { p_before_at?: string; p_before_id?: string; p_limit?: number }
        Returns: {
          contributor_count: number
          course_id: string
          course_name: string
          latest_at: string
          latest_member_name: string
          media_count: number
          tiles: Json
        }[]
      }
      get_latest_hole_media: {
        Args: { p_before_at?: string; p_before_id?: string; p_limit?: number }
        Returns: {
          added_at: string
          course_id: string
          course_name: string
          created_at: string
          credit_actor_id: string
          credit_actor_type: string
          credit_is_verified: boolean
          duration_seconds: number
          exif_captured_at: string
          hole_no: number
          id: string
          media_type: string
          media_url: string
          member_avatar_url: string
          member_id: string
          member_name: string
          par: number
          poster_url: string
          source_post_id: string
          stream_id: string
          yards: number
        }[]
      }
      get_leaderboard_countries: {
        Args: Record<PropertyKey, never>
        Returns: {
          country_code: string
          country_name: string
          user_count: number
        }[]
      }
      get_legend_holders_for_courses: {
        Args: { p_course_ids: string[]; p_user_id: string }
        Returns: {
          attained_at: string
          category: string
          course_id: string
          display_name: string
          is_self: boolean
          photo_url: string
          rank: number
          user_id: string
          value: number
          your_gap_to_first: number
          your_rank: number
          your_value: number
        }[]
      }
      get_legend_pulse: {
        Args: { p_days?: number; p_user_id: string }
        Returns: {
          category: string
          category_value: number
          counterparty_name: string
          counterparty_user_id: string
          course_id: string
          course_name: string
          gap_to_first: number
          kind: string
          occurred_at: string
          pulse_id: string
          viewer_rank: number
          viewer_value: number
        }[]
      }
      get_line_pick_callers: {
        Args: {
          p_after: number
          p_limit?: number
          p_tour: string
          p_year: number
        }
        Returns: {
          correct: number
          display_name: string
          is_viewer: boolean
          last_picked_at: string
          picks: number
          profile_photo_url: string
          rank: number
          user_id: string
          username: string
        }[]
      }
      get_line_pick_result: {
        Args: { p_after: number; p_tour: string; p_year: number }
        Returns: {
          all_correct: number
          settled: boolean
          total_pickers: number
          viewer_correct: number
          viewer_picks: number
        }[]
      }
      get_line_picks: {
        Args: { p_after: number; p_tour: string; p_year: number }
        Returns: {
          final_position: number
          mine: boolean
          pickers: number
          player_key: string
          player_name: string
          position_at_pick: number
          result: string
          total_pickers: number
        }[]
      }
      get_live_course_record_facts: {
        Args: { p_score_ids: string[] }
        Returns: {
          beaten_gross: number
          held_by: string
          score_id: string
        }[]
      }
      get_long_form_videos: {
        Args: {
          p_category?: string
          p_cursor?: string
          p_mode?: string
          p_page_size?: number
          p_search_query?: string
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          actor_id: string
          actor_type: string
          comment_count: number
          course_id: string
          course_name: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          height: number
          hls_url: string
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_content: string
          post_created_at: string
          post_id: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          review_categories: Json
          review_id: string
          review_overall_score: number
          share_count: number
          stream_id: string
          width: number
        }[]
      }
      get_long_form_videos_v2: {
        Args: {
          p_category?: string
          p_cursor?: string
          p_mode?: string
          p_page_size?: number
          p_search_query?: string
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          actor_id: string
          actor_type: string
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_id: string
          course_name: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          height: number
          hls_url: string
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_content: string
          post_created_at: string
          post_id: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          review_categories: Json
          review_id: string
          review_overall_score: number
          share_count: number
          stream_id: string
          width: number
        }[]
      }
      get_lowest_handicap_leaderboard: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_current_user_id?: string
          p_limit?: number
          p_offset?: number
          p_scope: string
        }
        Returns: {
          avatar_url: string
          club_name: string
          country: string
          display_name: string
          handicap_index: number
          is_current_user: boolean
          rank: number
          user_id: string
        }[]
      }
      get_member_coach: { Args: { p_user_id: string }; Returns: Json }
      get_member_record_split: {
        Args: { p_user_id: string }
        Returns: {
          attendance: number
          contested: number
          course_id: string
          sole: number
        }[]
      }
      get_member_standings: {
        Args: { p_course_id?: string; p_limit?: number; p_user_id: string }
        Returns: {
          ahead_count: number
          attained_at: string
          behind_count: number
          better_value: number
          category: string
          course_id: string
          course_name: string
          field_size: number
          is_tenure: boolean
          leader_value: number
          lower_is_better: boolean
          medal_earned: boolean
          next_value: number
          rank: number
          value: number
        }[]
      }
      get_my_coach: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_coach_requests: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_course_best: {
        Args: { p_course_id: string }
        Returns: {
          best_gross: number
          best_to_par: number
          last_played: string
          rounds_here: number
        }[]
      }
      get_my_course_bests: {
        Args: { p_course_ids: string[] }
        Returns: {
          best_gross: number
          best_to_par: number
          course_id: string
          last_played: string
          rounds_here: number
          second_best_gross: number
        }[]
      }
      get_my_course_scoring_breakdown: {
        Args: { p_golf_course_id: string }
        Returns: {
          avg_gross: number
          complete_rounds: number
          holes: Json
          rounds: number
          total_over_par: number
        }[]
      }
      get_my_handicap_friends_on_clbhouz: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          is_following: boolean
          profile_photo_url: string
          user_id: string
          username: string
        }[]
      }
      get_my_handicap_percentile: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_my_hole_performance: {
        Args: { p_course_id: string; p_user_id: string }
        Returns: {
          ace_count: number
          avg_to_par: number
          best_to_par: number
          birdie_count: number
          bogey_count: number
          double_plus_count: number
          eagle_or_better_count: number
          hole_no: number
          par: number
          par_count: number
          times_played: number
        }[]
      }
      get_my_hole_scoring: {
        Args: { p_limit?: number }
        Returns: {
          bogey_rate: number
          first_played: string
          holes_par3: number
          holes_par4: number
          holes_par5: number
          last_played: string
          par3: number
          par4: number
          par5: number
          rounds: number
        }[]
      }
      get_my_last_fourball: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_name: string
          display_name: string
          play_date: string
          profile_photo_url: string
          user_id: string
          username: string
        }[]
      }
      get_my_nemesis_holes: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          field_avg_over: number
          hole_no: number
          my_avg_over: number
          par: number
          times_played: number
        }[]
      }
      get_my_past_coaches: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_pick_odds: {
        Args: { p_tour: string; p_year: number }
        Returns: Json
      }
      get_my_played_courses: {
        Args: { p_course_ids?: string[] }
        Returns: {
          can_untick: boolean
          course_id: string
          rating: number
          rounds: number
          ticked_at: string
          via_rating: boolean
          via_round: boolean
          via_tick: boolean
        }[]
      }
      get_my_profile_listings: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_my_rival: {
        Args: { p_course_id?: string; p_user_id: string }
        Returns: {
          last_event_at: string
          last_event_desc: string
          my_takes: number
          rival_avatar: string
          rival_name: string
          rival_user_id: string
          their_takes: number
        }[]
      }
      get_my_scoring_breakdown_all_courses: {
        Args: Record<PropertyKey, never>
        Returns: {
          avg_gross: number
          avg_over_par: number
          complete_rounds: number
          courses_played: number
          par3: Json
          par4: Json
          par5: Json
          rounds: number
          thirds: Json
          worst_courses: Json
        }[]
      }
      get_my_streaks: {
        Args: Record<PropertyKey, never>
        Returns: {
          best_count: number
          best_ended_at: string
          best_started_at: string
          current_count: number
          current_started_at: string
          freeze_credits: number
          freeze_refill_at: string
          is_active: boolean
          recent_activity_days: number[]
          streak_type: string
          unit: string
        }[]
      }
      get_my_suspension_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          permanent: boolean
          reason: string
          suspended: boolean
          suspended_at: string
          suspended_until: string
        }[]
      }
      get_nearby_businesses: {
        Args: {
          p_categories?: string[]
          p_lat: number
          p_limit?: number
          p_lng: number
          p_radius_km?: number
        }
        Returns: {
          category: string
          cover_image_url: string
          distance_km: number
          id: string
          is_verified: boolean
          lat: number
          lng: number
          logo_url: string
          name: string
          slug: string
        }[]
      }
      get_nearby_courses: {
        Args: {
          p_limit?: number
          p_radius_km?: number
          p_user_lat: number
          p_user_lng: number
        }
        Returns: {
          country: string
          course_id: string
          course_name: string
          distance_km: number
          global_rank: number
          rating_avg: number
          region: string
          review_count: number
          thumbnail_image: string
        }[]
      }
      get_nearest_golf_club: {
        Args: { p_lat: number; p_lng: number; p_max_km?: number }
        Returns: {
          distance_km: number
          id: string
          name: string
        }[]
      }
      get_notable_difficult_courses: {
        Args: { p_limit?: number; p_min_rounds?: number }
        Returns: {
          avg_over_par: number
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          hardest_avg_to_par: number
          hardest_hole_no: number
          hardest_hole_par: number
          hardest_hole_si: number
          thumbnail_image: string
          total_rounds: number
        }[]
      }
      get_notable_friendly_courses: {
        Args: { p_limit?: number; p_min_rounds?: number }
        Returns: {
          avg_over_par: number
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          hardest_avg_to_par: number
          hardest_hole_no: number
          hardest_hole_par: number
          hardest_hole_si: number
          thumbnail_image: string
          total_rounds: number
        }[]
      }
      get_our_pick_record: {
        Args: { p_tour: string; p_year: number }
        Returns: Json
      }
      get_own_feed_posts: {
        Args: { p_actor_id: string; p_actor_type: string; p_review_id?: string }
        Returns: {
          created_at: string
          post_id: string
          review_id: string
        }[]
      }
      get_pending_reviews: {
        Args: Record<PropertyKey, never>
        Returns: {
          clubhouse_score: number
          condition_score: number
          course_id: string
          course_name: string
          course_thumbnail: string
          created_at: string
          design_score: number
          effective_status: string
          error_message: string
          facilities_score: number
          id: string
          media_expected: number
          rating: number
          review: string
          share_to_feed: boolean
          tee_label: string
          verdict: string
        }[]
      }
      get_people_suggestions: {
        Args: { p_limit?: number }
        Returns: {
          display_name: string
          handicap_index: number
          is_verified: boolean
          mutual_count: number
          profile_photo_url: string
          reason_club_name: string
          reason_course_name: string
          reason_date: string
          reason_type: string
          recent_rounds: number
          rounds_total: number
          user_id: string
          username: string
        }[]
      }
      get_people_to_follow_by_kind: {
        Args: { p_kind: string; p_limit?: number }
        Returns: {
          display_name: string
          followers: number
          mutual_count: number
          pro_club: string
          pro_kind: string
          pro_tour: string
          profile_photo_url: string
          user_id: string
          username: string
          videos: number
        }[]
      }
      get_personal_bests: {
        Args: { p_days?: number; p_limit?: number; p_per_member?: number }
        Returns: {
          course_id: string
          course_name: string
          display_name: string
          feat_kind: string
          figure: string
          figure_unit: string
          headline: string
          is_self: boolean
          play_date: string
          profile_photo_url: string
          rarity: number
          reference_line: string
          region: string
          second_figure: number
          user_id: string
          whs_score_id: string
        }[]
      }
      get_pick_field: {
        Args: { p_tournament_id: string }
        Returns: {
          country: string
          full_name: string
          headshot_override: string
          photo_url: string
          player_id: string
          world_rank: number
        }[]
      }
      get_pick_fit: {
        Args: { p_player_ids: string[]; p_tournament_id: string }
        Returns: {
          percentile: number
          player_id: string
          players: number
          stat: string
          value: number
          wins: number
        }[]
      }
      get_pickem_leaderboard: {
        Args: { p_user_id?: string }
        Returns: {
          avatar_url: string
          correct_picks: number
          display_name: string
          is_viewer: boolean
          rank: number
          total_picks: number
          user_id: string
        }[]
      }
      get_platform_activity: {
        Args: { p_days?: number }
        Returns: {
          avg_dau: number
          dau_today: number
          mau: number
          peak_dau: number
          trend: Json
          wau: number
        }[]
      }
      get_platform_reach: {
        Args: Record<PropertyKey, never>
        Returns: {
          courses_delta: number
          courses_total: number
          reviews_delta: number
          reviews_total: number
          rounds_delta: number
          rounds_total: number
        }[]
      }
      get_platform_reach_v2: { Args: Record<PropertyKey, never>; Returns: Json }
      get_played_unrated_courses: {
        Args: { p_user_id: string }
        Returns: {
          course_id: string
          last_played: string
          name: string
          region: string
          thumbnail_image: string
        }[]
      }
      get_player_header: {
        Args: { p_player_id: string }
        Returns: {
          main_tour: string
          next_name: string
          next_tee_time: string
          next_tournament_id: string
          season_year: number
          world_rank: number
        }[]
      }
      get_player_hole_scoring: {
        Args: { p_player_id: string; p_year: number }
        Returns: {
          bogey_rate: number
          holes_par3: number
          holes_par4: number
          holes_par5: number
          par3: number
          par4: number
          par5: number
          rounds: number
        }[]
      }
      get_player_pick_history: {
        Args: { p_player_id: string; p_year: number }
        Returns: Json
      }
      get_player_season_results: {
        Args: { p_player_id: string; p_year: number }
        Returns: {
          beat_percent: number
          display_position: string
          end_date: string
          event_status: string
          field_size: number
          finish_position: number
          is_winner: boolean
          name: string
          round_1: number
          round_2: number
          round_3: number
          round_4: number
          score: number
          start_date: string
          status: string
          tied: boolean
          tour: string
          tournament_id: string
        }[]
      }
      get_player_stat_percentiles: {
        Args: { p_player_id: string; p_year: number }
        Returns: {
          percentile: number
          players: number
          stat: string
          tour: string
          value: number
        }[]
      }
      get_player_titles_in_reach: {
        Args: { p_limit?: number; p_user_id: string; p_window?: string }
        Returns: {
          attained_at: string
          category: string
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          gap: number
          hero_image_url: string
          leader_value: number
          user_rank: number
          user_value: number
        }[]
      }
      get_players_by_names: {
        Args: { p_names: string[] }
        Returns: {
          abbr_name: string | null
          birth_date: string | null
          birth_place: string | null
          college: string | null
          college_normalized: string | null
          country: string | null
          country_code: string | null
          created_at: string | null
          first_name: string | null
          full_name: string | null
          gender: string | null
          handedness: string | null
          headshot_override: string | null
          height: string | null
          id: string
          is_amateur: boolean | null
          is_member: boolean | null
          last_name: string | null
          pga_tour_id: string | null
          photo_asset_id: string | null
          photo_updated_at: string | null
          photo_url: string | null
          raw_data: Json | null
          residence: string | null
          sr_id: string
          tour_codes: string[] | null
          turned_pro: number | null
          updated_at: string | null
          weight: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "sr_players"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_podium_all_time: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_current_user_id?: string
          p_scope: string
        }
        Returns: {
          avatar_url: string
          courses_count: number
          display_name: string
          rank: number
          user_id: string
        }[]
      }
      get_podium_seasonal: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_current_user_id?: string
          p_division_id?: string
          p_scope: string
        }
        Returns: {
          avatar_url: string
          courses_count: number
          display_name: string
          rank: number
          user_id: string
        }[]
      }
      get_post_best_hour: {
        Args: { p_actor_id: string; p_actor_type: string; p_tz?: string }
        Returns: {
          active_followers: number
          hour_of_day: number
          total_active: number
        }[]
      }
      get_post_course_context: {
        Args: { p_course_ids: string[] }
        Returns: {
          avg_over_par: number
          community_rating: number
          course_id: string
          harder_than_pct: number
          player_count: number
          player_ids: string[]
          rating_count: number
          record_gross: number
          record_holder: string
          rounds_tracked: number
          your_best: number
          your_rounds: number
        }[]
      }
      get_post_golf_context: {
        Args: { p_post_ids: string[] }
        Returns: {
          course_id: string
          hole_no: number
          media_holes: Json
          post_id: string
          round_gross: number
          round_holes: number
          round_par: number
          round_play_date: string
          round_score_id: string
          shot_tags: string[]
        }[]
      }
      get_post_tags_jsonb: { Args: { p_post_id: string }; Returns: Json }
      get_post_video_details: {
        Args: { p_post_ids: string[] }
        Returns: {
          credits: Json
          gear: Json
          hole_chapters: Json
          links: Json
          post_id: string
          score_follows: boolean
          thanks: Json
          title: string
          title_on_cover: boolean
        }[]
      }
      get_pro_answers: {
        Args: { p_limit?: number; p_offset?: number; p_pro_id: string }
        Returns: Json
      }
      get_pro_clubhouse: { Args: { p_pro_id: string }; Returns: Json }
      get_pro_hole_data_queue: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_pro_members: {
        Args: { p_user_ids: string[] }
        Returns: {
          pro_club: string
          pro_kind: string
          pro_player_id: string
          pro_tour: string
          pro_tour_code: string
          user_id: string
        }[]
      }
      get_pro_question_inbox: { Args: { p_status?: string }; Returns: Json }
      get_pro_reach: { Args: Record<PropertyKey, never>; Returns: Json }
      get_pro_score_watch: { Args: { p_pro_id: string }; Returns: Json }
      get_pro_tour_courses: {
        Args: { p_user_id: string }
        Returns: {
          course_id: string
          event_name: string
          finish: string
          played_on: string
          source: string
        }[]
      }
      get_pro_world_rank: { Args: { p_user_id: string }; Returns: Json }
      get_profile_creator: {
        Args: { p_user_id: string }
        Returns: {
          is_creator: boolean
          long_form: number
          shorts: number
          videos: number
        }[]
      }
      get_profile_posts: {
        Args: {
          p_actor_id: string
          p_actor_type: string
          p_cursor?: string
          p_cursor_id?: string
          p_page_size?: number
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
          p_viewer_id?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_country: string
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_course_region: string
          review_course_sub_country: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          review_text: string
          share_count: number
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_profile_round_videos: {
        Args: { p_dates: string[]; p_score_ids: string[]; p_user_id: string }
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          region: string
          score_id: string
          stream_id: string
          width: number
        }[]
      }
      get_profile_rounds: {
        Args: { p_user_id: string }
        Returns: {
          albatrosses: number
          clean_card: boolean
          course_id: string
          course_name: string
          course_par: number
          delta_index: number
          eagles: number
          gross_score: number
          handicap_differential: number
          handicap_index_at_time: number
          hcp_at_time: number
          holes_in_one: number
          is_counter: boolean
          is_nine_hole: boolean
          medals_bronze: number
          medals_gold: number
          medals_silver: number
          nett_score: number
          play_date: string
          total_holes: number
          whs_score_id: string
        }[]
      }
      get_profile_videos: {
        Args: {
          p_before?: string
          p_kind?: string
          p_limit?: number
          p_user_id: string
        }
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          region: string
          stream_id: string
          width: number
        }[]
      }
      get_publication_stats: {
        Args: { p_end: string; p_start: string }
        Returns: Json
      }
      get_push_health_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_recent_activity: {
        Args: { p_actor_ids: string[] }
        Returns: {
          actor_id: string
          course_name: string
          created_at: string
          kind: string
          post_id: string
        }[]
      }
      get_recent_course_records: {
        Args: { p_limit?: number }
        Returns: {
          attained_at: string
          category: string
          course_id: string
          course_name: string
          holder_avatar: string
          holder_name: string
          holder_username: string
          thumbnail_image: string
          user_id: string
          value: number
        }[]
      }
      get_recent_rounds: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_scope?: string
          p_window?: string
        }
        Returns: {
          avg_topar: number
          best_topar: number
          course_handicap: number
          course_id: string
          course_name: string
          course_par: number
          delta: number
          display_name: string
          gross_score: number
          is_competition: boolean
          last_better: string
          net_score: number
          play_date: string
          pos: number
          prior_n: number
          profile_photo_url: string
          total_count: number
          user_id: string
          whs_score_id: string
        }[]
      }
      get_regions_leaderboard: {
        Args: {
          p_current_user_id?: string
          p_limit?: number
          p_offset?: number
          p_scope?: string
        }
        Returns: {
          avatar_url: string
          display_name: string
          is_current_user: boolean
          rank: number
          regions_count: number
          user_id: string
          username: string
        }[]
      }
      get_relationship_status: {
        Args: { target_user_id: string }
        Returns: Json
      }
      get_relationship_statuses: {
        Args: { p_current_user_id: string; p_target_user_ids: string[] }
        Returns: {
          friend_status: string
          is_blocked: boolean
          is_blocking: boolean
          is_followed_by: boolean
          is_following: boolean
          target_user_id: string
        }[]
      }
      get_review_author_rounds: {
        Args: { p_review_ids: string[] }
        Returns: {
          best_gross: number
          best_to_par: number
          review_id: string
          rounds_here: number
        }[]
      }
      get_review_post: {
        Args: {
          p_review_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
          p_viewer_id?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_country: string
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_course_region: string
          review_course_sub_country: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          review_text: string
          share_count: number
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_review_receipt: {
        Args: { p_rating_id: string }
        Returns: {
          avg_before: number
          community_avg: number
          next_course_id: string
          next_course_name: string
          next_played_at: string
          rating_count: number
          subscore_threshold_met: boolean
          top100_list: string
          top100_rank: number
          unrated_count: number
          your_rank_of_rated: number
          your_rated_in_list: number
          your_total_rated: number
        }[]
      }
      get_reviewer_stats: {
        Args: { p_user_id: string }
        Returns: {
          avg_rating: number
          courses_rated: number
          member_since: string
        }[]
      }
      get_rival_crowns: {
        Args: { p_user_id: string }
        Returns: {
          aces_them: number
          aces_you: number
          birdies_them: number
          birdies_you: number
          eagles_them: number
          eagles_you: number
          lowest_gross_them: number
          lowest_gross_you: number
          rival_key: string
        }[]
      }
      get_rival_crowns_for_owner: {
        Args: { p_owner_id: string }
        Returns: {
          aces_them: number
          aces_you: number
          birdies_them: number
          birdies_you: number
          eagles_them: number
          eagles_you: number
          lowest_gross_them: number
          lowest_gross_you: number
          rival_key: string
        }[]
      }
      get_rivalry_breakdown: {
        Args: { p_rival_user_id: string }
        Returns: {
          course_id: string
          course_name: string
          last_played: string
          leader_side: string
          rival_wins: number
          rounds_played: number
          ties: number
          user_wins: number
        }[]
      }
      get_round_awards: { Args: { p_score_id: string }; Returns: Json }
      get_round_course_context: {
        Args: { p_whs_score_id: string }
        Returns: {
          avg_to_par_others: number
          best_here: number
          course_id: string
          rank_here: number
          rounds_here: number
          your_avg_to_par: number
        }[]
      }
      get_round_crowns: {
        Args: { p_score_ids: string[] }
        Returns: {
          category: string
          margin: number
          previous_holder_name: string
          whs_score_id: string
        }[]
      }
      get_round_feat_lines: {
        Args: { p_round_ids: string[] }
        Returns: {
          distinct_members_at_detection: number
          feat_kind: string
          global_ordinal: number
          is_owner: boolean
          member_ordinal: number
          member_prev_at: string
          member_rounds: number
          total_rounds_at_detection: number
          whs_score_id: string
        }[]
      }
      get_round_share_cards: {
        Args: { p_message_ids: string[] }
        Returns: {
          course_id: string
          course_name: string
          gross: number
          hole_to_par: number[]
          holes_played: number
          message_id: string
          play_date: string
          to_par: number
          whs_score_id: string
        }[]
      }
      get_screen_analytics: {
        Args: { p_days?: number }
        Returns: {
          area: string
          events_fired: number
          is_dev: boolean
          label: string
          median_dwell_sec: number
          prev_views: number
          route_pattern: string
          trend_pct: number
          unique_sessions: number
          unique_users: number
          views: number
        }[]
      }
      get_screen_event_paths: {
        Args: { p_route_pattern: string }
        Returns: {
          raw_path: string
        }[]
      }
      get_season_calendar: {
        Args: Record<PropertyKey, never>
        Returns: {
          color: string
          days_remaining: number
          days_until_start: number
          description: string
          duration_days: number
          end_date: string
          icon: string
          is_current: boolean
          name: string
          prize_claimed: boolean
          prize_description: string
          season_id: string
          season_number: number
          season_winner_courses: number
          season_winner_user_id: string
          sponsor_name: string
          sponsor_url: string
          start_date: string
          status: string
          tagline: string
        }[]
      }
      get_season_improvement_leaderboard: {
        Args: {
          p_club_id?: string
          p_country?: string
          p_current_user_id?: string
          p_limit?: number
          p_offset?: number
          p_scope: string
        }
        Returns: {
          club_name: string
          current_handicap: number
          display_name: string
          improvement: number
          primary_club_id: string
          profile_photo_url: string
          rank: number
          season_start_handicap: number
          user_id: string
          username: string
        }[]
      }
      get_season_race: {
        Args: { p_limit?: number; p_user_id?: string }
        Returns: {
          avatar_url: string
          crowns_taken: number
          days_left: number
          display_name: string
          is_viewer: boolean
          rank: number
          season_name: string
          season_quarter: number
          user_id: string
        }[]
      }
      get_season_recap: {
        Args: {
          scope_param?: Database["public"]["Enums"]["leaderboard_scope"]
          season_key_param: string
        }
        Returns: Json
      }
      get_share_prompt_candidates: {
        Args: { p_day_start: string }
        Returns: {
          category: string
          course_country: string
          course_id: string
          course_name: string
          created_at: string
          notif_id: string
          notif_type: string
          whs_score_id: string
        }[]
      }
      get_similar_handicap_leaderboard: {
        Args: {
          p_current_user_id?: string
          p_target_handicap: number
          p_window_size?: number
        }
        Returns: {
          avatar_url: string
          club_name: string
          display_name: string
          handicap_index: number
          is_current_user: boolean
          rank: number
          user_id: string
          username: string
        }[]
      }
      get_social_list: {
        Args: {
          p_direction: string
          p_filter?: string
          p_offset?: number
          p_page_size?: number
          p_profile_actor_id: string
          p_profile_actor_type: string
          p_viewer_id: string
        }
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          business_category: string
          business_location: string
          business_slug: string
          display_name: string
          followed_at: string
          friend_status: string
          handicap_index: number
          home_club: string
          mutual_count: number
          mutual_usernames: Json
          profile_type: string
          total_count: number
          username: string
          viewer_follows: boolean
        }[]
      }
      get_standout_feats: {
        Args: {
          p_region_kind?: string
          p_region_value?: string
          p_viewer?: string
          p_window?: string
        }
        Returns: {
          denominator_unit: string
          events_window: number
          feat_kind: string
          hole_no: number
          hole_par: number
          hole_strokes: number
          latest_course_id: string
          latest_course_name: string
          latest_display_name: string
          latest_photo_url: string
          latest_play_date: string
          latest_score_id: string
          latest_user_id: string
          viewer_year_events: number
          year_denominator: number
          year_events: number
        }[]
      }
      get_standout_rounds: {
        Args: {
          p_band?: string
          p_competition?: string
          p_course_id?: string
          p_courses?: string
          p_limit?: number
          p_min_delta?: number
          p_min_prior?: number
          p_per_course?: number
          p_region_kind?: string
          p_region_value?: string
          p_scope?: string
          p_viewer: string
          p_window?: string
        }
        Returns: {
          avg_topar: number
          best_topar: number
          course_handicap: number
          course_id: string
          course_name: string
          course_par: number
          delta: number
          display_name: string
          gross_score: number
          is_competition: boolean
          last_better: string
          net_score: number
          play_date: string
          pos: number
          prior_n: number
          profile_photo_url: string
          user_id: string
          whs_score_id: string
        }[]
      }
      get_stat_browse_courses: {
        Args: {
          p_country?: string
          p_lens?: string
          p_limit?: number
          p_offset?: number
          p_region?: string
        }
        Returns: {
          all_rounds: number
          avg_to_par: number
          community_rating: number
          country: string
          course_id: string
          course_record: number
          global_rank: number
          image_url: string
          members: number
          name: string
          open_crowns: number
          played_members: number
          region: string
          regional_rank: number
          review_count: number
          rounds: number
          sub_country: string
          tee_label: string
          total_count: number
          total_yards: number
        }[]
      }
      get_stat_browse_facets: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_story_engagement: {
        Args: {
          p_actor_id?: string
          p_actor_type?: string
          p_ids: string[]
          p_target_type: string
        }
        Returns: {
          comment_count: number
          like_count: number
          target_id: string
          viewer_liked: boolean
        }[]
      }
      get_stroke_index_verdict: { Args: { p_course_id: string }; Returns: Json }
      get_suggested_businesses: {
        Args: { p_limit?: number }
        Returns: {
          business_id: string
          category: string
          city: string
          distance_miles: number
          followers: number
          is_verified: boolean
          logo_url: string
          name: string
          reason_type: string
          slug: string
        }[]
      }
      get_suggested_creators: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          avatar_url: string
          display_name: string
          handicap: number
          home_course: string
          is_followed: boolean
          is_verified: boolean
          total_engagement: number
          user_id: string
          username: string
          video_count: number
        }[]
      }
      get_suggested_dm_users: {
        Args: { p_limit?: number }
        Returns: {
          display_name: string
          eg_handicap_index: number
          home_club: string
          id: string
          profile_photo_url: string
          reason: string
          reason_detail: string
          tier: number
          username: string
        }[]
      }
      get_suggested_feed: {
        Args: {
          p_boost_country_match?: number
          p_boost_followed?: number
          p_boost_mutual_friends?: number
          p_boost_rated_course?: number
          p_boost_top100_list?: number
          p_cursor?: string
          p_engagement_per_comment?: number
          p_engagement_per_like?: number
          p_entropy_floor?: number
          p_entropy_range?: number
          p_freshness_base?: number
          p_freshness_half_life_hours?: number
          p_mode?: string
          p_page_size?: number
          p_review_bonus?: number
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          country_match: boolean
          course_avg_overall_score: number
          course_id: string
          course_name: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          mutual_friends_count: number
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_tags: Json
          post_type: string
          post_user_id: string
          poster_url: string
          rated_post_course: boolean
          review_clubhouse_score: number
          review_condition_score: number
          review_course_country: string
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_course_region: string
          review_course_sub_country: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          review_text: string
          share_count: number
          source_review_id: string
          stream_id: string
          top100_list_match: boolean
          tournament_meta: Json
          width: number
        }[]
      }
      get_suggested_feed_v3: {
        Args: {
          p_cursor?: string
          p_mode?: string
          p_page_size?: number
          p_seen_post_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          country_match: boolean
          course_avg_overall_score: number
          course_id: string
          course_name: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          mutual_friends_count: number
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_tags: Json
          post_type: string
          post_user_id: string
          post_whs_score_id: string
          poster_url: string
          rated_post_course: boolean
          review_clubhouse_score: number
          review_condition_score: number
          review_course_country: string
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_course_region: string
          review_course_sub_country: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          review_text: string
          share_count: number
          source_review_id: string
          stream_id: string
          top100_list_match: boolean
          tournament_meta: Json
          width: number
        }[]
      }
      get_suggested_golfers: {
        Args: { p_limit?: number }
        Returns: {
          display_name: string
          handicap_index: number
          mutual_count: number
          profile_photo_url: string
          reason_club_name: string
          reason_course_name: string
          reason_type: string
          recent_rounds: number
          rounds_total: number
          user_id: string
          username: string
        }[]
      }
      get_suggestion_covers: {
        Args: { p_business_ids: string[]; p_user_ids: string[] }
        Returns: {
          cover_url: string
          id: string
          kind: string
          source: string
        }[]
      }
      get_system_state_history: { Args: { p_days?: number }; Returns: Json }
      get_thread: {
        Args: { p_before?: string; p_conversation_id: string; p_limit?: number }
        Returns: {
          attachments: Json
          body: string
          conversation_id: string
          created_at: string
          deleted_at: string
          edited_at: string
          id: string
          metadata: Json
          reactions: Json
          reply_preview: Json
          reply_to_id: string
          sender_actor_id: string
          sender_actor_type: string
          sender_avatar_url: string
          sender_name: string
          sender_user_id: string
          sender_username: string
          sender_verified: boolean
          type: string
        }[]
      }
      get_top_ten_block: { Args: { p_owner: string }; Returns: Json }
      get_top_ten_chart: {
        Args: { p_cohort?: string; p_limit?: number }
        Returns: Json
      }
      get_top_ten_post_blocks: {
        Args: { p_post_ids: string[] }
        Returns: {
          block: Json
          headline: string
          kind: string
          owner_id: string
          post_id: string
        }[]
      }
      get_top_video_reviews:
        | {
            Args: {
              days_back?: number
              p_region_slug?: string
              result_limit?: number
            }
            Returns: {
              aspect_ratio: number
              avatar_url: string
              comments_count: number
              course_id: string
              course_location: string
              course_name: string
              course_slug: string
              created_at: string
              display_name: string
              engagement_score: number
              likes_count: number
              post_id: string
              rating: number
              review_id: string
              review_snippet: string
              review_text: string
              thumbnail_url: string
              user_id: string
              username: string
              video_url: string
            }[]
          }
        | {
            Args: {
              days_back?: number
              p_region_slug?: string
              p_sort_by?: string
              result_limit?: number
            }
            Returns: {
              aspect_ratio: number
              avatar_url: string
              comments_count: number
              course_id: string
              course_location: string
              course_name: string
              course_slug: string
              created_at: string
              display_name: string
              engagement_score: number
              likes_count: number
              post_id: string
              rating: number
              review_id: string
              review_snippet: string
              review_text: string
              thumbnail_url: string
              user_id: string
              username: string
              video_url: string
            }[]
          }
      get_top100_course_insights: {
        Args: { target_course_id: string; target_user_id: string }
        Returns: Json
      }
      get_top100_course_leaderboard:
        | {
            Args: {
              p_country?: string
              p_current_user_id?: string
              p_limit?: number
              p_offset?: number
              p_sort_by?: string
              p_sort_order?: string
              p_time_period?: string
            }
            Returns: {
              avg_rating: number
              city: string
              club_name: string
              country: string
              course_id: string
              course_name: string
              has_played: boolean
              image_url: string
              rank: number
              rank_change: number
              rating_count: number
              region: string
              total_rounds: number
            }[]
          }
        | {
            Args: {
              p_country?: string
              p_current_user_id?: string
              p_limit?: number
              p_offset?: number
              p_sort_by?: string
              p_sort_order?: string
              p_sub_country?: string
              p_time_period?: string
            }
            Returns: {
              avg_rating: number
              city: string
              club_name: string
              country: string
              course_id: string
              course_name: string
              has_played: boolean
              image_url: string
              rank: number
              rank_change: number
              rating_count: number
              region: string
              total_rounds: number
            }[]
          }
      get_top100_course_movers: {
        Args: {
          limit_param?: number
          scope_param?: string
          time_range_param?: string
        }
        Returns: {
          country: string
          course_id: string
          course_name: string
          list_slug: string
          plays_delta: number
          rating_delta: number
          sub_country: string
          thumbnail_url: string
        }[]
      }
      get_top100_discover_recommendations: {
        Args: { limit_param?: number; target_user_id: string }
        Returns: {
          content: string
          course_id: string
          course_name: string
          created_at: string
          engagement_score: number
          list_rank: number
          list_slug: string
          post_id: string
          short_label: string
        }[]
      }
      get_top100_friend_recent_activity: {
        Args: {
          limit_param?: number
          scope_param?: string
          time_range_param?: string
        }
        Returns: {
          country: string
          course_id: string
          course_name: string
          friend_avatar_url: string
          friend_id: string
          friend_name: string
          list_slug: string
          played_at: string
          rating: number
          sub_country: string
          thumbnail_url: string
        }[]
      }
      get_top100_friends_snapshot: {
        Args: { target_user_id: string }
        Returns: Json
      }
      get_top100_golfer_rank_baseline: {
        Args: { p_list_slug: string }
        Returns: {
          course_id: string
          golfer_position: number
          snapshot_date: string
        }[]
      }
      get_top100_leaderboard: {
        Args: {
          current_user_id?: string
          limit_param?: number
          offset_param?: number
          scope_param?: string
          time_range_param?: string
        }
        Returns: {
          display_name: string
          global_rank: number
          home_club: string
          is_friend: boolean
          last_activity: string
          primary_club_id: string
          profile_photo_url: string
          regional_rank: number
          top100_courses_played: number
          user_id: string
          username: string
        }[]
      }
      get_top100_list_progress: {
        Args: {
          p_list_slug: string
          p_owner_user_id: string
          p_viewer_user_id: string
        }
        Returns: {
          country: string
          course_id: string
          course_name: string
          global_rank: number
          is_owner_played: boolean
          is_viewer_played: boolean
          owner_rating: number
          owner_rating_id: string
          rank: number
          region: string
          thumbnail_image: string
        }[]
      }
      get_top100_lists_with_hero_courses: {
        Args: { target_user_id?: string }
        Returns: {
          hero_course_country: string
          hero_course_id: string
          hero_course_name: string
          hero_course_rank: number
          hero_course_region: string
          hero_course_thumbnail: string
          list_id: string
          list_name: string
          list_short_label: string
          list_slug: string
          played_count: number
          total_courses: number
        }[]
      }
      get_top100_progress_for_user: {
        Args: { target_user_id: string }
        Returns: Json
      }
      get_top100_season_stats: {
        Args: {
          season_end?: string
          season_start?: string
          target_user_id: string
        }
        Returns: Json
      }
      get_tour_field_form: {
        Args: { p_tour: string; p_year: number }
        Returns: {
          player_id: string
          starts: Json
        }[]
      }
      get_tour_hole_averages: {
        Args: { p_tour: string; p_year: number }
        Returns: {
          bogey_rate: number
          holes: number
          par3: number
          par4: number
          par5: number
          players: number
        }[]
      }
      get_tour_scorecard_stats: {
        Args: { p_tour: string; p_year: number }
        Returns: {
          birdies_per_round: number
          bogey_rate: number
          holes: number
          par3: number
          par4: number
          par5: number
          player_id: string
          rounds: number
          scoring_avg: number
        }[]
      }
      get_tour_standings_movement: {
        Args: { p_tour: string; p_year: number }
        Returns: {
          moved: number
          player_key: string
        }[]
      }
      get_tournament_circle_rank: {
        Args: { p_tournament_id: string }
        Returns: {
          ahead: number
          circle_pickers: number
          level: number
        }[]
      }
      get_tournament_course_holes: {
        Args: { p_tournament_id: string }
        Returns: {
          course_name: string
          course_par: number
          hole_no: number
          par: number
          yards: number
        }[]
      }
      get_tournament_hole_analysis: {
        Args: { p_round?: number; p_tournament_id: string }
        Returns: Json
      }
      get_tournament_hole_averages: {
        Args: {
          p_min_players?: number
          p_round_number: number
          p_tournament_id: string
        }
        Returns: {
          field_avg: number
          hole_number: number
          par: number
          players: number
        }[]
      }
      get_tournament_pick_state: {
        Args: { p_tournament_id: string }
        Returns: {
          closed: boolean
          followed_best: Json
          followed_pickers: number
          followed_top: Json
          locked: boolean
          locks_at: string
          my_percentile: number
          my_player_id: string
          my_player_name: string
          my_position: number
          my_score: number
          my_status: string
          my_still_in_field: boolean
          my_thru: number
          my_tied: boolean
          picked_at: string
        }[]
      }
      get_tournament_picks_board: {
        Args: { p_tournament_id: string }
        Returns: {
          display_name: string
          is_followed: boolean
          is_viewer: boolean
          player_id: string
          player_name: string
          profile_photo_url: string
          user_id: string
          username: string
        }[]
      }
      get_tournament_venue_record: {
        Args: { p_tournament_id: string }
        Returns: {
          course_id: string
          course_name: string
          course_place: string
          list_label: string
          list_rank: number
          rating: number
          review_count: number
        }[]
      }
      get_tournament_week_facts: {
        Args: { p_tournament_id: string }
        Returns: Json
      }
      get_trending_courses: {
        Args: { p_days_back?: number; p_limit?: number; p_region_slug?: string }
        Returns: {
          country: string
          course_id: string
          course_name: string
          global_rank: number
          post_count: number
          review_count: number
          sub_country: string
          thumbnail_image: string
          trending_score: number
        }[]
      }
      get_trending_top100_moments: {
        Args: { days_param: number; limit_param: number }
        Returns: {
          content: string
          course_id: string
          course_name: string
          created_at: string
          engagement_score: number
          list_rank: number
          list_slug: string
          post_id: string
          short_label: string
        }[]
      }
      get_trophy_aggregates: {
        Args: {
          p_connection_id: string
          p_from_date?: string
          p_to_date?: string
          p_user_id: string
        }
        Returns: Json
      }
      get_under_threat: {
        Args: { p_course_id?: string; p_limit?: number; p_user_id: string }
        Returns: {
          attained_at: string
          category: string
          category_label: string
          challenger_active_7d: boolean
          challenger_avatar: string
          challenger_name: string
          challenger_user_id: string
          challenger_value: number
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          gap: number
          hero_image_url: string
          my_value: number
          threat_score: number
        }[]
      }
      get_unread_notification_count: {
        Args: { p_actor_id?: string; p_actor_type?: string; p_user_id: string }
        Returns: number
      }
      get_user_achievements_for_viewer: {
        Args: { p_user_id: string }
        Returns: {
          badge_id: string
          category: string
          color_token: string
          counter_metric: string
          counter_tier: number
          counter_tiers: Json
          counter_value: number
          description: string
          display_order: number
          earned_at: string
          first_seen_at: string
          icon_name: string
          is_earned: boolean
          kind: string
          rarity: string
          seen_by_user: boolean
          title: string
        }[]
      }
      get_user_business_ids: {
        Args: { p_user_profile_id: string }
        Returns: string[]
      }
      get_user_business_role: {
        Args: { p_business_id: string; p_user_profile_id: string }
        Returns: string
      }
      get_user_businesses: {
        Args: { p_user_id: string }
        Returns: {
          business_category: string
          business_id: string
          business_is_verified: boolean
          business_location: string
          business_logo_url: string
          business_name: string
          business_slug: string
          member_role: string
        }[]
      }
      get_user_championship_status: {
        Args: { p_season_id?: string; p_user_id: string }
        Returns: {
          active_streak_days: number
          best_rank_this_season: number
          closest_rival_gap: number
          closest_rival_name: string
          courses_logged: number
          courses_to_promotion: number
          days_remaining: number
          division_id: string
          division_name: string
          division_ring_color: string
          global_rank: number
          longest_streak_this_season: number
          next_division_name: string
          rank_change_today: number
          rank_change_week: number
          rivals_ahead: number
          rivals_count: number
          season_ends_at: string
          season_id: string
          season_name: string
          zone_type: string
        }[]
      }
      get_user_combination_achievements: {
        Args: { p_user_id: string }
        Returns: {
          achievement_id: string
          achievement_name: string
          current_progress: number
          description: string
          is_earned: boolean
          progress_details: Json
          target_value: number
          tier_name: string
        }[]
      }
      get_user_course_anchored_content: {
        Args: {
          p_format?: string
          p_limit_per_course?: number
          p_mood?: string
          p_source?: string
          p_user_id: string
        }
        Returns: {
          content_count: number
          course_country: string
          course_id: string
          course_name: string
          recent_post_ids: string[]
        }[]
      }
      get_user_exploration_status: {
        Args: { p_user_id: string }
        Returns: {
          continent_list: string[]
          continents_count: number
          countries_count: number
          country_list: string[]
          friends_rank: number
          global_rank: number
          region_list: string[]
          regions_count: number
        }[]
      }
      get_user_home_club_courses: {
        Args: { p_user_id: string }
        Returns: {
          best_category: string
          best_rank: number
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          course_thumbnail: string
          course_type: string
          home_club_name: string
          last_played_date: string
          legend_titles: number
          podium_positions: number
          rounds_played: number
          top_10_positions: number
        }[]
      }
      get_user_legend_status: {
        Args: { p_user_id: string }
        Returns: {
          best_attained_at: string
          best_category: string
          best_course_id: string
          best_course_name: string
          best_rank: number
          legend_titles: number
          podium_positions: number
          top_10_positions: number
        }[]
      }
      get_user_medal_count: { Args: { p_user_id: string }; Returns: number }
      get_user_mention_signals_30d: {
        Args: { p_since: string; p_user_id: string }
        Returns: {
          mentions_count: number
          unique_mentioners_count: number
        }[]
      }
      get_user_passport: {
        Args: { p_user_id: string }
        Returns: {
          avg_rating_given: number
          countries_played: number
          courses_played: number
          first_play_year: number
          friends_courses_to_try: number
          reviews_written: number
          top_100_played: number
          wishlist_count: number
        }[]
      }
      get_user_played_courses: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          best_category: string
          best_rank: number
          course_country: string
          course_id: string
          course_name: string
          course_region: string
          course_thumbnail: string
          course_type: string
          last_played_date: string
          legend_titles: number
          podium_positions: number
          rounds_played: number
          top_10_positions: number
        }[]
      }
      get_user_podium_proximity: {
        Args: {
          p_division_id?: string
          p_scope?: string
          p_time_filter?: string
          p_user_id: string
        }
        Returns: {
          courses_to_podium: number
          is_on_podium: boolean
          third_place_courses: number
          user_position: number
        }[]
      }
      get_user_position_change: {
        Args: { p_days_back?: number; p_user_id: string }
        Returns: number
      }
      get_user_recent_achievements: {
        Args: { limit_param?: number; user_id_param: string }
        Returns: {
          achievement_data: Json
          achievement_type: string
          created_at: string
          id: string
        }[]
      }
      get_user_streak_achievements: {
        Args: { p_user_id: string }
        Returns: {
          achievement_id: string
          achievement_name: string
          current_progress: number
          earned_at: string
          is_earned: boolean
          threshold_months: number
          tier_name: string
        }[]
      }
      get_user_streaks: {
        Args: { p_user_id: string }
        Returns: {
          best_count: number
          best_ended_at: string
          best_started_at: string
          current_count: number
          current_started_at: string
          freeze_credits: number
          freeze_refill_at: string
          is_active: boolean
          recent_activity_days: number[]
          streak_type: string
          unit: string
        }[]
      }
      get_user_tier_unlocks: {
        Args: { p_user_id: string }
        Returns: {
          tier_id: string
          unlocked_at: string
        }[]
      }
      get_user_top100_course_ids: {
        Args: { target_user_id: string }
        Returns: string[]
      }
      get_user_top100_courses_count: {
        Args: { user_id_param: string }
        Returns: number
      }
      get_user_top100_intent: {
        Args: { target_user_id: string }
        Returns: Json
      }
      get_users_paged: {
        Args: { p_limit?: number; p_offset?: number; q?: string }
        Returns: {
          created_at: string
          display_name: string
          email: string
          home_club: string
          id: string
          last_sign_in_at: string
          role: string
          total_count: number
          username: string
        }[]
      }
      get_verified_amateurs: {
        Args: { p_user_ids: string[] }
        Returns: {
          user_id: string
        }[]
      }
      get_verified_members: {
        Args: { p_user_ids: string[] }
        Returns: {
          user_id: string
        }[]
      }
      get_video_of_the_week: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          caption: string
          comment_count: number
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          hls_url: string
          is_verified: boolean
          like_count: number
          post_id: string
          post_tags: Json
          thumbnail_url: string
          user_id: string
          username: string
          why_ai: string
        }[]
      }
      get_viewer_standing:
        | {
            Args: { p_viewer: string }
            Returns: {
              board: string
              course_id: string
              course_name: string
              delta: number
              field_now: number
              image_url: string
              last_change_at: string
              rank_now: number
              rank_then: number
              region: string
              sub_country: string
            }[]
          }
        | {
            Args: { p_board: string; p_viewer: string }
            Returns: {
              board: string
              course_id: string
              course_name: string
              delta: number
              field_now: number
              image_url: string
              last_change_at: string
              rank_now: number
              rank_then: number
              region: string
              sub_country: string
            }[]
          }
      get_viewer_standing_boards: {
        Args: { p_viewer: string }
        Returns: {
          board: string
          courses: number
        }[]
      }
      get_visible_handicaps: {
        Args: { p_ids: string[] }
        Returns: {
          eg_handicap_index: number
          handicap_index: number
          manual_handicap_index: number
          user_id: string
        }[]
      }
      get_waitlist_display: {
        Args: { _country_id: string }
        Returns: {
          already_joined: boolean
          show_count: boolean
          total: number
        }[]
      }
      get_wall_medals: {
        Args: { p_user_ids: string[] }
        Returns: {
          medals: number
          user_id: string
        }[]
      }
      get_watch_businesses: {
        Args: { p_limit?: number }
        Returns: {
          business_id: string
          category: string
          city: string
          country: string
          latest_video_at: string
          logo_url: string
          name: string
          region: string
          video_count: number
        }[]
      }
      get_watch_category_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          post_count: number
        }[]
      }
      get_watch_course_videos: {
        Args: { p_before?: string; p_limit?: number }
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          region: string
          stream_id: string
          width: number
        }[]
      }
      get_watch_featured: {
        Args: { p_limit?: number }
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          comment_count: number
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          rank: number
          reason: string
          score: number
          stream_id: string
          width: number
        }[]
      }
      get_watch_hub_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          clip_count: number
          video_count: number
        }[]
      }
      get_watch_lead: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          comment_count: number
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          reason: string
          stream_id: string
          width: number
        }[]
      }
      get_watch_mixed_grid: {
        Args: {
          p_cursor?: string
          p_filter?: string
          p_page_size?: number
          p_seen_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_logo_url: string
          business_name: string
          comment_count: number
          course_id: string
          course_name: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_username: string
          derived_format: string
          duration_seconds: number
          height: number
          hls_url: string
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_country: string
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_course_region: string
          review_course_sub_country: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          review_text: string
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_watch_mixed_grid_v2: {
        Args: {
          p_cursor?: string
          p_filter?: string
          p_page_size?: number
          p_seen_ids?: string[]
          p_user_id: string
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_logo_url: string
          business_name: string
          comment_count: number
          course_id: string
          course_name: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_username: string
          derived_format: string
          duration_seconds: number
          height: number
          hls_url: string
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_country: string
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_course_region: string
          review_course_sub_country: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          review_text: string
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_watch_most_loved_this_week: {
        Args: {
          p_format?: string
          p_limit?: number
          p_mood?: string
          p_user_id?: string
          p_window?: string
        }
        Returns: {
          avatar_url: string
          caption: string
          comment_count: number
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          engagement_score: number
          format: string
          hls_url: string
          is_verified: boolean
          like_count: number
          post_id: string
          thumbnail_url: string
          user_id: string
          username: string
        }[]
      }
      get_watch_of_the_week: {
        Args: { p_mood?: string; p_user_id?: string }
        Returns: {
          avatar_url: string
          caption: string
          comment_count: number
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          format: string
          hls_url: string
          is_verified: boolean
          like_count: number
          post_id: string
          post_tags: Json
          stream_id: string
          thumbnail_url: string
          user_id: string
          username: string
          why_ai: string
        }[]
      }
      get_watch_pros: {
        Args: { p_limit?: number }
        Returns: {
          avatar_url: string
          display_name: string
          pro_body: string
          pro_club: string
          pro_verified_at: string
          user_id: string
          username: string
        }[]
      }
      get_watch_region_courses: {
        Args: { p_region: string }
        Returns: {
          course_id: string
          course_name: string
          videos: number
        }[]
      }
      get_watch_region_videos: {
        Args: {
          p_before?: string
          p_course_id?: string
          p_limit?: number
          p_region: string
        }
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          region: string
          stream_id: string
          width: number
        }[]
      }
      get_watch_regions: {
        Args: Record<PropertyKey, never>
        Returns: {
          courses: number
          is_home: boolean
          latest_at: string
          poster_url: string
          region: string
          videos: number
        }[]
      }
      get_watch_shorts: {
        Args: {
          p_category?: string
          p_cursor?: string
          p_filter?: string
          p_max_duration?: number
          p_mode?: string
          p_page_size?: number
          p_search_query?: string
          p_seen_ids?: string[]
          p_user_id: string
          p_user_lat?: number
          p_user_lng?: number
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_country: string
          course_region: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          share_count: number
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_watch_shorts_v2: {
        Args: {
          p_category?: string
          p_cursor?: string
          p_filter?: string
          p_max_duration?: number
          p_mode?: string
          p_page_size?: number
          p_search_query?: string
          p_seen_ids?: string[]
          p_user_id: string
          p_user_lat?: number
          p_user_lng?: number
          p_viewer_actor_id?: string
          p_viewer_actor_type?: string
        }
        Returns: {
          business_is_verified: boolean
          business_logo_url: string
          business_name: string
          comment_count: number
          course_country: string
          course_region: string
          creator_avatar_url: string
          creator_display_name: string
          creator_is_verified: boolean
          creator_relation: string
          creator_username: string
          display_order: number
          duration_seconds: number
          engagement_score: number
          height: number
          is_followed_by_me: boolean
          is_liked_by_me: boolean
          like_count: number
          media_id: string
          media_type: string
          media_url: string
          post_actor_id: string
          post_actor_type: string
          post_content: string
          post_created_at: string
          post_id: string
          post_status: string
          post_tags: Json
          post_user_id: string
          poster_url: string
          review_clubhouse_score: number
          review_condition_score: number
          review_course_id: string
          review_course_image: string
          review_course_name: string
          review_design_score: number
          review_facilities_score: number
          review_rating: number
          share_count: number
          source_review_id: string
          stream_id: string
          width: number
        }[]
      }
      get_watch_spotlight: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor_id: string
          actor_type: string
          area: string
          avatar_url: string
          courses_filmed: number
          courses_played: number
          display_name: string
          handicap_index: number
          handle: string
          is_verified: boolean
          rounds: number
          videos: number
        }[]
      }
      get_watch_spotlights: {
        Args: { p_limit?: number }
        Returns: {
          actor_id: string
          actor_type: string
          area: string
          avatar_url: string
          courses_filmed: number
          courses_played: number
          display_name: string
          following: boolean
          handicap_index: number
          handle: string
          is_verified: boolean
          rounds: number
          videos: number
        }[]
      }
      get_watch_top100_videos: {
        Args: { p_before?: string; p_limit?: number }
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          list_label: string
          list_rank: number
          list_slug: string
          media_url: string
          post_id: string
          poster_url: string
          region: string
          stream_id: string
          width: number
        }[]
      }
      get_web_course_card: { Args: { p_course_id?: string }; Returns: Json }
      get_web_home_figures: {
        Args: Record<PropertyKey, never>
        Returns: {
          courses_30d: number
          courses_total: number
          holes_30d: number
          holes_total: number
          rounds_30d: number
          rounds_total: number
        }[]
      }
      get_web_popular_courses: {
        Args: { p_limit?: number }
        Returns: {
          area: string
          id: string
          name: string
          rounds: number
        }[]
      }
      get_web_recent_courses: {
        Args: { p_limit?: number }
        Returns: {
          area: string
          id: string
          name: string
          rounds_30d: number
        }[]
      }
      get_week_in_golf: {
        Args: { p_limit?: number; p_user_id?: string }
        Returns: {
          avatar_url: string
          course_country: string
          course_id: string
          course_region: string
          display_name: string
          event_key: string
          event_type: string
          line1: string
          line2: string
          my_reacted: boolean
          occurred_at: string
          rarity: number
          reaction_count: number
          user_id: string
          username: string
          window_days: number
        }[]
      }
      get_weekly_challenge: {
        Args: { p_user_id?: string }
        Returns: {
          avatar_url: string
          challenge_key: string
          challenge_metric: string
          challenge_title: string
          days_left: number
          display_name: string
          is_viewer: boolean
          metric_value: number
          rank: number
          user_id: string
          week_end: string
          week_start: string
        }[]
      }
      get_weekly_pickem: {
        Args: { p_user_id?: string }
        Returns: {
          my_pick: boolean
          no_count: number
          outcome: boolean
          question_id: string
          question_key: string
          question_text: string
          settled: boolean
          week_start: string
          yes_count: number
        }[]
      }
      get_wire_activity: {
        Args: Record<PropertyKey, never>
        Returns: {
          connection_id: string
          course_image: string
          course_name: string
          feat_tone: string
          feat_type: string
          feat_value: string
          friend_avatar: string
          friend_name: string
          friend_user_id: string
          play_date: string
          score_id: string
        }[]
      }
      get_year_improvement_leaderboard: {
        Args: { p_limit?: number; p_viewer: string }
        Returns: {
          current_index: number
          display_name: string
          home_club: string
          improvement: number
          is_tie: boolean
          is_viewer: boolean
          photo_url: string
          pos: number
          rounds_this_year: number
          start_index: number
          started_on: string
          total_members: number
          user_id: string
        }[]
      }
      get_year_leaderboard: {
        Args: { p_limit?: number; p_metric: string; p_viewer: string }
        Returns: {
          courses: number
          display_name: string
          field_avg: number
          home_club: string
          is_tie: boolean
          is_viewer: boolean
          photo_url: string
          pos: number
          total_members: number
          user_id: string
          value: number
        }[]
      }
      gettransactionid: { Args: Record<PropertyKey, never>; Returns: unknown }
      global_search_v2: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_query: string
          p_scope?: string
        }
        Returns: Json
      }
      golf_name_key: { Args: { p: string }; Returns: string }
      has_recently_nudged_whs: {
        Args: { p_recipient_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      immutable_date_trunc_minute: { Args: { ts: string }; Returns: string }
      increment_rate_limit: {
        Args: {
          p_user_id: string
          p_window_start: string
          p_window_type: string
        }
        Returns: undefined
      }
      insert_leaderboard_milestones: {
        Args: { milestones: Json }
        Returns: {
          inserted_count: number
        }[]
      }
      invite_business_member_by_user: {
        Args: {
          p_business_id: string
          p_invitee_user_id: string
          p_role: string
        }
        Returns: Json
      }
      invite_golfer_from_discover: {
        Args: { p_user_id: string }
        Returns: Json
      }
      invite_golfer_to_verification: {
        Args: { _invite_reason?: string; _note?: string; _user_id: string }
        Returns: string
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_business_owner:
        | { Args: { _business_id: string }; Returns: boolean }
        | {
            Args: { p_business_id: string; p_user_profile_id: string }
            Returns: boolean
          }
      is_business_team_member: {
        Args: { p_business: string }
        Returns: boolean
      }
      is_countable_member: { Args: { p_user: string }; Returns: boolean }
      is_eg_synced: { Args: { p_user_id: string }; Returns: boolean }
      is_following_actor: {
        Args: {
          p_target_actor_id: string
          p_target_actor_type: string
          p_target_post_user_id: string
          p_viewer_user_id: string
        }
        Returns: boolean
      }
      is_following_actor_v2: {
        Args: {
          p_target_actor_id: string
          p_target_actor_type: string
          p_target_post_user_id: string
          p_viewer_actor_id: string
          p_viewer_actor_type: string
        }
        Returns: boolean
      }
      is_following_user: {
        Args: { followed: string; follower: string }
        Returns: boolean
      }
      is_full_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_hub_conversation_member: {
        Args: { _conversation_id: string; _user_id?: string }
        Returns: boolean
      }
      is_mobile_device: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_panel_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_thread_member: { Args: { _thread_id: string }; Returns: boolean }
      is_user_blocked: {
        Args: { p_blocked_id: string; p_blocker_id: string }
        Returns: boolean
      }
      link_tournament_venue: {
        Args: {
          p_course_name: string
          p_course_place?: string
          p_venue_name: string
        }
        Returns: {
          course_name: string
          rows_linked: number
          venue_name: string
        }[]
      }
      list_expired_verification_documents: {
        Args: { p_limit?: number }
        Returns: {
          business_id: string
          decided_at: string
          document_path: string
          request_id: string
          retention_days: number
          status: string
        }[]
      }
      log_user_achievement: {
        Args: { p_event: string; p_metadata: Json; p_user_id: string }
        Returns: undefined
      }
      longtransactionsenabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      make_pickem_pick: {
        Args: { p_pick: boolean; p_question_id: string }
        Returns: boolean
      }
      mark_conversation_messages_read: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      mark_message_read: { Args: { p_message_id: string }; Returns: undefined }
      mark_own_feed_posts_seen: {
        Args: { p_post_ids: string[] }
        Returns: number
      }
      mark_surface_seen: {
        Args: { p_seen_at?: string; p_surface_key: string }
        Returns: string
      }
      mark_today_visited: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mark_verification_document_purged: {
        Args: {
          p_document_path: string
          p_error?: string
          p_request_id: string
        }
        Returns: undefined
      }
      match_tour_rankings_players: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      match_whs_course_to_golf_course: {
        Args: { p_country_code?: string; p_whs_name: string }
        Returns: {
          id: string
          match_method: string
          name: string
          region: string
          similarity_score: number
          thumbnail_image: string
        }[]
      }
      msg_add_members: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_conversation_id: string
          p_members: Json
        }
        Returns: undefined
      }
      msg_block: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_blocked_actor_id: string
          p_blocked_actor_type: string
        }
        Returns: undefined
      }
      msg_can_act_as: {
        Args: { p_actor_id: string; p_actor_type: string }
        Returns: boolean
      }
      msg_create_group: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_avatar_url?: string
          p_members: Json
          p_title: string
        }
        Returns: string
      }
      msg_delete: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_message_id: string
        }
        Returns: undefined
      }
      msg_delete_group: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_conversation_id: string
        }
        Returns: undefined
      }
      msg_dm_key: {
        Args: { a_id: string; a_type: string; b_id: string; b_type: string }
        Returns: string
      }
      msg_edit: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_body: string
          p_message_id: string
        }
        Returns: undefined
      }
      msg_is_admin: {
        Args: {
          p_actor_id: string
          p_actor_type: string
          p_conversation_id: string
        }
        Returns: boolean
      }
      msg_is_member: { Args: { p_conversation_id: string }; Returns: boolean }
      msg_leave: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_conversation_id: string
        }
        Returns: undefined
      }
      msg_mark_read: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_conversation_id: string
          p_up_to_message_id: string
        }
        Returns: undefined
      }
      msg_react: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_emoji: string
          p_message_id: string
        }
        Returns: undefined
      }
      msg_remove_member: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_conversation_id: string
          p_target_actor_id: string
          p_target_actor_type: string
        }
        Returns: undefined
      }
      msg_send: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_attachments?: Json
          p_body?: string
          p_client_id?: string
          p_conversation_id: string
          p_metadata?: Json
          p_reply_to_id?: string
          p_type?: string
        }
        Returns: {
          attachments: Json | null
          body: string | null
          client_id: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: string
          metadata: Json | null
          reply_to_id: string | null
          sender_actor_id: string
          sender_actor_type: string
          sender_user_id: string
          type: string
        }
        SetofOptions: {
          from: "*"
          to: "messages"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      msg_set_archive: {
        Args: {
          p_archived: boolean
          p_as_actor_id: string
          p_as_actor_type: string
          p_conversation_id: string
        }
        Returns: undefined
      }
      msg_set_mute: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_conversation_id: string
          p_until: string
        }
        Returns: undefined
      }
      msg_set_role: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_conversation_id: string
          p_role: string
          p_target_actor_id: string
          p_target_actor_type: string
        }
        Returns: undefined
      }
      msg_start_direct: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_target_actor_id: string
          p_target_actor_type: string
        }
        Returns: string
      }
      msg_unblock: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_blocked_actor_id: string
          p_blocked_actor_type: string
        }
        Returns: undefined
      }
      msg_unreact: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_emoji: string
          p_message_id: string
        }
        Returns: undefined
      }
      msg_update_group: {
        Args: {
          p_as_actor_id: string
          p_as_actor_type: string
          p_avatar_url?: string
          p_conversation_id: string
          p_title?: string
        }
        Returns: undefined
      }
      my_rounds_export_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      name_coach: {
        Args: {
          p_business_id?: string
          p_coach_user_id?: string
          p_end?: string
          p_share_name?: boolean
          p_show_on_profile?: boolean
          p_start?: string
        }
        Returns: Json
      }
      nearby_golfers: {
        Args: {
          limit_rows?: number
          max_km?: number
          me: string
          my_lat: number
          my_lng: number
          offset_rows?: number
          only_open?: boolean
          visibility_filter?: string
        }
        Returns: {
          display_name: string
          distance_m: number
          eg_handicap_index: number
          home_club: string
          latitude: number
          longitude: number
          open_to_play: boolean
          profile_photo_url: string
          user_id: string
          username: string
        }[]
      }
      normalise_page_path: { Args: { p_path: string }; Returns: string }
      normalise_tee_marker: {
        Args: { p_raw: string }
        Returns: {
          label_kind: string
          name_scope: string
          tee_label: string
        }[]
      }
      normalize_club_key: { Args: { p_name: string }; Returns: string }
      normalize_college_name: { Args: { name: string }; Returns: string }
      normalize_course_name: { Args: { name: string }; Returns: string }
      normalize_key: { Args: { p_text: string }; Returns: string }
      notifications_minute_bucket: { Args: { ts: string }; Returns: string }
      notify_mention: { Args: { p_mention_id: string }; Returns: undefined }
      notify_moderators: {
        Args: { _data: Json; _message: string; _title: string }
        Returns: undefined
      }
      notify_post_with_tag: {
        Args: { p_post_id: string; p_user_id: string }
        Returns: undefined
      }
      notify_review_with_tag: {
        Args: { p_review_id: string; p_user_id: string }
        Returns: undefined
      }
      notify_video_credits: { Args: { p_post_id: string }; Returns: undefined }
      ordinal_en: { Args: { n: number }; Returns: string }
      owgr_auto_match: { Args: { p_id: string }; Returns: string }
      owgr_country_matches: {
        Args: {
          p_event_country: string
          p_grouping: string
          p_sub_country: string
        }
        Returns: boolean
      }
      owgr_event_date: {
        Args: { p_end: string; p_start: string; p_week: number; p_year: number }
        Returns: string
      }
      owgr_event_key: { Args: { p_name: string }; Returns: string }
      owgr_event_title: { Args: { p_name: string }; Returns: string }
      owgr_event_tokens: { Args: { p_key: string }; Returns: string[] }
      owgr_norm: { Args: { p: string }; Returns: string }
      owgr_register_event: {
        Args: { p_country: string; p_name: string }
        Returns: string
      }
      played_course_ids_for: {
        Args: { p_user_id: string }
        Returns: {
          course_id: string
          via_rating: boolean
          via_round: boolean
          via_tick: boolean
        }[]
      }
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string }
      populate_taggable_entities: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      populate_tour_ranking_wins: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      post_is_round: { Args: { p_post_id: string }; Returns: boolean }
      post_proof_liked: {
        Args: { p_actor_ids: string[]; p_post_id: string; p_since: string }
        Returns: boolean
      }
      post_visible_to_member: {
        Args: { p_member: string; p_post_id: string }
        Returns: boolean
      }
      post_with_count_for_author: {
        Args: { p_post_id: string }
        Returns: number
      }
      posters_to_check: {
        Args: { p_limit?: number }
        Returns: {
          created_at: string
          duration_seconds: number
          media_id: string
          stream_id: string
        }[]
      }
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: string
      }
      postgis_extensions_upgrade: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_full_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_geos_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_build_date: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_revision: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_libjson_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_liblwgeom_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libprotobuf_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libxml_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_proj_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_build_date: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_installed: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_released: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_svn_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_type_name: {
        Args: {
          coord_dimension: number
          geomname: string
          use_new_name?: boolean
        }
        Returns: string
      }
      postgis_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_wagyu_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      pro_results_visible: { Args: { p_user: string }; Returns: boolean }
      process_top_ten_feed_events: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      propose_coach_dates: {
        Args: { p_end?: string; p_link_id: string; p_start: string }
        Returns: Json
      }
      prune_featured_rounds_history: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      prune_leaderboard_snapshots: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      publish_pending_review: {
        Args: { p_media: Json; p_pending_id: string }
        Returns: string
      }
      publish_scheduled_posts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      publish_top_ten_backfill: { Args: { p_limit?: number }; Returns: number }
      queue_due_notifications: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      queue_push_notification: {
        Args: {
          p_body: string
          p_data?: Json
          p_title: string
          p_user_id: string
        }
        Returns: number
      }
      reaction_target_owner: {
        Args: { p_target_id: string; p_target_type: string }
        Returns: string
      }
      rebuild_euro_season_rankings: {
        Args: { p_year?: number }
        Returns: string
      }
      rebuild_top_ten_current: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      recalculate_review_vote_counts: {
        Args: { review_id_param: string }
        Returns: undefined
      }
      recompute_user_top100_milestones: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      record_course_log_impact: {
        Args: { p_course_id?: string; p_user_id: string }
        Returns: {
          courses_after: number
          courses_before: number
          days_remaining: number
          division_after: string
          division_before: string
          division_changed: boolean
          new_streak: number
          promoted: boolean
          rank_after: number
          rank_before: number
          rank_change: number
          rivals_passed: string[]
          season_name: string
        }[]
      }
      record_post_impressions: {
        Args: { p_post_ids: string[] }
        Returns: undefined
      }
      record_system_state: { Args: Record<PropertyKey, never>; Returns: Json }
      recount_review_post_likes: {
        Args: { p_review_id: string }
        Returns: undefined
      }
      recount_round_post_likes: {
        Args: { p_score_id: string }
        Returns: undefined
      }
      redeem_whs_invite: {
        Args: { p_invite_code: string; p_redeemed_by_user_id: string }
        Returns: string
      }
      refresh_college_season_stats: {
        Args: { target_season_id?: string }
        Returns: undefined
      }
      refresh_college_season_stats_auto: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_college_weekly_movers: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_course_tee_sets: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      refresh_discover_feats: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_eagle_leaders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_expired_course_mood_blurbs: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      refresh_gam_league_standings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_hardest_holes_cache: {
        Args: { p_limit?: number }
        Returns: number
      }
      refresh_hero_stories: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_latest_records_cache: {
        Args: { p_limit?: number }
        Returns: undefined
      }
      refresh_legendary_leaders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_page_path_map: { Args: Record<PropertyKey, never>; Returns: Json }
      refresh_top_ten_current: { Args: { p_user: string }; Returns: undefined }
      refresh_toughest_courses_cache: {
        Args: { p_limit?: number; p_min_rounds?: number }
        Returns: undefined
      }
      refresh_whs_handicap_distribution: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reinvite_golfer_verification_request: {
        Args: {
          p_admin_id: string
          p_invite_reason?: string
          p_note?: string
          p_request_id: string
        }
        Returns: Json
      }
      reject_business_verification: {
        Args: {
          _admin_note: string
          _request_id: string
          _review_reason?: string
        }
        Returns: undefined
      }
      reject_course_claim: {
        Args: { _admin_note: string; _request_id: string }
        Returns: undefined
      }
      reject_home_club_request: {
        Args: { p_admin_notes?: string; p_request_id: string }
        Returns: Json
      }
      release_orchestrator_lock: {
        Args: { lock_name: string }
        Returns: boolean
      }
      remap_page_path_map: { Args: Record<PropertyKey, never>; Returns: Json }
      remove_business_member: {
        Args: { p_business_id: string; p_member_user_id: string }
        Returns: Json
      }
      remove_coach_golfer: { Args: { p_link_id: string }; Returns: Json }
      remove_from_business_team: {
        Args: { p_business_id: string; p_user_profile_id: string }
        Returns: Json
      }
      remove_golfer_verification: {
        Args: { p_note?: string; p_reason?: string; p_user_id: string }
        Returns: undefined
      }
      remove_own_pro_status: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      remove_profile_person: { Args: { p_id: string }; Returns: undefined }
      reorder_after_removal: {
        Args: { p_course_ids: string[]; p_user_id: string }
        Returns: undefined
      }
      reorder_top_ten_courses: {
        Args: { p_course_ids: string[]; p_user_id: string }
        Returns: undefined
      }
      request_business_verification: {
        Args: { p_profile_id: string }
        Returns: undefined
      }
      request_club_page: {
        Args: { p_club_name: string; p_manager_email?: string }
        Returns: string
      }
      request_course_claim: {
        Args: {
          _business_id: string
          _club_id: string
          _club_key: string
          _proof_note: string
          _source_course_id: string
        }
        Returns: string
      }
      request_domain_verification: {
        Args: { p_domain: string; p_request_id: string }
        Returns: Json
      }
      request_info_business_verification: {
        Args: {
          _admin_note: string
          _request_id: string
          _review_reason?: string
        }
        Returns: undefined
      }
      request_info_course_claim: {
        Args: { _admin_note: string; _request_id: string }
        Returns: undefined
      }
      request_pro_verification: {
        Args: {
          p_body?: string
          p_club?: string
          p_how_to_check?: string
          p_kind: string
          p_link?: string
          p_membership_number?: string
          p_no_profile?: boolean
          p_tour?: string
          p_tour_code?: string
        }
        Returns: string
      }
      resend_business_invite: { Args: { p_invite_id: string }; Returns: Json }
      reset_watch_personalization: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      resolve_club_course_request: {
        Args: {
          p_admin_notes?: string
          p_course_id: string
          p_request_id: string
        }
        Returns: Json
      }
      resolve_home_club_request: {
        Args: {
          p_admin_notes?: string
          p_club_id: string
          p_request_id: string
        }
        Returns: Json
      }
      resolve_previous_username: {
        Args: { p_username: string }
        Returns: string
      }
      resolve_top_ten: {
        Args: { p_user: string }
        Returns: {
          course_id: string
          is_pinned: boolean
          member_score: number
          pos: number
        }[]
      }
      respond_coach_dates: {
        Args: { p_accept: boolean; p_link_id: string }
        Returns: Json
      }
      respond_coach_link: {
        Args: { p_accept: boolean; p_link_id: string }
        Returns: Json
      }
      respond_profile_person: {
        Args: { p_accept: boolean; p_id: string }
        Returns: string
      }
      retag_hole_photo: {
        Args: { p_hole_no: number; p_id: string }
        Returns: undefined
      }
      review_with_count_for_author: {
        Args: { p_review_id: string }
        Returns: number
      }
      revoke_business_verification: {
        Args: {
          p_admin_id: string
          p_business_id: string
          p_bypass_cooldown?: boolean
          p_note?: string
          p_reason?: string
        }
        Returns: undefined
      }
      rls_public_round_owner_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      rls_round_viewer_user_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      rotate_championship_seasons: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      round_share_card: {
        Args: { p_score_id: string }
        Returns: {
          course_image: string
          course_name: string
          course_par: number
          gross_score: number
          play_date: string
          player_name: string
        }[]
      }
      rpc_explore_trending: {
        Args: { p_limit?: number; p_region_key?: string }
        Returns: {
          aspect_ratio: number
          comments_count: number
          course_id: string
          created_at: string
          display_order: number
          likes_count: number
          media_type: string
          media_url: string
          moment_id: string
          region_key: string
          shares_count: number
          source_id: string
          source_type: string
          stream_id: string
          thumbnail_url: string
          trend_score: number
          user_id: string
        }[]
      }
      run_welcome_dms: { Args: { p_limit?: number }; Returns: Json }
      save_checked_poster: {
        Args: { p_media_id: string; p_poster_url?: string }
        Returns: boolean
      }
      search_coaches: {
        Args: { p_query: string }
        Returns: {
          avatar_url: string
          id: string
          kind: string
          name: string
          slug: string
          subtitle: string
        }[]
      }
      search_course_ids: {
        Args: { p_limit?: number; p_query: string }
        Returns: string[]
      }
      search_empty_state_v2: { Args: Record<PropertyKey, never>; Returns: Json }
      search_fold: { Args: { p: string }; Returns: string }
      search_fold_all: { Args: { p: string }; Returns: string }
      search_golf_clubs: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          country: string
          id: string
          member_count: number
          name: string
          region: string
        }[]
      }
      search_golf_courses: {
        Args: {
          country_filter?: string
          limit_count?: number
          list_slug?: string
          offset_count?: number
          region_slug?: string
          search_query?: string
        }
        Returns: {
          continent: string
          country: string
          country_rank: number
          created_at: string
          description: string
          global_rank: number
          id: string
          latitude: number
          list_memberships: Json
          longitude: number
          name: string
          region: string
          regional_rank: number
          sub_country: string
          thumbnail_image: string
          top100_url: string
          updated_at: string
          usa_rank: number
          website_url: string
        }[]
      }
      search_users_for_team: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          display_name: string
          id: string
          is_verified_golfer: boolean
          profile_photo_url: string
          username: string
        }[]
      }
      seed_user_personal_ranks: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      send_business_welcome: {
        Args: { p_target_business_id: string }
        Returns: undefined
      }
      send_tour_sunday_push: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      send_tour_thursday_push: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      send_user_ping: { Args: { p_recipient_id: string }; Returns: undefined }
      send_welcome_dm: { Args: { p_user_id: string }; Returns: string }
      send_whs_connection_nudge: {
        Args: { p_recipient_id: string }
        Returns: Json
      }
      set_business_access: {
        Args: {
          p_access: string
          p_business_id: string
          p_user_profile_id: string
        }
        Returns: Json
      }
      set_business_mention_hidden: {
        Args: { p_business_id: string; p_hidden: boolean; p_post_id: string }
        Returns: undefined
      }
      set_coach_levels_public: {
        Args: { p_business_id?: string; p_public: boolean }
        Returns: Json
      }
      set_coach_options: {
        Args: { p_share_name: boolean; p_show_on_profile: boolean }
        Returns: Json
      }
      set_coach_results_public: {
        Args: { p_business_id?: string; p_public: boolean }
        Returns: Json
      }
      set_course_played: {
        Args: { p_course_id: string; p_played: boolean }
        Returns: {
          course_id: string
          played: boolean
          via_rating: boolean
          via_round: boolean
          via_tick: boolean
        }[]
      }
      set_home_club: {
        Args: { p_business_id?: string; p_pending_name?: string }
        Returns: undefined
      }
      set_home_clubs: {
        Args: {
          p_additional_business_ids?: string[]
          p_clear_pending?: boolean
          p_primary_business_id: string
        }
        Returns: undefined
      }
      set_line_pick: {
        Args: {
          p_after: number
          p_on: boolean
          p_player_id: string
          p_player_key: string
          p_player_name: string
          p_position: number
          p_tour: string
          p_year: number
        }
        Returns: number
      }
      set_member_job_title: {
        Args: {
          _business_id: string
          _job_title: string
          _member_user_id: string
        }
        Returns: undefined
      }
      set_member_public_visibility: {
        Args: {
          _business_id: string
          _is_public: boolean
          _member_user_id: string
        }
        Returns: undefined
      }
      set_pro_ask_enabled: { Args: { p_on: boolean }; Returns: boolean }
      set_pro_event_par: {
        Args: { p_event_id: string; p_par: number }
        Returns: undefined
      }
      set_pro_player_link: {
        Args: { p_player_id: string; p_user_id: string }
        Returns: undefined
      }
      set_profile_person_title: {
        Args: { p_id: string; p_job_title: string }
        Returns: undefined
      }
      set_tournament_pick: {
        Args: { p_player_id: string; p_tournament_id: string }
        Returns: string
      }
      set_typing_indicator: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      settle_line_picks: { Args: Record<PropertyKey, never>; Returns: number }
      settle_weekly_pickem: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      snapshot_daily_ranks: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      snapshot_sr_player_statistics: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      snapshot_tour_season_rankings: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      soft_delete_business: {
        Args: { _business_id: string }
        Returns: undefined
      }
      soft_delete_review_response: {
        Args: { p_response_id: string }
        Returns: undefined
      }
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | {
            Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }
            Returns: number
          }
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number }
        Returns: string
      }
      st_asewkt: { Args: { "": string }; Returns: string }
      st_asgeojson:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: {
              geom_column?: string
              maxdecimaldigits?: number
              pretty_bool?: boolean
              r: Record<string, unknown>
            }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_asgml:
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
            }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
      st_askml:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string }
        Returns: string
      }
      st_asmarc21: { Args: { format?: string; geom: unknown }; Returns: string }
      st_asmvtgeom: {
        Args: {
          bounds: unknown
          buffer?: number
          clip_geom?: boolean
          extent?: number
          geom: unknown
        }
        Returns: unknown
      }
      st_assvg:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_astext: { Args: { "": string }; Returns: string }
      st_astwkb:
        | {
            Args: {
              geom: unknown
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown[]
              ids: number[]
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown }
        Returns: unknown
      }
      st_buffer:
        | {
            Args: { geom: unknown; options?: string; radius: number }
            Returns: unknown
          }
        | {
            Args: { geom: unknown; quadsegs: number; radius: number }
            Returns: unknown
          }
      st_centroid: { Args: { "": string }; Returns: unknown }
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown }
        Returns: unknown
      }
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_collect: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean
          param_geom: unknown
          param_pctconvex: number
        }
        Returns: unknown
      }
      st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_coorddim: { Args: { geometry: unknown }; Returns: number }
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number }
        Returns: unknown
      }
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_distance:
        | {
            Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean }
            Returns: number
          }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | {
            Args: { geom1: unknown; geom2: unknown; radius: number }
            Returns: number
          }
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | {
            Args: { box: unknown; dx: number; dy: number; dz?: number }
            Returns: unknown
          }
        | {
            Args: {
              dm?: number
              dx: number
              dy: number
              dz?: number
              geom: unknown
            }
            Returns: unknown
          }
      st_force3d: { Args: { geom: unknown; zvalue?: number }; Returns: unknown }
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number }
        Returns: unknown
      }
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number }
        Returns: unknown
      }
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | {
            Args: { area: unknown; npoints: number; seed: number }
            Returns: unknown
          }
      st_geogfromtext: { Args: { "": string }; Returns: unknown }
      st_geographyfromtext: { Args: { "": string }; Returns: unknown }
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string }
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown }
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean
          g: unknown
          max_iter?: number
          tolerance?: number
        }
        Returns: unknown
      }
      st_geometryfromtext: { Args: { "": string }; Returns: unknown }
      st_geomfromewkt: { Args: { "": string }; Returns: unknown }
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown }
      st_geomfromgml: { Args: { "": string }; Returns: unknown }
      st_geomfromkml: { Args: { "": string }; Returns: unknown }
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown }
      st_geomfromtext: { Args: { "": string }; Returns: unknown }
      st_gmltosql: { Args: { "": string }; Returns: unknown }
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean }
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_hexagongrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown }
        Returns: number
      }
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown }
        Returns: Database["public"]["CompositeTypes"]["valid_detail"]
        SetofOptions: {
          from: "*"
          to: "valid_detail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown }
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string }
        Returns: unknown
      }
      st_linefromtext: { Args: { "": string }; Returns: unknown }
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown }
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number }
        Returns: unknown
      }
      st_locatebetween: {
        Args: {
          frommeasure: number
          geometry: unknown
          leftrightoffset?: number
          tomeasure: number
        }
        Returns: unknown
      }
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number }
        Returns: unknown
      }
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makeline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makevalid: {
        Args: { geom: unknown; params: string }
        Returns: unknown
      }
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number }
        Returns: unknown
      }
      st_mlinefromtext: { Args: { "": string }; Returns: unknown }
      st_mpointfromtext: { Args: { "": string }; Returns: unknown }
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown }
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown }
      st_multipointfromtext: { Args: { "": string }; Returns: unknown }
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown }
      st_node: { Args: { g: unknown }; Returns: unknown }
      st_normalize: { Args: { geom: unknown }; Returns: unknown }
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string }
        Returns: unknown
      }
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_perimeter: {
        Args: { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_pointfromtext: { Args: { "": string }; Returns: unknown }
      st_pointm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
        }
        Returns: unknown
      }
      st_pointz: {
        Args: {
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_pointzm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_polyfromtext: { Args: { "": string }; Returns: unknown }
      st_polygonfromtext: { Args: { "": string }; Returns: unknown }
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown }
        Returns: unknown
      }
      st_quantizecoordinates: {
        Args: {
          g: unknown
          prec_m?: number
          prec_x: number
          prec_y?: number
          prec_z?: number
        }
        Returns: unknown
      }
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number }
        Returns: unknown
      }
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string }
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number }
        Returns: unknown
      }
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number }
        Returns: unknown
      }
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown }
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number }
        Returns: unknown
      }
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_squaregrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number }
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number }
        Returns: unknown[]
      }
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown }
        Returns: unknown
      }
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_tileenvelope: {
        Args: {
          bounds?: unknown
          margin?: number
          x: number
          y: number
          zoom: number
        }
        Returns: unknown
      }
      st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_transform:
        | {
            Args: { from_proj: string; geom: unknown; to_proj: string }
            Returns: unknown
          }
        | {
            Args: { from_proj: string; geom: unknown; to_srid: number }
            Returns: unknown
          }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown }
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown }
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | {
            Args: { geom1: unknown; geom2: unknown; gridsize: number }
            Returns: unknown
          }
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown }
      st_wkttosql: { Args: { "": string }; Returns: unknown }
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number }
        Returns: unknown
      }
      stage_course_review: {
        Args: {
          p_clubhouse: number
          p_condition: number
          p_course_id: string
          p_design: number
          p_facilities: number
          p_media_expected: number
          p_rating: number
          p_review?: string
          p_share_to_feed?: boolean
          p_tee_label?: string
          p_verdict?: string
        }
        Returns: string
      }
      stat_browse_total_categories: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      stop_coach: { Args: Record<PropertyKey, never>; Returns: undefined }
      submit_course_review_v2: {
        Args: {
          p_clubhouse: number
          p_condition: number
          p_course_id: string
          p_design: number
          p_facilities: number
          p_rating: number
          p_review?: string
          p_share_to_feed?: boolean
          p_tee_label?: string
          p_verdict?: string
        }
        Returns: Json
      }
      submit_golfer_verification_request: {
        Args: { _evidence_url?: string; _note?: string; _request_id: string }
        Returns: undefined
      }
      submit_golfer_verification_review: {
        Args: { _decision: string; _note?: string; _request_id: string }
        Returns: undefined
      }
      submit_report: {
        Args: {
          p_details?: string
          p_reason?: string
          p_reported_conversation_id?: string
          p_reported_user_id?: string
        }
        Returns: string
      }
      suggest_coach_dates: {
        Args: { p_end?: string; p_link_id: string; p_start: string }
        Returns: Json
      }
      suggest_tournament_venue_matches: {
        Args: { p_limit_per_tournament?: number; p_min_similarity?: number }
        Returns: {
          course_id: string
          course_name: string
          course_place: string
          rn: number
          score: number
          tournament_id: string
          tournament_name: string
          venue_country: string
          venue_name: string
        }[]
      }
      sweep_orphaned_processing_posts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      sync_hole_guide_for_post: {
        Args: { p_post_id: string }
        Returns: undefined
      }
      sync_user_email: {
        Args: { current_email: string; user_id_param: string }
        Returns: undefined
      }
      test_lab_clear_notifications: {
        Args: { p_target_user_id: string; p_test_user_id: string }
        Returns: undefined
      }
      test_lab_clear_relationships: {
        Args: { p_target_user_id: string; p_test_user_id: string }
        Returns: undefined
      }
      test_lab_follow: {
        Args: { p_target_user_id: string; p_test_user_id: string }
        Returns: undefined
      }
      test_lab_insert_notification: {
        Args: {
          p_actor_id: string
          p_created_at?: string
          p_data?: Json
          p_entity_id?: string
          p_entity_type?: string
          p_is_read?: boolean
          p_message?: string
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      test_lab_insert_notifications_batch: {
        Args: { p_notifications: Json }
        Returns: number
      }
      test_lab_send_friend_request: {
        Args: { p_target_user_id: string; p_test_user_id: string }
        Returns: string
      }
      test_lab_unfollow: {
        Args: { p_target_user_id: string; p_test_user_id: string }
        Returns: undefined
      }
      test_lab_update_friend_request: {
        Args: { p_friend_id: string; p_new_status: string; p_user_id: string }
        Returns: undefined
      }
      toggle_comment_like_v2: {
        Args: {
          p_actor_id?: string
          p_actor_type?: string
          p_comment_id: string
        }
        Returns: Json
      }
      toggle_feat_reaction: {
        Args: { p_event_key: string }
        Returns: {
          reacted: boolean
          reaction_count: number
        }[]
      }
      toggle_post_like: {
        Args: {
          p_actor_id?: string
          p_actor_type?: string
          p_liked: boolean
          p_post_id: string
        }
        Returns: Json
      }
      toggle_pro_answer_useful: {
        Args: { p_question_id: string }
        Returns: boolean
      }
      toggle_pro_score_watch: { Args: { p_pro_id: string }; Returns: boolean }
      top_ten_block_json: {
        Args: { p_owner: string; p_viewer: string }
        Returns: Json
      }
      top_ten_feed_eligible: { Args: { p_user: string }; Returns: boolean }
      top_ten_feed_overlap: {
        Args: { p_owner: string; p_viewer: string }
        Returns: number
      }
      top_ten_notify_followers: {
        Args: {
          p_course?: string
          p_kind: string
          p_post: string
          p_user: string
        }
        Returns: number
      }
      top_ten_pronoun: { Args: { p_gender: string }; Returns: string }
      top_ten_public_voters: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_pro: boolean
          user_id: string
        }[]
      }
      top_ten_publish_post: {
        Args: { p_course?: string; p_kind: string; p_user: string }
        Returns: string
      }
      top_ten_snapshot: { Args: { p_user: string }; Returns: string[] }
      tour_tee_alerts_due: {
        Args: { p_grace?: string }
        Returns: {
          round: number
          tee_time: string
          tournament_id: string
          user_id: string
        }[]
      }
      tournament_field_ids: {
        Args: { p_tournament_id: string }
        Returns: string[]
      }
      tournament_finish_percentile: {
        Args: { p_player_id: string; p_tournament_id: string }
        Returns: number
      }
      tournament_pick_is_locked: {
        Args: { p_tournament_id: string }
        Returns: boolean
      }
      tournament_pick_locks_at: {
        Args: { p_tournament_id: string }
        Returns: string
      }
      tournament_scoring_totals:
        | {
            Args: { t_id: string }
            Returns: {
              birdies: number
              bogeys_plus: number
              eagles_or_better: number
              holes_played: number
              pars: number
            }[]
          }
        | {
            Args: { p_id: string; t_id: string }
            Returns: {
              birdies: number
              bogeys_plus: number
              eagles_or_better: number
              holes_played: number
              pars: number
            }[]
          }
      track_profile_analytics_event: {
        Args: {
          p_action_type?: string
          p_content_id?: string
          p_event_type: string
          p_metadata?: Json
          p_profile_id: string
          p_profile_type: string
          p_source?: string
          p_user_id?: string
        }
        Returns: string
      }
      transfer_business_ownership: {
        Args: { p_business_id: string; p_new_owner_user_id: string }
        Returns: Json
      }
      trigger_video_metadata_backfill: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      trigger_watch_editorial_blurb_refresh: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      try_acquire_orchestrator_lock: {
        Args: { lock_name: string }
        Returns: boolean
      }
      unaccent: { Args: { "": string }; Returns: string }
      unblock_user: { Args: { p_blocked_id: string }; Returns: undefined }
      unlockrows: { Args: { "": string }; Returns: number }
      update_business_invite_role: {
        Args: { p_invite_id: string; p_role: string }
        Returns: Json
      }
      update_business_member_role: {
        Args: {
          p_business_id: string
          p_member_user_id: string
          p_new_role: string
        }
        Returns: Json
      }
      update_business_verification_status: {
        Args: { p_notes?: string; p_profile_id: string; p_status: string }
        Returns: undefined
      }
      update_mobile_crop_data: {
        Args: {
          p_crop_height: number
          p_crop_width: number
          p_crop_x: number
          p_crop_y: number
          p_user_id: string
        }
        Returns: undefined
      }
      update_presence: { Args: { p_status: string }; Returns: undefined }
      update_user_personal_rank_order: {
        Args: { p_ordered_course_ids: string[]; p_user_id: string }
        Returns: undefined
      }
      updategeometrysrid: {
        Args: {
          catalogn_name: string
          column_name: string
          new_srid_in: number
          schema_name: string
          table_name: string
        }
        Returns: string
      }
      upsert_business_team_member:
        | {
            Args: {
              p_business_id: string
              p_role: Database["public"]["Enums"]["business_team_role"]
              p_user_profile_id: string
            }
            Returns: undefined
          }
        | {
            Args: {
              p_business_id: string
              p_role: string
              p_user_profile_id: string
            }
            Returns: string
          }
      upsert_whs_course_alias: {
        Args: {
          p_course_id: string
          p_match_method: string
          p_whs_name: string
          p_whs_name_norm: string
        }
        Returns: undefined
      }
      user_is_conversation_participant: {
        Args: { check_user_id: string; conv_id: string }
        Returns: boolean
      }
      user_is_friend_of_host: {
        Args: { _host_id: string; _viewer_id: string }
        Returns: boolean
      }
      user_manages_business: {
        Args: { p_business_id: string }
        Returns: boolean
      }
      user_top100_distinct_counts: {
        Args: { p_user_id: string }
        Returns: {
          course_count: number
          slug: string
        }[]
      }
      user_whs_played_golf_course_ids: {
        Args: { p_user_id: string }
        Returns: {
          course_id: string
        }[]
      }
      vault_create_secret: {
        Args: {
          new_description?: string
          new_name?: string
          new_secret: string
        }
        Returns: string
      }
      vault_decrypt_secret: { Args: { secret_id: string }; Returns: string }
      vault_delete_secret: { Args: { secret_id: string }; Returns: undefined }
      verification_documents_referenced: {
        Args: { p_paths: string[] }
        Returns: {
          document_path: string
        }[]
      }
      verify_domain_code: {
        Args: { p_code: string; p_verification_id: string }
        Returns: Json
      }
      viewer_liked_post: {
        Args: { p_actor_type?: string; p_post_id: string; p_viewer: string }
        Returns: boolean
      }
      viewer_shares_host_club: {
        Args: { _host_id: string; _viewer_id: string }
        Returns: boolean
      }
      watch_explore_rows: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          region: string
          stream_id: string
          width: number
        }[]
      }
      watch_explore_visible: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor_id: string
          actor_type: string
          created_at: string
          like_count: number
          post_id: string
        }[]
      }
      watch_video_rows: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor_id: string
          actor_type: string
          avatar_url: string
          caption: string
          course_id: string
          course_name: string
          created_at: string
          display_name: string
          duration_seconds: number
          handle: string
          height: number
          hls_url: string
          is_verified: boolean
          like_count: number
          media_url: string
          post_id: string
          poster_url: string
          region: string
          stream_id: string
          width: number
        }[]
      }
      watch_visible_video_posts: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor_id: string
          actor_type: string
          created_at: string
          like_count: number
          post_id: string
        }[]
      }
      whs_connection_publicly_visible: {
        Args: { p_connection_id: string }
        Returns: boolean
      }
      whs_course_handicap: {
        Args: {
          p_course_rating: number
          p_index: number
          p_par: number
          p_slope_rating: number
        }
        Returns: number
      }
      whs_imported_counts: {
        Args: { p_connection_id: string }
        Returns: {
          courses: number
          friends: number
          rounds: number
        }[]
      }
      whs_mapping_attach_threshold: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      whs_mapping_is_failure_method: {
        Args: { p_match_method: string }
        Returns: boolean
      }
      whs_mapping_row_eligible: {
        Args: {
          p_golf_course_id: string
          p_match_confidence: number
          p_match_method: string
          p_matched_at: string
          p_reviewed_at: string
          p_whs_course_id: string
        }
        Returns: boolean
      }
      whs_score_publicly_visible: {
        Args: { p_score_id: string }
        Returns: boolean
      }
      withdraw_pro_verification: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      admin_role: "none" | "moderator" | "limited" | "full"
      app_role: "admin" | "moderator" | "user" | "limited_admin"
      badge_category: "top_100_courses" | "engagement" | "community" | "special"
      badge_tier: "bronze" | "silver" | "gold" | "platinum" | "diamond"
      business_team_role: "owner" | "admin" | "director" | "coach" | "staff"
      business_type:
        | "golf_club"
        | "pro_shop"
        | "teaching_academy"
        | "tour_event"
        | "other"
      continent:
        | "North America"
        | "South America"
        | "Europe"
        | "Asia"
        | "Africa"
        | "Oceania"
      course_type:
        | "links"
        | "parkland"
        | "heathland"
        | "desert"
        | "mountain"
        | "coastal"
        | "mixed"
        | "resort"
      creator_event_type:
        | "impression"
        | "profile_visit"
        | "follow"
        | "unfollow"
        | "post_view"
        | "post_like"
        | "post_unlike"
        | "post_comment"
        | "post_save"
        | "post_unsave"
        | "post_share"
        | "cta_click"
        | "external_link_click"
      creator_team_role: "owner" | "admin" | "editor" | "analyst"
      leaderboard_scope:
        | "global"
        | "gbi"
        | "europe"
        | "usa"
        | "friends"
        | "nearby"
      leaderboard_time_range: "all_time" | "this_year" | "this_month"
      milestone_type:
        | "new_personal_best"
        | "entered_rank_tier"
        | "fast_climber"
        | "top_percentile"
        | "overtook_rivals"
      ping_format: "NINE" | "EIGHTEEN" | "RANGE" | "CASUAL"
      ping_response_state: "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED"
      ping_status: "ACTIVE" | "MATCHING" | "CLOSED"
      ping_visibility: "FRIENDS" | "NEARBY" | "ALL"
      post_visibility: "anyone" | "followers" | "private"
      user_type:
        | "individual"
        | "club"
        | "pro_shop"
        | "academy"
        | "tour_event"
        | "other"
        | "brand"
        | "creator"
        | "personal"
      whs_provider: "england_golf"
    }
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null
        geom: unknown
      }
      valid_detail: {
        valid: boolean | null
        reason: string | null
        location: unknown
      }
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      admin_role: ["none", "moderator", "limited", "full"],
      app_role: ["admin", "moderator", "user", "limited_admin"],
      badge_category: ["top_100_courses", "engagement", "community", "special"],
      badge_tier: ["bronze", "silver", "gold", "platinum", "diamond"],
      business_team_role: ["owner", "admin", "director", "coach", "staff"],
      business_type: [
        "golf_club",
        "pro_shop",
        "teaching_academy",
        "tour_event",
        "other",
      ],
      continent: [
        "North America",
        "South America",
        "Europe",
        "Asia",
        "Africa",
        "Oceania",
      ],
      course_type: [
        "links",
        "parkland",
        "heathland",
        "desert",
        "mountain",
        "coastal",
        "mixed",
        "resort",
      ],
      creator_event_type: [
        "impression",
        "profile_visit",
        "follow",
        "unfollow",
        "post_view",
        "post_like",
        "post_unlike",
        "post_comment",
        "post_save",
        "post_unsave",
        "post_share",
        "cta_click",
        "external_link_click",
      ],
      creator_team_role: ["owner", "admin", "editor", "analyst"],
      leaderboard_scope: [
        "global",
        "gbi",
        "europe",
        "usa",
        "friends",
        "nearby",
      ],
      leaderboard_time_range: ["all_time", "this_year", "this_month"],
      milestone_type: [
        "new_personal_best",
        "entered_rank_tier",
        "fast_climber",
        "top_percentile",
        "overtook_rivals",
      ],
      ping_format: ["NINE", "EIGHTEEN", "RANGE", "CASUAL"],
      ping_response_state: ["PENDING", "ACCEPTED", "DECLINED", "EXPIRED"],
      ping_status: ["ACTIVE", "MATCHING", "CLOSED"],
      ping_visibility: ["FRIENDS", "NEARBY", "ALL"],
      post_visibility: ["anyone", "followers", "private"],
      user_type: [
        "individual",
        "club",
        "pro_shop",
        "academy",
        "tour_event",
        "other",
        "brand",
        "creator",
        "personal",
      ],
      whs_provider: ["england_golf"],
    },
  },
} as const
