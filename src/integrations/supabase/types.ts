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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      actions_log: {
        Row: {
          action_detail: Json
          action_type: string
          client_id: string
          created_at: string | null
          id: string
          lead_id: string | null
          status: string | null
          triggered_by: string
        }
        Insert: {
          action_detail: Json
          action_type: string
          client_id: string
          created_at?: string | null
          id?: string
          lead_id?: string | null
          status?: string | null
          triggered_by: string
        }
        Update: {
          action_detail?: Json
          action_type?: string
          client_id?: string
          created_at?: string | null
          id?: string
          lead_id?: string | null
          status?: string | null
          triggered_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "actions_log_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actions_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actions_log_triggered_by_fkey"
            columns: ["triggered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_conversations: {
        Row: {
          action_taken: Json | null
          client_id: string
          created_at: string | null
          id: string
          message: string
          role: string
          session_id: string
          user_id: string
        }
        Insert: {
          action_taken?: Json | null
          client_id: string
          created_at?: string | null
          id?: string
          message: string
          role: string
          session_id: string
          user_id: string
        }
        Update: {
          action_taken?: Json | null
          client_id?: string
          created_at?: string | null
          id?: string
          message?: string
          role?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_conversations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assistant_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      call_logs: {
        Row: {
          call_type: string | null
          caller_number: string | null
          client_id: string
          created_at: string | null
          duration_seconds: number | null
          ended_at: string | null
          id: string
          lead_extracted: boolean | null
          lead_id: string | null
          recording_url: string | null
          started_at: string | null
          status: string | null
          summary: string | null
          transcript: Json | null
          vapi_call_id: string
        }
        Insert: {
          call_type?: string | null
          caller_number?: string | null
          client_id: string
          created_at?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          lead_extracted?: boolean | null
          lead_id?: string | null
          recording_url?: string | null
          started_at?: string | null
          status?: string | null
          summary?: string | null
          transcript?: Json | null
          vapi_call_id: string
        }
        Update: {
          call_type?: string | null
          caller_number?: string | null
          client_id?: string
          created_at?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          lead_extracted?: boolean | null
          lead_id?: string | null
          recording_url?: string | null
          started_at?: string | null
          status?: string | null
          summary?: string | null
          transcript?: Json | null
          vapi_call_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "call_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "call_logs_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_logs: {
        Row: {
          client_id: string
          created_at: string | null
          direction: string
          id: string
          lead_id: string | null
          message: string
          sent_at: string
          session_id: string
          visitor_email: string | null
          visitor_name: string | null
          visitor_phone: string | null
        }
        Insert: {
          client_id: string
          created_at?: string | null
          direction: string
          id?: string
          lead_id?: string | null
          message: string
          sent_at: string
          session_id: string
          visitor_email?: string | null
          visitor_name?: string | null
          visitor_phone?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string | null
          direction?: string
          id?: string
          lead_id?: string | null
          message?: string
          sent_at?: string
          session_id?: string
          visitor_email?: string | null
          visitor_name?: string | null
          visitor_phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_logs_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          ai_personality_notes: string | null
          business_hours: Json | null
          business_name: string
          created_at: string | null
          custom_greeting: string | null
          digest_enabled: boolean | null
          emergency_instructions: string | null
          faqs: Json | null
          gbp_place_id: string | null
          id: string
          owner_email: string
          owner_name: string | null
          owner_phone: string
          plan_type: string
          pricing_hints: Json | null
          service_area: Json | null
          services: Json | null
          status: string | null
          stripe_customer_id: string | null
          timezone: string | null
          trade_type: string
          twilio_number: string
          vapi_agent_id: string | null
          vapi_phone_number: string | null
          website_content: string | null
          website_url: string | null
        }
        Insert: {
          ai_personality_notes?: string | null
          business_hours?: Json | null
          business_name: string
          created_at?: string | null
          custom_greeting?: string | null
          digest_enabled?: boolean | null
          emergency_instructions?: string | null
          faqs?: Json | null
          gbp_place_id?: string | null
          id?: string
          owner_email: string
          owner_name?: string | null
          owner_phone: string
          plan_type: string
          pricing_hints?: Json | null
          service_area?: Json | null
          services?: Json | null
          status?: string | null
          stripe_customer_id?: string | null
          timezone?: string | null
          trade_type: string
          twilio_number: string
          vapi_agent_id?: string | null
          vapi_phone_number?: string | null
          website_content?: string | null
          website_url?: string | null
        }
        Update: {
          ai_personality_notes?: string | null
          business_hours?: Json | null
          business_name?: string
          created_at?: string | null
          custom_greeting?: string | null
          digest_enabled?: boolean | null
          emergency_instructions?: string | null
          faqs?: Json | null
          gbp_place_id?: string | null
          id?: string
          owner_email?: string
          owner_name?: string | null
          owner_phone?: string
          plan_type?: string
          pricing_hints?: Json | null
          service_area?: Json | null
          services?: Json | null
          status?: string | null
          stripe_customer_id?: string | null
          timezone?: string | null
          trade_type?: string
          twilio_number?: string
          vapi_agent_id?: string | null
          vapi_phone_number?: string | null
          website_content?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      gbp_message_logs: {
        Row: {
          client_id: string
          created_at: string | null
          direction: string
          gbp_conversation_id: string | null
          id: string
          lead_id: string | null
          message: string
          sent_at: string
        }
        Insert: {
          client_id: string
          created_at?: string | null
          direction: string
          gbp_conversation_id?: string | null
          id?: string
          lead_id?: string | null
          message: string
          sent_at: string
        }
        Update: {
          client_id?: string
          created_at?: string | null
          direction?: string
          gbp_conversation_id?: string | null
          id?: string
          lead_id?: string | null
          message?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gbp_message_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gbp_message_logs_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          call_duration_seconds: number | null
          client_id: string | null
          conversation_data: Json | null
          conversation_state: string | null
          created_at: string | null
          id: string
          interaction_type: string
          last_message_at: string | null
          lead_phone: string
          lead_status: string | null
          parsed_address: string | null
          parsed_email: string | null
          parsed_name: string | null
          parsed_service: string | null
          qualified_summary: Json | null
          session_id: string | null
          session_status: string | null
          sms_messages: Json | null
          source_channel: string | null
          transcription: string | null
          updated_at: string | null
          urgency: string | null
          voicemail_url: string | null
        }
        Insert: {
          call_duration_seconds?: number | null
          client_id?: string | null
          conversation_data?: Json | null
          conversation_state?: string | null
          created_at?: string | null
          id?: string
          interaction_type: string
          last_message_at?: string | null
          lead_phone: string
          lead_status?: string | null
          parsed_address?: string | null
          parsed_email?: string | null
          parsed_name?: string | null
          parsed_service?: string | null
          qualified_summary?: Json | null
          session_id?: string | null
          session_status?: string | null
          sms_messages?: Json | null
          source_channel?: string | null
          transcription?: string | null
          updated_at?: string | null
          urgency?: string | null
          voicemail_url?: string | null
        }
        Update: {
          call_duration_seconds?: number | null
          client_id?: string | null
          conversation_data?: Json | null
          conversation_state?: string | null
          created_at?: string | null
          id?: string
          interaction_type?: string
          last_message_at?: string | null
          lead_phone?: string
          lead_status?: string | null
          parsed_address?: string | null
          parsed_email?: string | null
          parsed_name?: string | null
          parsed_service?: string | null
          qualified_summary?: Json | null
          session_id?: string | null
          session_status?: string | null
          sms_messages?: Json | null
          source_channel?: string | null
          transcription?: string | null
          updated_at?: string | null
          urgency?: string | null
          voicemail_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          client_id: string
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          role: string
        }
        Insert: {
          client_id: string
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          role?: string
        }
        Update: {
          client_id?: string
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_logs: {
        Row: {
          body: string | null
          client_id: string
          created_at: string | null
          direction: string
          from_number: string
          id: string
          lead_id: string | null
          lead_phone: string | null
          sent_at: string
          to_number: string
          twilio_message_sid: string | null
        }
        Insert: {
          body?: string | null
          client_id: string
          created_at?: string | null
          direction: string
          from_number: string
          id?: string
          lead_id?: string | null
          lead_phone?: string | null
          sent_at: string
          to_number: string
          twilio_message_sid?: string | null
        }
        Update: {
          body?: string | null
          client_id?: string
          created_at?: string | null
          direction?: string
          from_number?: string
          id?: string
          lead_id?: string | null
          lead_phone?: string | null
          sent_at?: string
          to_number?: string
          twilio_message_sid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sms_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_logs_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_defaults: {
        Row: {
          base_system_prompt: string
          default_emergency_rules: string | null
          default_faqs: Json | null
          default_qualifying_questions: Json | null
          default_services: Json | null
          display_name: string
          id: string
          trade_type: string
          updated_at: string | null
        }
        Insert: {
          base_system_prompt: string
          default_emergency_rules?: string | null
          default_faqs?: Json | null
          default_qualifying_questions?: Json | null
          default_services?: Json | null
          display_name: string
          id?: string
          trade_type: string
          updated_at?: string | null
        }
        Update: {
          base_system_prompt?: string
          default_emergency_rules?: string | null
          default_faqs?: Json | null
          default_qualifying_questions?: Json | null
          default_services?: Json | null
          display_name?: string
          id?: string
          trade_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_dashboard_stats: { Args: never; Returns: Json }
      get_user_client_id: { Args: never; Returns: string }
      is_admin: { Args: never; Returns: boolean }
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
