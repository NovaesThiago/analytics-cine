import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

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

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 10000,
});

export const analyticsAPI = {
  async getStats(startDate?: string, endDate?: string): Promise<MessageStats> {
    const response = await api.get('/analytics/stats', {
      params: {
        ...(startDate && { start_date: startDate }),
        ...(endDate && { end_date: endDate }),
      },
    });
    return response.data;
  },

  async getDailyTrend(startDate?: string, endDate?: string): Promise<DailyCount[]> {
    const response = await api.get('/analytics/daily-trend', {
      params: {
        ...(startDate && { start_date: startDate }),
        ...(endDate && { end_date: endDate }),
      },
    });
    return response.data || [];
  },

  async getCinemaDistribution(): Promise<CinemaCount[]> {
    const response = await api.get('/analytics/cinema-distribution');
    return response.data || [];
  },

  async getTopCinemas(limit: number = 10): Promise<CinemaCount[]> {
    const response = await api.get('/analytics/top-cinemas', {
      params: { limit },
    });
    return response.data || [];
  },

  async getCinemaStats(cinemaId: string): Promise<CinemaStats> {
    const response = await api.get(`/analytics/cinema/${cinemaId}`);
    return response.data;
  },

  async getHourlyDistribution(startDate?: string, endDate?: string): Promise<HourlyCount[]> {
    const response = await api.get('/analytics/hourly-distribution', {
      params: {
        ...(startDate && { start_date: startDate }),
        ...(endDate && { end_date: endDate }),
      },
    });
    return response.data || [];
  },

  async getAllMessages() {
    const response = await api.get('/messages');
    return response.data || [];
  },
};

export type { DailyCount, CinemaCount, MessageStats, CinemaStats, HourlyCount };
