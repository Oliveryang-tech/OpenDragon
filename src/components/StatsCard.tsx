'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare, Zap, Clock, Activity } from 'lucide-react';

interface Stats {
  totalConversations: number;
  totalMessages: number;
  activeSkills: number;
  uptime: number;
}

export function StatsCard() {
  const [stats, setStats] = useState<Stats>({
    totalConversations: 0,
    totalMessages: 0,
    activeSkills: 3,
    uptime: 0,
  });

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const formatUptime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const items = [
    {
      label: 'Sessions',
      value: stats.totalConversations,
      icon: MessageSquare,
      color: 'text-blue-500',
    },
    {
      label: 'Messages',
      value: stats.totalMessages,
      icon: Activity,
      color: 'text-green-500',
    },
    {
      label: 'Active Skills',
      value: stats.activeSkills,
      icon: Zap,
      color: 'text-purple-500',
    },
    {
      label: 'Uptime',
      value: formatUptime(stats.uptime),
      icon: Clock,
      color: 'text-orange-500',
    },
  ];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-3">
                <div className={`flex-shrink-0 ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-lg font-semibold">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
