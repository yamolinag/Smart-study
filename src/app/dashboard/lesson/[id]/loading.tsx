import { Skeleton } from "@/components/ui/skeleton";

export default function LessonLoading() {
  return (
    <div className="container mx-auto">
      <div className="space-y-2 mb-8">
        <Skeleton className="h-6 w-1/4" />
        <Skeleton className="h-12 w-3/4" />
      </div>

      <div className="w-full space-y-6">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    </div>
  );
}
