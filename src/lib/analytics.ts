import { Analytics } from '@/types';

const ANALYTICS_KEY = 'email_outreach_analytics';

export function getAnalytics(): Analytics {
  const stored = localStorage.getItem(ANALYTICS_KEY);
  if (!stored) {
    return {
      total_sent_today: 0,
      total_sent_this_week: 0,
      total_sent_this_month: 0,
      history: [],
    };
  }
  return recalculateAnalytics(JSON.parse(stored));
}

function recalculateAnalytics(analytics: Analytics): Analytics {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  let todayCount = 0;
  let weekCount = 0;
  let monthCount = 0;

  analytics.history.forEach((entry) => {
    if (entry.date === today) todayCount += entry.emails_sent;
    if (entry.date >= weekAgo) weekCount += entry.emails_sent;
    if (entry.date >= monthAgo) monthCount += entry.emails_sent;
  });

  return {
    ...analytics,
    total_sent_today: todayCount,
    total_sent_this_week: weekCount,
    total_sent_this_month: monthCount,
  };
}

export function incrementEmailCount(count: number = 1): Analytics {
  const analytics = getAnalytics();
  const today = new Date().toISOString().split('T')[0];
  
  const existingEntry = analytics.history.find((e) => e.date === today);
  if (existingEntry) {
    existingEntry.emails_sent += count;
  } else {
    analytics.history.push({ date: today, emails_sent: count });
  }

  const updated = recalculateAnalytics(analytics);
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(updated));
  return updated;
}

export function exportAnalyticsCSV(): void {
  const analytics = getAnalytics();
  const csvContent = [
    'date,emails_sent',
    ...analytics.history.map((e) => `${e.date},${e.emails_sent}`),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `email_analytics_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
