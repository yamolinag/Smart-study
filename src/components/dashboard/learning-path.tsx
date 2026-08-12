'use client';

import Link from 'next/link';
import { CheckCircle, Circle, Lock } from 'lucide-react';
import { type AdaptiveLearningPathOutput } from '@/ai/flows/adaptive-learning-path';
import { availableLessons, type Lesson } from '@/lib/data';
import { useProgress } from '@/lib/hooks/use-progress';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';

type LearningPathProps = {
  path: AdaptiveLearningPathOutput;
};

export function LearningPath({ path }: LearningPathProps) {
  const { userProgress } = useProgress();
  const completedLessons = userProgress?.completedLessons || [];
  
  const pathLessons = path.lessons
    .map(pathLesson => availableLessons.find(l => l.lessonId === pathLesson.lessonId))
    .filter((l): l is Lesson => l !== undefined);
  
  const currentLessonIndex = pathLessons.findIndex(l => !completedLessons.includes(l.id));

  return (
    <div className="relative">
      {/* Dotted line */}
      <div className="absolute left-7 top-0 bottom-0 w-0.5 bg-border border-l-2 border-dashed"></div>

      <div className="space-y-8">
        {pathLessons.map((lesson, index) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isCurrent = index === currentLessonIndex;
          const isLocked = index > currentLessonIndex && currentLessonIndex !== -1;

          let Icon = Lock;
          let iconColor = 'text-muted-foreground';
          if (isCompleted) {
            Icon = CheckCircle;
            iconColor = 'text-green-500';
          } else if (isCurrent) {
            Icon = Circle;
            iconColor = 'text-primary animate-pulse';
          }

          return (
            <div key={lesson.id} className="flex items-center gap-6">
              <div className="z-10 flex h-14 w-14 items-center justify-center rounded-full bg-background">
                <Icon className={cn('h-8 w-8', iconColor)} />
              </div>
              <div className="flex-1 rounded-lg border bg-card p-4 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">{lesson.topic}</p>
                        <h3 className="text-lg font-semibold font-headline">{lesson.title}</h3>
                    </div>
                    <Button asChild disabled={isLocked} className="mt-4 md:mt-0">
                        <Link href={`/dashboard/lesson/${lesson.id}`}>
                            {isCompleted ? 'Repasar' : isCurrent ? 'Empezar' : 'Bloqueado'}
                        </Link>
                    </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
