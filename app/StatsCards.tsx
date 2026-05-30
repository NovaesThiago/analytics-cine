'use client';

import { MessageStats } from '@/analytics-api';
import { BarChart3, Clapperboard, Users, ArrowUpRight } from 'lucide-react';

interface StatsCardsProps {
  stats: MessageStats | null;
  loading: boolean;
}

export function StatsCards({ stats, loading }: StatsCardsProps) {
  const cards = [
    {
      title: 'Total de Mensagens',
      value: stats?.total_messages ?? 0,
      icon: BarChart3,
      hero: true,
    },
    {
      title: 'Cinemas',
      value: stats?.total_cinemas ?? 0,
      icon: Clapperboard,
      hero: false,
    },
    {
      title: 'Usuários',
      value: stats?.total_users ?? 0,
      icon: Users,
      hero: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        const display = loading ? '—' : card.value.toLocaleString('pt-BR');

        if (card.hero) {
          return (
            <div
              key={idx}
              className="cine-card-lime cine-card-hover p-6 relative overflow-hidden animate-rise"
              style={{ animationDelay: `${idx * 70}ms` }}
            >
              <div className="flex items-start justify-between">
                <span className="grid place-items-center w-11 h-11 rounded-xl bg-on-lime/10 text-on-lime">
                  <Icon className="w-6 h-6" strokeWidth={2.2} />
                </span>
                <span className="pill bg-on-lime/10 !text-on-lime border-transparent">
                  <ArrowUpRight className="w-3.5 h-3.5" /> ao vivo
                </span>
              </div>
              <p className="mt-6 text-sm font-semibold text-on-lime/70">{card.title}</p>
              <p className="font-display text-5xl font-extrabold tracking-tight text-on-lime tabular-nums">
                {display}
              </p>
            </div>
          );
        }

        return (
          <div
            key={idx}
            className="cine-card cine-card-hover p-6 animate-rise"
            style={{ animationDelay: `${idx * 70}ms` }}
          >
            <div className="flex items-start justify-between">
              <span className="grid place-items-center w-11 h-11 rounded-xl bg-surface-2 text-lime border border-line">
                <Icon className="w-6 h-6" strokeWidth={2.2} />
              </span>
            </div>
            <p className="mt-6 text-sm font-semibold text-muted">{card.title}</p>
            <p className="font-display text-5xl font-extrabold tracking-tight text-ink tabular-nums">
              {display}
            </p>
          </div>
        );
      })}
    </div>
  );
}
