'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, MessageStats, DailyCount, CinemaCount, HourlyCount } from '@/analytics-api';
import { StatsCards } from './StatsCards';
import { DailyTrendChart } from './DailyTrendChart';
import { TopCinemasChart } from './TopCinemasChart';
import { CinemaDistributionChart } from './CinemaDistributionChart';
import { HourlyDistributionChart } from './HourlyDistributionChart';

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
            Dashboard de Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitore o engajamento dos cinemas em tempo real
          </p>
        </div>

        {/* Date Range Filters */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 mb-8">
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Data Inicial
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Data Final
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={fetchData}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all shadow-lg hover:shadow-xl"
            >
              Atualizar
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="glass rounded-2xl p-4 border border-red-500/20 bg-red-50/50 dark:bg-red-950/20 mb-8">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Stats Cards */}
        <StatsCards stats={stats} loading={loading} />

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <DailyTrendChart data={dailyTrend} loading={loading} />
          <TopCinemasChart data={topCinemas} loading={loading} />
          <CinemaDistributionChart data={cinemaDistribution} loading={loading} />
          <HourlyDistributionChart data={hourlyDistribution} loading={loading} />
        </div>
      </div>
    </div>
  );
}
