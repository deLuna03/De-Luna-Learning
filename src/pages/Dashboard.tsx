import { WelcomeCard } from '@/components/dashboard/WelcomeCard';
import { QuickStats } from '@/components/dashboard/QuickStats';
import { MachineSuggestions } from '@/components/dashboard/MachineSuggestions';
import { ProgressChart } from '@/components/dashboard/ProgressChart';
import { RecentActivity } from '@/components/dashboard/RecentActivity';

export function Dashboard() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <WelcomeCard />
      <QuickStats />
      <MachineSuggestions />
      <div className="grid gap-6 lg:grid-cols-2">
        <ProgressChart />
        <RecentActivity />
      </div>
    </div>
  );
}
