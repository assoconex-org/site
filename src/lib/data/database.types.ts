
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "image_consents": {
                  Row: {
                    "id": string,"parent_email": string | null,"request_id": string,"sent_at": string | null,"signed_at": string | null,"signer": Database["public"]['Enums']["consent_signer"],"state": Database["public"]['Enums']["consent_state"]
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"parent_email"?: string | null,"request_id": string,"sent_at"?: string | null,"signed_at"?: string | null,"signer": Database["public"]['Enums']["consent_signer"],"state"?: Database["public"]['Enums']["consent_state"]
                  }
                  Update: {
                    "id"?: string,"parent_email"?: string | null,"request_id"?: string,"sent_at"?: string | null,"signed_at"?: string | null,"signer"?: Database["public"]['Enums']["consent_signer"],"state"?: Database["public"]['Enums']["consent_state"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "image_consents_request_id_fkey"
      columns: ["request_id"]
isOneToOne: true
      referencedRelation: "membership_requests"
      referencedColumns: ["id"]
    }
                  ]
                },"membership_requests": {
                  Row: {
                    "about": string,"artist_name": string | null,"availability": Database["public"]['Enums']["availability"] | null,"birth_date": string,"city": string,"created_at": string,"current_status": Database["public"]['Enums']["member_status"] | null,"decided_at": string | null,"disciplines": (string)[] | null,"disciplines_other": string | null,"email": string,"first_name": string,"help_areas": (string)[] | null,"help_areas_other": string | null,"id": string,"image_consent_requested": boolean,"last_name": string,"left_at": string | null,"motivation": string | null,"notified_at": string | null,"phone": string | null,"profile": Database["public"]['Enums']["profile"],"referral_source": string | null,"referral_source_other": string | null,"requested_status": Database["public"]['Enums']["member_status"],"social_links": string | null,"state": Database["public"]['Enums']["request_state"],"work_link": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "about": string,"artist_name"?: string | null,"availability"?: Database["public"]['Enums']["availability"] | null,"birth_date": string,"city": string,"created_at"?: string,"current_status"?: Database["public"]['Enums']["member_status"] | null,"decided_at"?: string | null,"disciplines"?: (string)[] | null,"disciplines_other"?: string | null,"email": string,"first_name": string,"help_areas"?: (string)[] | null,"help_areas_other"?: string | null,"id"?: string,"image_consent_requested": boolean,"last_name": string,"left_at"?: string | null,"motivation"?: string | null,"notified_at"?: string | null,"phone"?: string | null,"profile": Database["public"]['Enums']["profile"],"referral_source"?: string | null,"referral_source_other"?: string | null,"requested_status": Database["public"]['Enums']["member_status"],"social_links"?: string | null,"state"?: Database["public"]['Enums']["request_state"],"work_link"?: string | null
                  }
                  Update: {
                    "about"?: string,"artist_name"?: string | null,"availability"?: Database["public"]['Enums']["availability"] | null,"birth_date"?: string,"city"?: string,"created_at"?: string,"current_status"?: Database["public"]['Enums']["member_status"] | null,"decided_at"?: string | null,"disciplines"?: (string)[] | null,"disciplines_other"?: string | null,"email"?: string,"first_name"?: string,"help_areas"?: (string)[] | null,"help_areas_other"?: string | null,"id"?: string,"image_consent_requested"?: boolean,"last_name"?: string,"left_at"?: string | null,"motivation"?: string | null,"notified_at"?: string | null,"phone"?: string | null,"profile"?: Database["public"]['Enums']["profile"],"referral_source"?: string | null,"referral_source_other"?: string | null,"requested_status"?: Database["public"]['Enums']["member_status"],"social_links"?: string | null,"state"?: Database["public"]['Enums']["request_state"],"work_link"?: string | null
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "submit_membership_request":
{ Args: { "request": Json }; Returns: string
                           }
          }
          Enums: {
            "availability": "weekdays"|"weekends"|"both"|"occasionally","consent_signer": "member"|"parent","consent_state": "pending"|"signed"|"expired","member_status": "conex_member"|"active_member","profile": "artist"|"motivated","request_state": "pending"|"accepted"|"rejected"|"left"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "availability": ["weekdays", "weekends", "both", "occasionally"],"consent_signer": ["member", "parent"],"consent_state": ["pending", "signed", "expired"],"member_status": ["conex_member", "active_member"],"profile": ["artist", "motivated"],"request_state": ["pending", "accepted", "rejected", "left"]
          }
        }
} as const
