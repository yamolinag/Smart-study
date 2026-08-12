import { cn } from "@/lib/utils";
import { Brain } from "lucide-react";

export function SmartStudyLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="p-1 rounded-lg bg-primary text-primary-foreground shadow-md">
          <Brain size={24} />
      </div>
      <span className="text-2xl font-bold font-headline text-foreground">
        Smart Study
      </span>
    </div>
  );
}
