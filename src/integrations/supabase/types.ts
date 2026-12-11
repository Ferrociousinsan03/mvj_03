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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      access_requests: {
        Row: {
          created_at: string
          id: string
          institution_id: string | null
          requested_role: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          institution_id?: string | null
          requested_role: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          institution_id?: string | null
          requested_role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_requests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      approvals: {
        Row: {
          created_at: string
          decision: string
          id: string
          paper_id: string
          trustee_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision: string
          id?: string
          paper_id: string
          trustee_id: string
          version: number
        }
        Update: {
          created_at?: string
          decision?: string
          id?: string
          paper_id?: string
          trustee_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "approvals_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          actor_id: string
          created_at: string
          entity_id: string | null
          event: string
          id: string
          institution_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          entity_id?: string | null
          event: string
          id?: string
          institution_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          entity_id?: string | null
          event?: string
          id?: string
          institution_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      centre_members: {
        Row: {
          centre_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          centre_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          centre_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "centre_members_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "centres"
            referencedColumns: ["id"]
          },
        ]
      }
      centres: {
        Row: {
          city: string
          code: string
          created_at: string
          id: string
          institution_id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          code: string
          created_at?: string
          id?: string
          institution_id: string
          name: string
        }
        Update: {
          city?: string
          code?: string
          created_at?: string
          id?: string
          institution_id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "centres_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      distributions: {
        Row: {
          centre_id: string
          created_at: string
          created_by: string
          id: string
          institution_id: string
          paper_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          centre_id: string
          created_at?: string
          created_by: string
          id?: string
          institution_id: string
          paper_id: string
          version: number
        }
        Update: {
          centre_id?: string
          created_at?: string
          created_by?: string
          id?: string
          institution_id?: string
          paper_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "distributions_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "centres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distributions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distributions_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      institutions: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      investigations: {
        Row: {
          concern: string
          created_at: string
          created_by: string
          error_message: string | null
          evidence: string
          id: string
          institution_id: string
          model: string
          paper_id: string | null
          paper_snapshot: string | null
          paper_version: number | null
          report: Json | null
          review_notes: string
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          concern: string
          created_at?: string
          created_by?: string
          error_message?: string | null
          evidence: string
          id?: string
          institution_id: string
          model?: string
          paper_id?: string | null
          paper_snapshot?: string | null
          paper_version?: number | null
          report?: Json | null
          review_notes?: string
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          title: string
        }
        Update: {
          concern?: string
          created_at?: string
          created_by?: string
          error_message?: string | null
          evidence?: string
          id?: string
          institution_id?: string
          model?: string
          paper_id?: string | null
          paper_snapshot?: string | null
          paper_version?: number | null
          report?: Json | null
          review_notes?: string
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "investigations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investigations_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_trustees: {
        Row: {
          paper_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          paper_id: string
          user_id: string
        }
        Update: {
          paper_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_trustees_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      papers: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          created_by: string
          id: string
          institution_id: string
          question_count: number | null
          scheduled_at: string | null
          subject: string
          title: string
          version: number
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string
          id?: string
          institution_id: string
          question_count?: never
          scheduled_at?: string | null
          subject: string
          title: string
          version?: number
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string
          id?: string
          institution_id?: string
          question_count?: never
          scheduled_at?: string | null
          subject?: string
          title?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "papers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          body: string
          created_at: string
          created_by: string
          difficulty: string
          id: string
          institution_id: string
          marks: number
          subject: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by?: string
          difficulty?: string
          id?: string
          institution_id: string
          marks?: number
          subject: string
          topic: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          difficulty?: string
          id?: string
          institution_id?: string
          marks?: number
          subject?: string
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          institution_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          institution_id?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          institution_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_centre_member: {
        Args: { _centre: string; _user: string }
        Returns: undefined
      }
      assign_trustees: {
        Args: { _paper: string; _users: string[] }
        Returns: undefined
      }
      centre_assignments: {
        Args: Record<PropertyKey, never>
        Returns: {
          centre_name: string
          current: boolean
          distribution_id: string
          scheduled_at: string
          subject: string
          title: string
          version: number
        }[]
      }
      centre_member: { Args: { _centre: string }; Returns: boolean }
      create_centre: {
        Args: {
          _city: string
          _code: string
          _institution: string
          _name: string
        }
        Returns: string
      }
      distribute_paper: {
        Args: { _centres: string[]; _paper: string }
        Returns: number
      }
      generate_paper: {
        Args: {
          _institution: string
          _per_topic?: number
          _subject: string
          _title: string
          _topics?: number
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      institution_access: {
        Args: {
          _institution: string
          _roles: Database["public"]["Enums"]["app_role"][]
        }
        Returns: boolean
      }
      invite_role: {
        Args: {
          _institution: string
          _role: Database["public"]["Enums"]["app_role"]
          _user: string
        }
        Returns: undefined
      }
      manage_role: {
        Args: {
          _institution: string
          _role: Database["public"]["Enums"]["app_role"]
          _user: string
        }
        Returns: undefined
      }
      open_centre_paper: { Args: { _distribution: string }; Returns: Json }
      paper_admin: { Args: { _paper: string }; Returns: boolean }
      register_workspace: {
        Args: { _institution?: string; _name?: string; _type: string }
        Returns: string
      }
      review_paper: {
        Args: { _decision: string; _paper: string; _version: number }
        Returns: undefined
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "institution_admin"
        | "question_setter"
        | "trustee"
        | "centre"
        | "investigator"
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
      app_role: [
        "super_admin",
        "institution_admin",
        "question_setter",
        "trustee",
        "centre",
        "investigator",
      ],
    },
  },
} as const
