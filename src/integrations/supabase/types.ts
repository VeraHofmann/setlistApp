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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      concerts: {
        Row: {
          artist_name: string
          city: string | null
          country: string | null
          event_date: string
          id: string
          image_url: string | null
          last_synced_at: string
          latitude: number | null
          longitude: number | null
          presale_start: string | null
          sale_start: string | null
          status: string
          ticket_url: string | null
          ticketmaster_id: string
          venue_name: string | null
        }
        Insert: {
          artist_name: string
          city?: string | null
          country?: string | null
          event_date: string
          id?: string
          image_url?: string | null
          last_synced_at?: string
          latitude?: number | null
          longitude?: number | null
          presale_start?: string | null
          sale_start?: string | null
          status?: string
          ticket_url?: string | null
          ticketmaster_id: string
          venue_name?: string | null
        }
        Update: {
          artist_name?: string
          city?: string | null
          country?: string | null
          event_date?: string
          id?: string
          image_url?: string | null
          last_synced_at?: string
          latitude?: number | null
          longitude?: number | null
          presale_start?: string | null
          sale_start?: string | null
          status?: string
          ticket_url?: string | null
          ticketmaster_id?: string
          venue_name?: string | null
        }
        Relationships: []
      }
      spotify_tokens: {
        Row: {
          access_token: string
          expires_at: string
          refresh_token: string
          scope: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token: string
          expires_at: string
          refresh_token: string
          scope?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          expires_at?: string
          refresh_token?: string
          scope?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_followed_artists: {
        Row: {
          artist_name: string
          artist_spotify_id: string
          followed_at: string
          id: string
          image_url: string | null
          source: string
          user_id: string
        }
        Insert: {
          artist_name: string
          artist_spotify_id: string
          followed_at?: string
          id?: string
          image_url?: string | null
          source?: string
          user_id: string
        }
        Update: {
          artist_name?: string
          artist_spotify_id?: string
          followed_at?: string
          id?: string
          image_url?: string | null
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      user_followed_venues: {
        Row: {
          city: string | null
          followed_at: string
          id: string
          user_id: string
          venue_name: string
        }
        Insert: {
          city?: string | null
          followed_at?: string
          id?: string
          user_id: string
          venue_name: string
        }
        Update: {
          city?: string | null
          followed_at?: string
          id?: string
          user_id?: string
          venue_name?: string
        }
        Relationships: []
      }
      user_notifications: {
        Row: {
          concert_id: string
          created_at: string
          id: string
          scheduled_for: string
          sent_at: string | null
          type: string
          user_id: string
        }
        Insert: {
          concert_id: string
          created_at?: string
          id?: string
          scheduled_for: string
          sent_at?: string | null
          type: string
          user_id: string
        }
        Update: {
          concert_id?: string
          created_at?: string
          id?: string
          scheduled_for?: string
          sent_at?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notifications_concert_id_fkey"
            columns: ["concert_id"]
            isOneToOne: false
            referencedRelation: "concerts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          latitude: number | null
          longitude: number | null
          plz: string | null
          radius_km: number
          spotify_account_type: string | null
          spotify_connected_at: string | null
          spotify_id: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          latitude?: number | null
          longitude?: number | null
          plz?: string | null
          radius_km?: number
          spotify_account_type?: string | null
          spotify_connected_at?: string | null
          spotify_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          plz?: string | null
          radius_km?: number
          spotify_account_type?: string | null
          spotify_connected_at?: string | null
          spotify_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_saved_concerts: {
        Row: {
          concert_id: string
          created_at: string
          id: string
          notes: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          concert_id: string
          created_at?: string
          id?: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          concert_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_saved_concerts_concert_id_fkey"
            columns: ["concert_id"]
            isOneToOne: false
            referencedRelation: "concerts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_top_artists: {
        Row: {
          artist_name: string
          artist_spotify_id: string
          created_at: string
          genres: string[]
          id: string
          image_url: string | null
          is_enabled: boolean
          popularity_score: number | null
          time_range: string
          user_id: string
        }
        Insert: {
          artist_name: string
          artist_spotify_id: string
          created_at?: string
          genres?: string[]
          id?: string
          image_url?: string | null
          is_enabled?: boolean
          popularity_score?: number | null
          time_range: string
          user_id: string
        }
        Update: {
          artist_name?: string
          artist_spotify_id?: string
          created_at?: string
          genres?: string[]
          id?: string
          image_url?: string | null
          is_enabled?: boolean
          popularity_score?: number | null
          time_range?: string
          user_id?: string
        }
        Relationships: []
      }
      user_top_genres: {
        Row: {
          created_at: string
          genre_name: string
          icon_key: string | null
          id: string
          is_enabled: boolean
          user_id: string
          weight: number
        }
        Insert: {
          created_at?: string
          genre_name: string
          icon_key?: string | null
          id?: string
          is_enabled?: boolean
          user_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          genre_name?: string
          icon_key?: string | null
          id?: string
          is_enabled?: boolean
          user_id?: string
          weight?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
