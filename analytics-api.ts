import axios from 'axios';

// '??' (não '||'): em produção NEXT_PUBLIC_API_URL fica setada como string
// vazia de propósito, pra usar caminho relativo (mesmo domínio, via proxy
// em next.config.ts — ver comentário lá). Só cai no default de localhost
// quando a variável está mesmo ausente (dev sem .env.local).
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

/** Resolve uma URL relativa da API (ex.: download_url) para absoluta. */
export function apiURL(path: string): string {
  if (!path) return path;
  return path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
}

// ----- Tipos das Fases 1-2 (existentes) ------------------------------------

interface DailyCount {
  date: string;
  count: number;
}

interface CinemaCount {
  cinema_id: string;
  count: number;
}

interface MessageStats {
  total_messages: number;
  total_cinemas: number;
  total_users: number;
}

interface CinemaStats {
  message_count: number;
  unique_users: number;
  first_message_at: string;
  last_message_at: string;
}

interface HourlyCount {
  hour: number;
  count: number;
}

// ----- Tipos da Fase 3 (NLP / sentimento / tópicos / predições) ------------

export interface SentimentTrendPoint {
  date: string;
  avg_sentiment: number;
  message_count: number;
}

export interface SentimentDistribution {
  label: string;
  count: number;
}

export interface TopicCount {
  topic: string;
  count: number;
  avg_sentiment: number;
}

export interface MovieBuzz {
  movie_id: number;
  title: string;
  mention_count: number;
  avg_sentiment: number;
  unique_cinemas: number;
}

export interface HeatmapCell {
  day_of_week: number;
  hour: number;
  count: number;
}

export interface AnnotatedMessage {
  id: number;
  chat_id: string;
  text: string;
  timestamp: string;
  sentiment_label?: string;
  sentiment_score?: number;
  intent?: string;
  topics?: string;
  similarity?: number;
}

export interface Prediction {
  id: number;
  kind: string;
  scope: string;
  target_date: string;
  payload: string;
  model_version: string;
  generated_at: string;
}

export interface CommonRangeArgs {
  startDate?: string;
  endDate?: string;
  cinemaId?: string;
}

// ----- Tipos da Fase 4 (operações / governança) ----------------------------

export interface BotHealth {
  status: 'ok' | 'degraded' | 'down';
  uptime_seconds: number;
  last_heartbeat: string;
  worker_latency_ms: number;
  queue_depth: number;
  queue_capacity: number;
  errors_24h: number;
  model_version: string;
  build_sha: string;
}

export interface PipelineStage {
  stage: 'ingest' | 'sentiment' | 'intent' | 'topics' | 'embed' | 'predict';
  total: number;
  done: number;
  errors: number;
  avg_latency_ms: number;
}

export interface LogEntry {
  id: string;
  ts: string;
  level: 'info' | 'warn' | 'error';
  source: string;
  message: string;
}

export interface ModerationItem {
  id: number;
  chat_id: string;
  cinema_name?: string;
  text: string;
  ts: string;
  reason: 'sentiment_extreme' | 'spam_pattern' | 'flagged_keyword' | 'rate_anomaly' | 'manual_review';
  sentiment_score?: number;
  user_handle?: string;
  status: 'pending' | 'resolved' | 'hidden' | 'banned';
}

export interface CinemaRow {
  cinema_id: string;
  name: string;
  city?: string;
  active: boolean;
  message_count: number;
  unique_users: number;
  avg_sentiment: number;
  last_message_at: string;
}

export interface UserRow {
  user_id: string;
  handle: string;
  cinema_id: string;
  message_count: number;
  avg_sentiment: number;
  first_seen: string;
  last_seen: string;
  status: 'active' | 'opted_out' | 'banned';
}

export interface AuditEntry {
  id: number;
  ts: string;
  actor: string;
  action: string;
  scope: string;
  before?: string;
  after?: string;
  ip?: string;
}

export interface AIConfig {
  sentiment_threshold_neg: number;
  sentiment_threshold_pos: number;
  intent_min_confidence: number;
  topic_min_count: number;
  embed_dim: number;
  active_model: string;
  candidate_models: string[];
  stopwords: string[];
  prompt_classifier: string;
}

export interface ExportJob {
  id: string;
  kind: 'csv' | 'pdf' | 'snapshot';
  scope: string;
  status: 'queued' | 'running' | 'done' | 'failed';
  requested_by: string;
  requested_at: string;
  completed_at?: string;
  download_url?: string;
}

export interface Anomaly {
  id: string;
  ts: string;
  cinema_id?: string;
  cinema_name?: string;
  kind: 'volume_spike' | 'volume_drop' | 'sentiment_drop' | 'spam_burst';
  delta: number;
  description: string;
}

// ----- Tipos da Fase 5 (conversas / chat) ----------------------------------

export interface ChatSummary {
  chat_id: string;
  cinema_name: string;
  city?: string;
  member_count?: number;
  last_message: string;
  last_ts: string;
  last_sender?: string;
  unread_count: number;
  message_count: number;
}

export interface ChatMessage {
  id: number | string;
  chat_id: string;
  text: string;
  timestamp: string;
  sender_handle: string;
  sender_name: string;
  is_bot: boolean;
  sentiment_label?: string;
  intent?: string;
  reply_to_id?: number | string;
  pending?: boolean;          // mensagem otimisticamente adicionada
}

// ----- Cliente axios -------------------------------------------------------

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 15000,
  withCredentials: true, // envia/recebe o cookie de sessão (cine_session)
});

// Em 401 (sessão ausente/expirada) leva o usuário ao login — sem dados falsos.
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (
      typeof window !== 'undefined' &&
      error?.response?.status === 401 &&
      !window.location.pathname.startsWith('/login')
    ) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export interface AuthUser {
  id: number;
  email: string;
  name?: string;
  role: string;
}

export const authAPI = {
  async login(email: string, password: string): Promise<AuthUser> {
    const r = await api.post('/auth/login', { email, password });
    return r.data;
  },
  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
  async me(): Promise<AuthUser> {
    const r = await api.get('/auth/me');
    return r.data;
  },
};

function rangeParams(args: CommonRangeArgs = {}) {
  return {
    ...(args.startDate && { start_date: args.startDate }),
    ...(args.endDate && { end_date: args.endDate }),
    ...(args.cinemaId && { cinema_id: args.cinemaId }),
  };
}

// ----- API Client ----------------------------------------------------------

export const analyticsAPI = {
  // Fase 1
  async getStats(startDate?: string, endDate?: string): Promise<MessageStats> {
    const response = await api.get('/analytics/stats', { params: rangeParams({ startDate, endDate }) });
    return response.data;
  },
  async getDailyTrend(startDate?: string, endDate?: string): Promise<DailyCount[]> {
    const response = await api.get('/analytics/daily-trend', { params: rangeParams({ startDate, endDate }) });
    return response.data || [];
  },
  async getCinemaDistribution(): Promise<CinemaCount[]> {
    const response = await api.get('/analytics/cinema-distribution');
    return response.data || [];
  },
  async getTopCinemas(limit = 10): Promise<CinemaCount[]> {
    const response = await api.get('/analytics/top-cinemas', { params: { limit } });
    return response.data || [];
  },
  async getCinemaStats(cinemaId: string): Promise<CinemaStats> {
    const response = await api.get(`/analytics/cinema/${cinemaId}`);
    return response.data;
  },
  async getHourlyDistribution(startDate?: string, endDate?: string): Promise<HourlyCount[]> {
    const response = await api.get('/analytics/hourly-distribution', { params: rangeParams({ startDate, endDate }) });
    return response.data || [];
  },
  async getAllMessages() {
    const response = await api.get('/messages');
    return response.data || [];
  },

  // Fase 3 — NLP / sentimento
  async getSentimentTrend(args: CommonRangeArgs = {}): Promise<SentimentTrendPoint[]> {
    const response = await api.get('/analytics/sentiment-trend', { params: rangeParams(args) });
    return response.data || [];
  },
  async getSentimentDistribution(args: CommonRangeArgs = {}): Promise<SentimentDistribution[]> {
    const response = await api.get('/analytics/sentiment-distribution', { params: rangeParams(args) });
    return response.data || [];
  },
  async getTopTopics(args: CommonRangeArgs = {}, limit = 20): Promise<TopicCount[]> {
    const response = await api.get('/analytics/top-topics', { params: { ...rangeParams(args), limit } });
    return response.data || [];
  },
  async getMessagesByTopic(topic: string, limit = 50): Promise<AnnotatedMessage[]> {
    const response = await api.get(`/analytics/topic/${encodeURIComponent(topic)}/messages`, { params: { limit } });
    return response.data || [];
  },
  async getHeatmap(cinemaId?: string): Promise<HeatmapCell[]> {
    const response = await api.get('/analytics/heatmap', { params: cinemaId ? { cinema_id: cinemaId } : {} });
    return response.data || [];
  },
  async getMovieBuzz(args: CommonRangeArgs = {}, limit = 20): Promise<MovieBuzz[]> {
    const response = await api.get('/analytics/movies/buzz', { params: { ...rangeParams(args), limit } });
    return response.data || [];
  },
  async getPredictions(kind?: string, scope?: string): Promise<Prediction[]> {
    const response = await api.get('/analytics/predictions', { params: { ...(kind && { kind }), ...(scope && { scope }) } });
    return response.data || [];
  },
  async semanticSearch(q: string, cinemaId?: string, limit = 20): Promise<AnnotatedMessage[]> {
    const response = await api.get('/analytics/search', { params: { q, ...(cinemaId && { cinema_id: cinemaId }), limit } });
    return response.data || [];
  },

  // Fase 4 — operações (API real, sem fallback para mock)
  async getHealth(): Promise<BotHealth> {
    const response = await api.get('/ops/health');
    return response.data;
  },
  async getPipeline(): Promise<PipelineStage[]> {
    const response = await api.get('/ops/pipeline');
    return response.data || [];
  },
  async getLogs(limit = 50): Promise<LogEntry[]> {
    const response = await api.get('/ops/logs', { params: { limit } });
    return response.data || [];
  },
  async getModeration(args: { status?: string; limit?: number } = {}): Promise<ModerationItem[]> {
    const response = await api.get('/ops/moderation', { params: args });
    return response.data || [];
  },
  async moderationAction(id: number, action: 'hide' | 'resolve' | 'ban'): Promise<{ ok: boolean }> {
    const response = await api.post(`/ops/moderation/${id}/${action}`);
    return response.data;
  },
  async getAnomalies(): Promise<Anomaly[]> {
    const response = await api.get('/ops/anomalies');
    return response.data || [];
  },

  // Fase 4 — governança (API real, sem fallback para mock)
  async getCinemasFull(): Promise<CinemaRow[]> {
    const response = await api.get('/gov/cinemas');
    return response.data || [];
  },
  async getCinemaProfile(id: string): Promise<CinemaRow | null> {
    const response = await api.get(`/gov/cinemas/${encodeURIComponent(id)}`);
    return response.data;
  },
  async getUsersFull(args: { cinema_id?: string; status?: string } = {}): Promise<UserRow[]> {
    const response = await api.get('/gov/users', { params: args });
    return response.data || [];
  },
  async userAction(id: string, action: 'ban' | 'unban' | 'opt_out'): Promise<{ ok: boolean }> {
    const response = await api.post(`/gov/users/${id}/${action}`);
    return response.data;
  },
  async getAudit(limit = 100): Promise<AuditEntry[]> {
    const response = await api.get('/gov/audit', { params: { limit } });
    return response.data || [];
  },
  async getAIConfig(): Promise<AIConfig> {
    const response = await api.get('/gov/config');
    return response.data;
  },
  async saveAIConfig(cfg: Partial<AIConfig>): Promise<{ ok: boolean }> {
    const response = await api.put('/gov/config', cfg);
    return response.data;
  },
  async runPredictionsNow(scope: string): Promise<{ ok: boolean; job_id: string }> {
    const response = await api.post('/ops/predictions/run', { scope });
    return response.data;
  },

  // Fase 4 — exports (API real, sem fallback para mock)
  async getExports(): Promise<ExportJob[]> {
    const response = await api.get('/ops/exports');
    return response.data || [];
  },
  async createExport(input: { kind: ExportJob['kind']; scope: string }): Promise<ExportJob> {
    const response = await api.post('/ops/exports', input);
    return response.data;
  },

  // Fase 5 — conversas (chat estilo WhatsApp Web)
  async getChats(): Promise<ChatSummary[]> {
    const response = await api.get('/chat/list');
    return response.data || [];
  },
  async getChatMessages(chatId: string, limit = 200): Promise<ChatMessage[]> {
    const response = await api.get(`/chat/${encodeURIComponent(chatId)}/messages`, { params: { limit } });
    return response.data || [];
  },
  async sendBotMessage(chatId: string, text: string, replyToId?: number | string): Promise<ChatMessage> {
    const optimistic: ChatMessage = {
      id: 'pending-' + Math.random().toString(36).slice(2, 8),
      chat_id: chatId,
      text,
      timestamp: new Date().toISOString(),
      sender_handle: '@cine.bot',
      sender_name: 'CineBot',
      is_bot: true,
      reply_to_id: replyToId,
    };
    try {
      const r = await api.post(`/chat/${encodeURIComponent(chatId)}/send`, {
        text,
        reply_to_id: replyToId,
      });
      return (r.data as ChatMessage) ?? optimistic;
    } catch (err: unknown) {
      const e = err as {
        response?: { status?: number; data?: { error?: string } };
        message?: string;
      };
      // Erro HTTP do backend (4xx/5xx) — propaga pra UI mostrar feedback.
      if (e.response) {
        const msg = e.response.data?.error || `HTTP ${e.response.status}`;
        throw new Error(msg);
      }
      // Erro de rede / backend offline — propaga para a UI tratar (sem mock).
      throw new Error(e.message || 'Falha de rede ao enviar mensagem');
    }
  },
};

export type { DailyCount, CinemaCount, MessageStats, CinemaStats, HourlyCount };
