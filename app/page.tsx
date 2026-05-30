'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, MessageStats, DailyCount, CinemaCount, HourlyCount } from '@/analytics-api';
import { StatsCards } from './StatsCards';
import { DailyTrendChart } from './DailyTrendChart';
import { TopCinemasChart } from './TopCinemasChart';
import { CinemaDistributionChart } from './CinemaDistributionChart';
import { HourlyDistributionChart } from './HourlyDistributionChart';
import { RefreshCw, CalendarRange } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState<MessageStats | null>(null);
  const [dailyTrend, setDailyTrend] = useState<DailyCount[]>([]);
  const [topCinemas, setTopCinemas] = useState<CinemaCount[]>([]);
  const [cinemaDistribution, setCinemaDistribution] = useState<CinemaCount[]>([]);
  const [hourlyDistribution, setHourlyDistribution] = useState<HourlyCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [startDate, setStartDate] = useState<string>(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsData, trendData, topCinemasData, distributionData, hourlyData] = await Promise.all([
        analyticsAPI.getStats(startDate, endDate),
        analyticsAPI.getDailyTrend(startDate, endDate),
        analyticsAPI.getTopCinemas(10),
        analyticsAPI.getCinemaDistribution(),
        analyticsAPI.getHourlyDistribution(startDate, endDate),
      ]);

      setStats(statsData);
      setDailyTrend(trendData);
      setTopCinemas(topCinemasData);
      setCinemaDistribution(distributionData);
      setHourlyDistribution(hourlyData);
    } catch (err) {
      setError('Falha ao carregar dados. Verifique se o backend está rodando.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Cabeçalho editorial */}
      <div className="mb-8 animate-rise">
        <span className="pill pill-lime mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-on-lime animate-pulse" />
          em tempo real
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-ink">
          O painel da <span className="text-lime-deep dark:text-lime">tela grande</span>.
        </h1>
        <p className="mt-3 text-muted max-w-xl">
          Engajamento, conversas e tendências dos cinemas — destilados num só lugar.
        </p>
      </div>

      {/* Barra de filtros — estilo "ingresso" */}
      <div className="cine-card p-5 mb-8 animate-rise" style={{ animationDelay: '80ms' }}>
        <div className="flex flex-col lg:flex-row lg:items-end gap-4">
          <div className="flex items-center gap-2 text-ink-soft">
            <CalendarRange className="w-5 h-5 text-lime-deep dark:text-lime" />
            <span className="font-display font-bold">Período</span>
          </div>
          <div className="flex flex-1 flex-col sm:flex-row gap-4">
            <label className="flex-1">
              <span className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Data inicial</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-cine"
              />
            </label>
            <label className="flex-1">
              <span className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Data final</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-cine"
              />
            </label>
          </div>
          <button onClick={fetchData} className="btn-lime" disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
        </div>
      </div>

      {/* Erro */}
      {error && (
        <div className="cine-card p-4 mb-8 border-l-4 !border-l-neg">
          <p className="text-neg font-medium">{error}</p>
        </div>
      )}

      {/* Stats */}
      <StatsCards stats={stats} loading={loading} />

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <DailyTrendChart data={dailyTrend} loading={loading} />
        <TopCinemasChart data={topCinemas} loading={loading} />
        <CinemaDistributionChart data={cinemaDistribution} loading={loading} />
        <HourlyDistributionChart data={hourlyDistribution} loading={loading} />
      </div>
    </div>
  );
}
