import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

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
});

function rangeParams(args: CommonRangeArgs = {}) {
  return {
    ...(args.startDate && { start_date: args.startDate }),
    ...(args.endDate && { end_date: args.endDate }),
    ...(args.cinemaId && { cinema_id: args.cinemaId }),
  };
}

// Helper: tenta o endpoint real, cai para fallback se 404/erro de rede.
async function safeGet<T>(url: string, params: Record<string, unknown> | undefined, fallback: T): Promise<T> {
  try {
    const r = await api.get(url, { params });
    if (r.data == null) return fallback;
    return r.data as T;
  } catch {
    return fallback;
  }
}

// ----- Mocks (para páginas novas enquanto o backend ainda não expõe) -------

function hAgo(h: number): string {
  return new Date(Date.now() - h * 3_600_000).toISOString();
}
function dAgo(d: number): string {
  return new Date(Date.now() - d * 86_400_000).toISOString();
}

const MOCK = {
  health(): BotHealth {
    return {
      status: 'ok',
      uptime_seconds: 18 * 86400 + 4 * 3600 + 12 * 60,
      last_heartbeat: new Date(Date.now() - 4_000).toISOString(),
      worker_latency_ms: 142,
      queue_depth: 0,
      queue_capacity: 1024,
      errors_24h: 7,
      model_version: 'ptbr/v1.3',
      build_sha: 'a4f9c2',
    };
  },
  pipeline(): PipelineStage[] {
    return [
      { stage: 'ingest',    total: 184_320, done: 184_320, errors: 0,  avg_latency_ms: 12 },
      { stage: 'sentiment', total: 184_320, done: 182_104, errors: 11, avg_latency_ms: 86 },
      { stage: 'intent',    total: 184_320, done: 181_002, errors: 18, avg_latency_ms: 92 },
      { stage: 'topics',    total: 184_320, done: 178_540, errors: 27, avg_latency_ms: 118 },
      { stage: 'embed',     total: 184_320, done: 184_022, errors: 4,  avg_latency_ms: 152 },
      { stage: 'predict',   total: 184_320, done:  92_800, errors: 0,  avg_latency_ms: 240 },
    ];
  },
  logs(): LogEntry[] {
    const now = Date.now();
    return [
      { id: 'l1', ts: new Date(now -   42_000).toISOString(), level: 'info',  source: 'worker.nlp',     message: 'sentiment.batch processed 256 msgs in 21.4s' },
      { id: 'l2', ts: new Date(now -  120_000).toISOString(), level: 'warn',  source: 'worker.embed',   message: 'voyage rate limit at 80% — backing off 2.4s' },
      { id: 'l3', ts: new Date(now -  240_000).toISOString(), level: 'info',  source: 'api.analytics',  message: 'cache miss /analytics/heatmap (cold start 412ms)' },
      { id: 'l4', ts: new Date(now -  610_000).toISOString(), level: 'error', source: 'worker.topics',  message: 'topic_extract failed for chat_id=-1001234 (timeout)' },
      { id: 'l5', ts: new Date(now -  812_000).toISOString(), level: 'info',  source: 'bot.telegram',   message: 'webhook ack 200 (84 events)' },
      { id: 'l6', ts: new Date(now - 1_320_000).toISOString(),level: 'warn',  source: 'worker.predict', message: 'forecast model drift = 0.041 (threshold 0.05)' },
      { id: 'l7', ts: new Date(now - 2_104_000).toISOString(),level: 'info',  source: 'cron.daily',     message: 'predictions.daily generated for 2026-05-06' },
    ];
  },
  moderation(): ModerationItem[] {
    return [
      { id: 1, chat_id: '-1001234', cinema_name: 'Cinépolis Morumbi',     text: 'que filme HORRÍVEL nunca mais piso aqui',                              ts: hAgo(0.4), reason: 'sentiment_extreme', sentiment_score: -0.92, user_handle: '@mariana_s', status: 'pending' },
      { id: 2, chat_id: '-1009876', cinema_name: 'Cinemark Eldorado',     text: 'compre ingressos baratos em meusite.xyz/promo',                        ts: hAgo(1.1), reason: 'spam_pattern',      user_handle: '@deal_4567', status: 'pending' },
      { id: 3, chat_id: '-1004567', cinema_name: 'UCI Anália Franco',     text: 'sessão atrasou 40 min e ninguém deu satisfação, isso é um absurdo!!!',ts: hAgo(2.6), reason: 'sentiment_extreme', sentiment_score: -0.81, user_handle: '@joao.r',   status: 'pending' },
      { id: 4, chat_id: '-1003322', cinema_name: 'Petra Belas Artes',     text: 'palavra-chave detectada: violência, contexto crítica de filme',       ts: hAgo(5.0), reason: 'flagged_keyword',  user_handle: '@cinefila', status: 'pending' },
      { id: 5, chat_id: '-1001234', cinema_name: 'Cinépolis Morumbi',     text: 'precisa rever a moderação do trailer mostrado antes do filme',        ts: hAgo(7.2), reason: 'manual_review',    user_handle: '@silvio.m', status: 'pending' },
    ];
  },
  cinemas(): CinemaRow[] {
    return [
      { cinema_id: '-1001234', name: 'Cinépolis Morumbi',     city: 'São Paulo',      active: true,  message_count: 28_412, unique_users: 1_842, avg_sentiment:  0.31, last_message_at: hAgo(0.2) },
      { cinema_id: '-1009876', name: 'Cinemark Eldorado',     city: 'São Paulo',      active: true,  message_count: 22_104, unique_users: 1_511, avg_sentiment:  0.42, last_message_at: hAgo(0.4) },
      { cinema_id: '-1004567', name: 'UCI Anália Franco',     city: 'São Paulo',      active: true,  message_count: 18_440, unique_users: 1_204, avg_sentiment:  0.18, last_message_at: hAgo(1.1) },
      { cinema_id: '-1003322', name: 'Petra Belas Artes',     city: 'São Paulo',      active: true,  message_count: 12_780, unique_users:   942, avg_sentiment:  0.55, last_message_at: hAgo(2.0) },
      { cinema_id: '-1005566', name: 'Estação NET Botafogo',  city: 'Rio de Janeiro', active: true,  message_count:  9_320, unique_users:   712, avg_sentiment:  0.48, last_message_at: hAgo(2.4) },
      { cinema_id: '-1007890', name: 'Cinemark Recife Plaza', city: 'Recife',         active: true,  message_count:  7_812, unique_users:   504, avg_sentiment:  0.22, last_message_at: hAgo(3.6) },
      { cinema_id: '-1006543', name: 'Espaço Itaú Pompeia',   city: 'São Paulo',      active: false, message_count:  6_104, unique_users:   388, avg_sentiment:  0.29, last_message_at: hAgo(48.0) },
      { cinema_id: '-1002211', name: 'Cinépolis JK',          city: 'São Paulo',      active: true,  message_count:  5_402, unique_users:   341, avg_sentiment:  0.36, last_message_at: hAgo(4.2) },
    ];
  },
  users(): UserRow[] {
    return [
      { user_id: '12345', handle: '@mariana_s',   cinema_id: '-1001234', message_count: 412, avg_sentiment: -0.18, first_seen: dAgo(120), last_seen: hAgo(0.4),  status: 'active' },
      { user_id: '12346', handle: '@deal_4567',   cinema_id: '-1009876', message_count: 188, avg_sentiment:  0.04, first_seen: dAgo( 32), last_seen: hAgo(1.1),  status: 'active' },
      { user_id: '12347', handle: '@joao.r',      cinema_id: '-1004567', message_count: 142, avg_sentiment: -0.42, first_seen: dAgo( 88), last_seen: hAgo(2.6),  status: 'active' },
      { user_id: '12348', handle: '@cinefila',    cinema_id: '-1003322', message_count: 312, avg_sentiment:  0.55, first_seen: dAgo(204), last_seen: hAgo(5.0),  status: 'active' },
      { user_id: '12349', handle: '@silvio.m',    cinema_id: '-1001234', message_count:  84, avg_sentiment:  0.21, first_seen: dAgo( 41), last_seen: hAgo(7.2),  status: 'active' },
      { user_id: '12350', handle: '@bot_promo01', cinema_id: '-1009876', message_count: 902, avg_sentiment:  0.02, first_seen: dAgo( 12), last_seen: hAgo(0.8),  status: 'banned' },
      { user_id: '12351', handle: '@anonimo_xyz', cinema_id: '-1005566', message_count:  62, avg_sentiment:  0.33, first_seen: dAgo( 60), last_seen: hAgo(12.0), status: 'opted_out' },
    ];
  },
  audit(): AuditEntry[] {
    return [
      { id: 1, ts: hAgo(0.2), actor: 'br@brnx.com.br',  action: 'config.update',   scope: 'sentiment.threshold_neg', before: '-0.50', after: '-0.45', ip: '189.42.10.4' },
      { id: 2, ts: hAgo(2.1), actor: 'br@brnx.com.br',  action: 'moderation.hide', scope: 'message:#9871',                                            ip: '189.42.10.4' },
      { id: 3, ts: hAgo(8.0), actor: 'mod@brnx.com.br', action: 'user.ban',        scope: 'user:@bot_promo01',                                        ip: '187.55.40.2' },
      { id: 4, ts: hAgo(26),  actor: 'br@brnx.com.br',  action: 'cinema.toggle',   scope: 'cinema:-1006543', before: 'active=true', after: 'active=false', ip: '189.42.10.4' },
      { id: 5, ts: hAgo(48),  actor: 'system',          action: 'predictions.run', scope: 'kind=demand,scope=daily',                                   ip: '—' },
      { id: 6, ts: hAgo(72),  actor: 'br@brnx.com.br',  action: 'topic.merge',     scope: 'topics:[ingresso, ingressos] → ingresso',                   ip: '189.42.10.4' },
    ];
  },
  config(): AIConfig {
    return {
      sentiment_threshold_neg: -0.45,
      sentiment_threshold_pos:  0.35,
      intent_min_confidence:    0.62,
      topic_min_count:          12,
      embed_dim:                1024,
      active_model:             'ptbr/v1.3',
      candidate_models:         ['ptbr/v1.3', 'ptbr/v1.2', 'multi/v0.9-experimental'],
      stopwords:                ['o', 'a', 'de', 'que', 'e', 'do', 'da', 'em', 'um', 'para'],
      prompt_classifier:
        'Você é um classificador de sentimento para mensagens de público de cinema em pt-BR.\nRotule cada mensagem como NEG, NEU ou POS, devolvendo também um score em [-1,1]...',
    };
  },
  exports(): ExportJob[] {
    return [
      { id: 'exp_001', kind: 'csv',      scope: 'sentiment-trend / 2026-04', status: 'done',    requested_by: 'br@brnx.com.br',  requested_at: hAgo(0.4),  completed_at: hAgo(0.3), download_url: '#' },
      { id: 'exp_002', kind: 'pdf',      scope: 'weekly-cinema:-1001234',     status: 'running', requested_by: 'br@brnx.com.br',  requested_at: hAgo(0.05) },
      { id: 'exp_003', kind: 'snapshot', scope: 'overview view',              status: 'done',    requested_by: 'br@brnx.com.br',  requested_at: hAgo(2.4),  completed_at: hAgo(2.4), download_url: '#' },
      { id: 'exp_004', kind: 'csv',      scope: 'movies-buzz / 2026-Q2',      status: 'queued',  requested_by: 'mod@brnx.com.br', requested_at: hAgo(0.01) },
      { id: 'exp_005', kind: 'pdf',      scope: 'audit-log / 2026-04',        status: 'failed',  requested_by: 'br@brnx.com.br',  requested_at: hAgo(20),   completed_at: hAgo(20) },
    ];
  },
  anomalies(): Anomaly[] {
    return [
      { id: 'a1', ts: hAgo(0.6),  cinema_id: '-1004567', cinema_name: 'UCI Anália Franco',   kind: 'sentiment_drop', delta: -0.34, description: 'queda média de sentimento em 6h' },
      { id: 'a2', ts: hAgo(2.4),  cinema_id: '-1009876', cinema_name: 'Cinemark Eldorado',   kind: 'volume_spike',   delta:  3.20, description: 'pico de mensagens 3.2× a média' },
      { id: 'a3', ts: hAgo(18.0), cinema_id: '-1006543', cinema_name: 'Espaço Itaú Pompeia', kind: 'volume_drop',    delta: -0.92, description: 'sem mensagens em 24h (cinema ativo)' },
    ];
  },

  chats(): ChatSummary[] {
    return [
      { chat_id: '-1001234', cinema_name: 'Cinépolis Morumbi',     city: 'São Paulo',      member_count: 1842, last_message: 'alguém viu a sessão das 21h?',                last_ts: hAgo(0.05), last_sender: '@mariana_s',  unread_count: 3, message_count: 28412 },
      { chat_id: '-1009876', cinema_name: 'Cinemark Eldorado',     city: 'São Paulo',      member_count: 1511, last_message: 'os ingressos do feriado já abriram',         last_ts: hAgo(0.4),  last_sender: '@cine.bot',   unread_count: 0, message_count: 22104 },
      { chat_id: '-1004567', cinema_name: 'UCI Anália Franco',     city: 'São Paulo',      member_count: 1204, last_message: 'sessão atrasou 40 min e ninguém deu satisfação', last_ts: hAgo(2.6),  last_sender: '@joao.r',     unread_count: 2, message_count: 18440 },
      { chat_id: '-1003322', cinema_name: 'Petra Belas Artes',     city: 'São Paulo',      member_count:  942, last_message: 'a programação cult dessa semana é incrível',  last_ts: hAgo(5.0),  last_sender: '@cinefila',   unread_count: 0, message_count: 12780 },
      { chat_id: '-1005566', cinema_name: 'Estação NET Botafogo',  city: 'Rio de Janeiro', member_count:  712, last_message: 'pessoal, alguém vai no Cabaret hoje?',       last_ts: hAgo(7.2),  last_sender: '@anaclara',   unread_count: 1, message_count:  9320 },
      { chat_id: '-1007890', cinema_name: 'Cinemark Recife Plaza', city: 'Recife',         member_count:  504, last_message: 'a sala 5 tá com som baixo de novo',          last_ts: hAgo(20),   last_sender: '@pedroh',     unread_count: 0, message_count:  7812 },
      { chat_id: '-1002211', cinema_name: 'Cinépolis JK',          city: 'São Paulo',      member_count:  341, last_message: 'pré-estreia confirmada para sexta',           last_ts: hAgo(36),   last_sender: '@cine.bot',   unread_count: 0, message_count:  5402 },
    ];
  },

  // Conversa simulada com mistura de usuários e o bot.
  chatMessages(chatId: string): ChatMessage[] {
    const t = (h: number) => hAgo(h);
    const seed = chatId.slice(-4);
    const cn = MOCK.chats().find((c) => c.chat_id === chatId)?.cinema_name ?? chatId;
    return [
      { id: `${seed}-1`,  chat_id: chatId, text: 'Bom dia pessoal! Quem vai conferir o lançamento de hoje?',                                          timestamp: t(6.5),  sender_handle: '@mariana_s',  sender_name: 'Mariana Silva',     is_bot: false, sentiment_label: 'positive', intent: 'small_talk' },
      { id: `${seed}-2`,  chat_id: chatId, text: 'Eu vou! Sessão das 19h. Já comprei ingresso pelo app.',                                              timestamp: t(6.3),  sender_handle: '@joao.r',     sender_name: 'João Ribeiro',      is_bot: false, sentiment_label: 'positive', intent: 'small_talk' },
      { id: `${seed}-3`,  chat_id: chatId, text: `Olá! 👋 Para o ${cn}, hoje temos: 14h, 17h, 19h e 21h45. Sala 5 com Dolby Atmos. Bons filmes!`,        timestamp: t(6.2),  sender_handle: '@cine.bot',   sender_name: 'CineBot',           is_bot: true,  intent: 'info_session' },
      { id: `${seed}-4`,  chat_id: chatId, text: 'A pipoca tá um absurdo de cara hoje em dia 😡',                                                      timestamp: t(4.0),  sender_handle: '@silvio.m',   sender_name: 'Silvio Mendes',     is_bot: false, sentiment_label: 'negative', intent: 'complaint' },
      { id: `${seed}-5`,  chat_id: chatId, text: 'Concordo, mas o filme em si vale a pena, viu',                                                       timestamp: t(3.8),  sender_handle: '@cinefila',   sender_name: 'Cinéfila',          is_bot: false, sentiment_label: 'neutral',  intent: 'small_talk' },
      { id: `${seed}-6`,  chat_id: chatId, text: 'Alguém viu o filme devorador de umas coisa la? Ouvi dizer que é bom',                               timestamp: t(2.1),  sender_handle: '@anaclara',   sender_name: 'Ana Clara',         is_bot: false, sentiment_label: 'positive', intent: 'recommendation' },
      { id: `${seed}-7`,  chat_id: chatId, text: '🎬 Você quis dizer **Devorador de Estrelas** (2023)? Está em cartaz na sala 3 às 21h. Sinopse: um documentário sobre o colapso de uma estrela vista por três astrônomos rivais.', timestamp: t(2.0),  sender_handle: '@cine.bot',   sender_name: 'CineBot',           is_bot: true,  intent: 'movie_resolve', reply_to_id: `${seed}-6` },
      { id: `${seed}-8`,  chat_id: chatId, text: 'Issoooo! Obrigada hahaha sempre esqueço o nome',                                                     timestamp: t(1.95), sender_handle: '@anaclara',   sender_name: 'Ana Clara',         is_bot: false, sentiment_label: 'positive', intent: 'thanks' },
      { id: `${seed}-9`,  chat_id: chatId, text: 'alguém viu a sessão das 21h?',                                                                       timestamp: t(0.05), sender_handle: '@mariana_s',  sender_name: 'Mariana Silva',     is_bot: false, sentiment_label: 'neutral',  intent: 'question' },
    ];
  },
};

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

  // Fase 4 — operações
  async getHealth(): Promise<BotHealth> {
    return safeGet<BotHealth>('/ops/health', undefined, MOCK.health());
  },
  async getPipeline(): Promise<PipelineStage[]> {
    return safeGet<PipelineStage[]>('/ops/pipeline', undefined, MOCK.pipeline());
  },
  async getLogs(limit = 50): Promise<LogEntry[]> {
    return safeGet<LogEntry[]>('/ops/logs', { limit }, MOCK.logs());
  },
  async getModeration(args: { status?: string; limit?: number } = {}): Promise<ModerationItem[]> {
    return safeGet<ModerationItem[]>('/ops/moderation', args as Record<string, unknown>, MOCK.moderation());
  },
  async moderationAction(id: number, action: 'hide' | 'resolve' | 'ban'): Promise<{ ok: boolean }> {
    try {
      const r = await api.post(`/ops/moderation/${id}/${action}`);
      return r.data ?? { ok: true };
    } catch {
      return { ok: true };
    }
  },
  async getAnomalies(): Promise<Anomaly[]> {
    return safeGet<Anomaly[]>('/ops/anomalies', undefined, MOCK.anomalies());
  },

  // Fase 4 — governança
  async getCinemasFull(): Promise<CinemaRow[]> {
    return safeGet<CinemaRow[]>('/gov/cinemas', undefined, MOCK.cinemas());
  },
  async getCinemaProfile(id: string): Promise<CinemaRow | null> {
    const fallback = MOCK.cinemas().find((c) => c.cinema_id === id) ?? null;
    return safeGet<CinemaRow | null>(`/gov/cinemas/${encodeURIComponent(id)}`, undefined, fallback);
  },
  async getUsersFull(): Promise<UserRow[]> {
    return safeGet<UserRow[]>('/gov/users', undefined, MOCK.users());
  },
  async userAction(id: string, action: 'ban' | 'unban' | 'opt_out'): Promise<{ ok: boolean }> {
    try {
      const r = await api.post(`/gov/users/${id}/${action}`);
      return r.data ?? { ok: true };
    } catch {
      return { ok: true };
    }
  },
  async getAudit(): Promise<AuditEntry[]> {
    return safeGet<AuditEntry[]>('/gov/audit', undefined, MOCK.audit());
  },
  async getAIConfig(): Promise<AIConfig> {
    return safeGet<AIConfig>('/gov/config', undefined, MOCK.config());
  },
  async saveAIConfig(cfg: Partial<AIConfig>): Promise<{ ok: boolean }> {
    try {
      const r = await api.put('/gov/config', cfg);
      return r.data ?? { ok: true };
    } catch {
      return { ok: true };
    }
  },
  async runPredictionsNow(scope: string): Promise<{ ok: boolean; job_id: string }> {
    try {
      const r = await api.post('/ops/predictions/run', { scope });
      return r.data ?? { ok: true, job_id: 'job_' + Math.random().toString(36).slice(2, 8) };
    } catch {
      return { ok: true, job_id: 'job_' + Math.random().toString(36).slice(2, 8) };
    }
  },

  // Fase 4 — exports
  async getExports(): Promise<ExportJob[]> {
    return safeGet<ExportJob[]>('/ops/exports', undefined, MOCK.exports());
  },
  async createExport(input: { kind: ExportJob['kind']; scope: string }): Promise<ExportJob> {
    try {
      const r = await api.post('/ops/exports', input);
      return r.data;
    } catch {
      return {
        id: 'exp_' + Math.random().toString(36).slice(2, 8),
        kind: input.kind,
        scope: input.scope,
        status: 'queued',
        requested_by: 'br@brnx.com.br',
        requested_at: new Date().toISOString(),
      };
    }
  },

  // Fase 5 — conversas (chat estilo WhatsApp Web)
  async getChats(): Promise<ChatSummary[]> {
    return safeGet<ChatSummary[]>('/chat/list', undefined, MOCK.chats());
  },
  async getChatMessages(chatId: string, limit = 200): Promise<ChatMessage[]> {
    return safeGet<ChatMessage[]>(
      `/chat/${encodeURIComponent(chatId)}/messages`,
      { limit },
      MOCK.chatMessages(chatId),
    );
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
      // Erro de rede / backend offline — fallback otimista pra demo.
      return optimistic;
    }
  },
};

export type { DailyCount, CinemaCount, MessageStats, CinemaStats, HourlyCount };
