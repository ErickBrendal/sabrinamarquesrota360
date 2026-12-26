// Tipos das tabelas do Supabase (recorte manual da migração 0001).
// Regerar com: npx supabase gen types typescript --project-id <ref> > src/lib/types/database.ts
// Armadilha registrada no EBL OS: declarar tabelas como `type` (não `interface`) e mapas vazios como { [_ in never]: never }.
type Ts = string;
type Json = string | number | boolean | null | { [k: string]: Json | undefined } | Json[];
type Table<R, I = Partial<R>> = { Row: R; Insert: I; Update: Partial<R>; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      staff: Table<{ user_id: string; role: 'admin' | 'mentor'; display_name: string | null; created_at: Ts }>;
      audit_events: Table<{ id: number; at: Ts; actor: string; action: string; entity: string; entity_id: string | null; meta: Json }>;
      methodology_versions: Table<{ id: string; version: string; status: 'draft' | 'active' | 'archived'; content: Json; notes: string | null; created_by: string | null; created_at: Ts; published_at: Ts | null }>;
      agent_versions: Table<{ version: string; model: string; prompt_sha256: string; created_at: Ts }>;
      diagnostic_sessions: Table<{ id: string; token_hash: string; status: 'started' | 'completed' | 'abandoned' | 'deleted'; methodology_version: string; answers: Json; last_question: string | null; answered_count: number; protected_flow: boolean; consent_ai: boolean; consent_ai_text_version: string; consent_ai_at: Ts; created_at: Ts; updated_at: Ts; completed_at: Ts | null; expires_at: Ts }>;
      diagnostic_results: Table<{ id: string; session_id: string; methodology_version: string; agent_version: string; engine: Json; diagnostico: Json; source: 'ia' | 'fallback' | 'protegido'; fallback_reason: string | null; primary_route: string | null; secondary_route: string | null; confidence: string | null; readiness: string | null; created_at: Ts }>;
      route_scores: Table<{ result_id: string; route: string; score: number; band: string; eligibility: string }>;
      consents: Table<{ id: number; session_id: string | null; kind: 'ai_processing' | 'marketing_contact'; granted: boolean; text_version: string; at: Ts }>;
      leads: Table<{ id: string; session_id: string | null; first_name: string; email: string | null; whatsapp: string | null; preferred_channel: 'email' | 'whatsapp' | null; interest: string | null; status: 'novo' | 'contatado' | 'em_conversa' | 'fechado' | 'descartado'; notes: string | null; consent_text_version: string; created_at: Ts; updated_at: Ts }>;
      tiktok_connections: Table<{ session_id: string; open_id: string; scopes: string[]; access_token_enc: string; refresh_token_enc: string | null; expires_at: Ts | null; stats: Json | null; fetched_at: Ts | null; created_at: Ts }>;
      kb_items: Table<{ id: string; categoria: string; tipo: 'regra_oficial' | 'recomendacao_rota' | 'hipotese'; titulo: string; conteudo: string; fonte: string; url: string | null; data_publicacao: string | null; data_verificacao: string; versao: number; status: 'valido' | 'revisar' | 'expirado'; rotas: string[]; updated_at: Ts }>;
      kb_item_versions: Table<{ kb_id: string; versao: number; snapshot: Json; changed_by: string | null; changed_at: Ts }>;
      radar_sources: Table<{ id: string; titulo: string; url: string; kb_id: string | null; last_hash: string | null; last_status: number | null; last_checked_at: Ts | null; last_changed_at: Ts | null; active: boolean }>;
      radar_events: Table<{ id: number; source_id: string; detected_at: Ts; kind: 'changed' | 'error' | 'first_seen'; old_hash: string | null; new_hash: string | null; excerpt: string | null; review_status: 'pendente' | 'revisado' | 'ignorado'; reviewed_by: string | null; review_note: string | null }>;
      api_usage: Table<{ id: number; at: Ts; model: string | null; source: string; fallback_reason: string | null; input_tokens: number | null; output_tokens: number | null; latency_ms: number | null }>;
      commercial_config: Table<{ key: string; value: Json; updated_at: Ts }>;
    };
    Views: { [_ in never]: never };
    Functions: { is_staff: { Args: { min_role?: string }; Returns: boolean } };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
