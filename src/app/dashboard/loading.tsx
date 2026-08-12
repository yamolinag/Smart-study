import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <div className="space-y-8 mt-8">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center gap-6">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="flex-1 space-y-2 rounded-lg border bg-card p-4 shadow-sm">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
