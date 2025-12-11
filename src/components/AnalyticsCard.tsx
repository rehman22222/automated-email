import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { exportAnalyticsCSV } from '@/lib/analytics';
import { BarChart3, Download, Calendar, CalendarDays, CalendarRange } from 'lucide-react';

export function AnalyticsCard() {
  const { analytics } = useApp();

  const stats = [
    { label: 'Today', value: analytics.total_sent_today, icon: Calendar },
    { label: 'This Week', value: analytics.total_sent_this_week, icon: CalendarDays },
    { label: 'This Month', value: analytics.total_sent_this_month, icon: CalendarRange },
  ];

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h3 className="font-medium">Email Analytics</h3>
        </div>
        <Button variant="outline" size="sm" onClick={exportAnalyticsCSV}>
          <Download className="w-4 h-4 mr-1" />
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="text-center p-3 rounded-lg bg-muted/50">
            <Icon className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
            <p className="text-2xl font-semibold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
