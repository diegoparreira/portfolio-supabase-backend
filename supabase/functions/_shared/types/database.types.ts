export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      certifications: {
        Row: {
          badge_url: string | null
          certification_url: string | null
          created_at: string | null
          favorite: boolean | null
          id: string
          name: string | null
          slug: string
        }
        Insert: {
          badge_url?: string | null
          certification_url?: string | null
          created_at?: string | null
          favorite?: boolean | null
          id?: string
          name?: string | null
          slug: string
        }
        Update: {
          badge_url?: string | null
          certification_url?: string | null
          created_at?: string | null
          favorite?: boolean | null
          id?: string
          name?: string | null
          slug?: string
        }
        Relationships: []
      }
      media: {
        Row: {
          alt_text: string | null
          bucket: string
          created_at: string | null
          filename: string | null
          id: string
          is_public: boolean | null
          meta: Json | null
          mime: string | null
          order: number | null
          path: string
          project_id: string | null
          size: number | null
          type: string | null
        }
        Insert: {
          alt_text?: string | null
          bucket: string
          created_at?: string | null
          filename?: string | null
          id?: string
          is_public?: boolean | null
          meta?: Json | null
          mime?: string | null
          order?: number | null
          path: string
          project_id?: string | null
          size?: number | null
          type?: string | null
        }
        Update: {
          alt_text?: string | null
          bucket?: string
          created_at?: string | null
          filename?: string | null
          id?: string
          is_public?: boolean | null
          meta?: Json | null
          mime?: string | null
          order?: number | null
          path?: string
          project_id?: string | null
          size?: number | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "media_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects_with_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_projects_with_skills"
            referencedColumns: ["id"]
          },
        ]
      }
      project_skills: {
        Row: {
          created_at: string | null
          order: number | null
          project_id: string
          skill_id: string
        }
        Insert: {
          created_at?: string | null
          order?: number | null
          project_id: string
          skill_id: string
        }
        Update: {
          created_at?: string | null
          order?: number | null
          project_id?: string
          skill_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_skills_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_skills_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects_with_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_skills_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_projects_with_skills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_skills_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          created_at: string | null
          description: Json | null
          favorite: boolean | null
          features: Json | null
          github_url: string | null
          id: string
          live_url: string | null
          name: Json | null
          repo_private: boolean | null
          results: Json | null
          roles: Json | null
          slug: string
          stack: Json | null
          technologies: Json | null
          type: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: Json | null
          favorite?: boolean | null
          features?: Json | null
          github_url?: string | null
          id?: string
          live_url?: string | null
          name?: Json | null
          repo_private?: boolean | null
          results?: Json | null
          roles?: Json | null
          slug: string
          stack?: Json | null
          technologies?: Json | null
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: Json | null
          favorite?: boolean | null
          features?: Json | null
          github_url?: string | null
          id?: string
          live_url?: string | null
          name?: Json | null
          repo_private?: boolean | null
          results?: Json | null
          roles?: Json | null
          slug?: string
          stack?: Json | null
          technologies?: Json | null
          type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      site_content: {
        Row: {
          avatar_url: string | null
          content: Json | null
          created_at: string | null
          id: string
          links: Json[] | null
          locale: string
          slug: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          content?: Json | null
          created_at?: string | null
          id?: string
          links?: Json[] | null
          locale: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          content?: Json | null
          created_at?: string | null
          id?: string
          links?: Json[] | null
          locale?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      skills: {
        Row: {
          color: string | null
          created_at: string | null
          favorite: boolean | null
          icon_link: string | null
          id: string
          name: string
          updated_at: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          favorite?: boolean | null
          icon_link?: string | null
          id?: string
          name: string
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          favorite?: boolean | null
          icon_link?: string | null
          id?: string
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      projects_with_media: {
        Row: {
          created_at: string | null
          description: Json | null
          favorite: boolean | null
          features: Json | null
          github_url: string | null
          id: string | null
          live_url: string | null
          mediafiles: Json | null
          name: Json | null
          repo_private: boolean | null
          results: Json | null
          roles: Json | null
          slug: string | null
          stack: Json | null
          technologies: Json | null
          type: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      v_projects_with_skills: {
        Row: {
          created_at: string | null
          description: Json | null
          favorite: boolean | null
          features: Json | null
          github_url: string | null
          id: string | null
          live_url: string | null
          name: Json | null
          repo_private: boolean | null
          results: Json | null
          roles: Json | null
          skills: Json | null
          slug: string | null
          stack: Json | null
          technologies: Json | null
          type: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: Json | null
          favorite?: boolean | null
          features?: Json | null
          github_url?: string | null
          id?: string | null
          live_url?: string | null
          name?: Json | null
          repo_private?: boolean | null
          results?: Json | null
          roles?: Json | null
          skills?: never
          slug?: string | null
          stack?: Json | null
          technologies?: Json | null
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: Json | null
          favorite?: boolean | null
          features?: Json | null
          github_url?: string | null
          id?: string | null
          live_url?: string | null
          name?: Json | null
          repo_private?: boolean | null
          results?: Json | null
          roles?: Json | null
          skills?: never
          slug?: string | null
          stack?: Json | null
          technologies?: Json | null
          type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

