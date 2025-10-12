import { StatCard } from '../stat-card';
import { Users } from 'lucide-react';

export default function StatCardExample() {
  return (
    <div className="p-6 bg-background">
      <StatCard
        title="Total Posts"
        value="24"
        description="Published this month"
        icon={Users}
        trend={{ value: 12, isPositive: true }}
      />
    </div>
  );
}
