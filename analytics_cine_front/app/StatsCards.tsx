'use client';

import { MessageStats } from '@/analytics-api';
import { BarChart3, Clapperboard, Users } from 'lucide-react';

interface StatsCardsProps {
  stats: MessageStats | null;
  loading: boolean;
}

export function StatsCards({ stats, loading }: StatsCardsProps) {
  const cards = [
    {
      title: 'Total de Mensagens',
      value: stats?.total_messages || 0,
      icon: BarChart3,
      gradient: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Cinemas',
      value: stats?.total_cinemas || 0,
      icon: Clapperboard,
      gradient: 'from-purple-500 to-purple-600',
    },
    {
      title: 'Usuários',
      value: stats?.total_users || 0,
      icon: Users,
      gradient: 'from-pink-500 to-pink-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 hover:shadow-lg transition-all group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">
                  {card.title}
                </p>
                <p className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  {loading ? '-' : card.value.toLocaleString('pt-BR')}
                </p>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${card.gradient} shadow-lg group-hover:shadow-xl transition-all`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
