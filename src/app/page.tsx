import { WorkCycleCalendar } from "@/components/ui/work-cycle-calendar";
import { TrimCalculator } from "@/components/ui/trim-calculator";

export default function Home() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <WorkCycleCalendar className="w-full" />
        <TrimCalculator className="w-full" />
      </div>
    </div>
  );
}
