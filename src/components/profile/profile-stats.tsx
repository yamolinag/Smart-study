// src/components/profile/profile-stats.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { availableLessons } from '@/lib/data';
import { Skeleton } from '../ui/skeleton';
import { useProgress, XP_PER_LEVEL } from '@/lib/hooks/use-progress';
import { Progress } from '../ui/progress';

export function ProfileStats() {
  const { userProgress } = useProgress();
  
  if (!userProgress) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-5 w-20" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-4 w-full mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const { xp = 0, level = 1, completedLessons = [] } = userProgress;
  const xpForCurrentLevel = (level - 1) * XP_PER_LEVEL;
  const xpForNextLevel = level * XP_PER_LEVEL;
  const xpInCurrentLevel = xp - xpForCurrentLevel;
  const xpNeededForNextLevel = xpForNextLevel - xpForCurrentLevel;
  const levelProgressPercentage = (xpInCurrentLevel / xpNeededForNextLevel) * 100;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">Nivel y Experiencia</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">{level}</span>
            <span className="text-sm text-muted-foreground">Nivel</span>
          </div>
          <Progress value={levelProgressPercentage} />
          <p className="text-xs text-muted-foreground text-right">
            {xpInCurrentLevel.toLocaleString()} / {xpNeededForNextLevel.toLocaleString()} XP para el siguiente nivel
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">Lecciones Completadas</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">{completedLessons.length}</span>
            <span className="text-sm text-muted-foreground">de {availableLessons.length}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Sigue aprendiendo para desbloquear todas las lecciones.</p>
        </CardContent>
      </Card>
    </div>
  );
}
