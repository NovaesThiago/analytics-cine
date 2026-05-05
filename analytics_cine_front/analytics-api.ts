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
};

export type { DailyCount, CinemaCount, MessageStats, CinemaStats, HourlyCount };
