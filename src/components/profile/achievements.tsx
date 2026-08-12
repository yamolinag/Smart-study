// src/components/profile/achievements.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { achievements } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';
import { useProgress } from '@/lib/hooks/use-progress';
import { useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Button } from '../ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getEarnedAchievements } from '@/lib/achievements';

export function Achievements() {
  const { userProgress } = useProgress();
  const [isExpanded, setIsExpanded] = useState(false);

  if (!userProgress) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Insignias Ganadas</CardTitle>
                <CardDescription>Tu colección de logros y trofeos.</CardDescription>
            </CardHeader>
            <CardContent>
                <Skeleton className="h-24 w-full" />
            </CardContent>
      </Card>
    )
  }
  
  const earnedAchievements = getEarnedAchievements(userProgress);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Insignias Ganadas</CardTitle>
        <CardDescription>Tu colección de logros y trofeos. ¡Sigue así!</CardDescription>
      </CardHeader>
      <CardContent>
        {achievements.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {achievements.map((ach, index) => (
                <div
                  key={ach.id}
                  className={cn(
                    'transition-all duration-300',
                    !isExpanded && index >= 4 ? 'hidden' : 'block'
                  )}
                >
                  <AchievementItem achievement={ach} earned={earnedAchievements.some(e => e.id === ach.id)} />
                </div>
              ))}
            </div>
            {achievements.length > 4 && (
              <div className="mt-6 text-center">
                <Button variant="outline" onClick={() => setIsExpanded(!isExpanded)}>
                  {isExpanded ? 'Ver menos' : 'Ver más'}
                  {isExpanded ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No hay insignias configuradas.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


function AchievementItem({ achievement, earned }: { achievement: any, earned: boolean }) {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className={cn(
                        "flex flex-col items-center text-center p-4 rounded-lg bg-muted/50 transition-all duration-300 h-full",
                        !earned && "opacity-30 grayscale"
                    )}>
                        <achievement.icon className={cn("h-12 w-12 mb-2", earned ? achievement.color : 'text-muted-foreground')} />
                        <h4 className="font-semibold text-sm flex-grow flex items-center">{achievement.title}</h4>
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p className="font-bold">{achievement.title}</p>
                    <p className="text-muted-foreground">{achievement.description}</p>
                    {!earned && <p className="text-xs text-destructive mt-1">(Aún no ganada)</p>}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}
