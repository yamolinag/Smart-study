// src/app/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { FlaskConical, Landmark, BookOpen, Calculator, Languages, ArrowRight, ListTree, CheckCircle, Puzzle, Gamepad2, Brain, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useProgress } from '@/lib/hooks/use-progress';
import { availableLessons } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

type AreaCardData = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  isExternal: boolean;
  href?: string;
};

const studyAreas: AreaCardData[] = [
  {
    id: 'Ciencias Naturales',
    title: 'Ciencias Naturales',
    description: 'Explora los secretos del universo, desde el átomo hasta las galaxias.',
    icon: FlaskConical,
    color: 'from-sky-500 to-sky-700',
    isExternal: false,
  },
  {
    id: 'Ciencias Sociales',
    title: 'Ciencias Sociales',
    description: 'Viaja en el tiempo y descubre cómo se ha formado nuestro mundo.',
    icon: Landmark,
    color: 'from-amber-500 to-amber-700',
    isExternal: false,
  },
  {
    id: 'Español',
    title: 'Español',
    description: 'Domina el arte de la palabra y la comunicación efectiva.',
    icon: BookOpen,
    color: 'from-red-500 to-red-700',
    isExternal: false,
  },
  {
    id: 'Matemáticas',
    title: 'Matemáticas',
    description: 'Desarrolla tu lógica y resuelve los desafíos más complejos.',
    icon: Calculator,
    color: 'from-lime-500 to-lime-700',
    isExternal: false,
  },
  {
    id: 'Inglés',
    title: 'Inglés',
    description: 'Abre las puertas al mundo aprendiendo el idioma global.',
    icon: Languages,
    color: 'from-violet-500 to-violet-700',
    isExternal: false,
  },
];

const gameAreas: AreaCardData[] = [
    {
        id: 'trivia',
        title: 'Reto Smart Study',
        description: 'Demuestra cuánto sabes en esta trivia de conocimiento general.',
        icon: Brain,
        color: 'from-pink-500 to-pink-700',
        isExternal: true,
        href: '/dashboard/trivia',
    },
    {
        id: 'hanged',
        title: 'Reto de Palabras',
        description: 'Adivina la palabra oculta antes de que se acaben los intentos.',
        icon: Puzzle,
        color: 'from-orange-500 to-orange-700',
        isExternal: true,
        href: '/dashboard/hanged',
    },
    {
        id: 'polymath',
        title: 'Desafío Polimata',
        description: 'Clasifica conceptos de distintas áreas a toda velocidad.',
        icon: Gamepad2,
        color: 'from-indigo-500 to-indigo-700',
        isExternal: true,
        href: '/dashboard/polymath',
    }
]

export default function DashboardPage() {
  const { userProgress } = useProgress();
  const [selectedArea, setSelectedArea] = useState<string | null>(null);

  const getTopicsForArea = (areaTitle: string) => {
    if (!userProgress?.gradeLevel) return [];
    
    // We get the lessons from `availableLessons` which is simpler
    return availableLessons.filter(lesson => lesson.topic === areaTitle);
  };
  
  const getCompletionPercentage = (areaTitle: string) => {
    if (!userProgress) return 0;
    const allAreaLessons = availableLessons.filter(l => l.topic === areaTitle);
    if (allAreaLessons.length === 0) return 0;
    const completedAreaLessons = allAreaLessons.filter(l => userProgress.completedLessons.includes(l.id));
    return (completedAreaLessons.length / allAreaLessons.length) * 100;
  }

  const topics = selectedArea ? getTopicsForArea(selectedArea) : [];
  
  const renderCardContent = (area: any) => (
    <Card className="h-full group hover:border-primary transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl cursor-pointer flex flex-col shadow-sm">
      <CardHeader className="flex flex-row items-start gap-3 p-4 space-y-0">
          <div className={cn("p-2 rounded-lg bg-gradient-to-br text-white shadow-md", area.color)}>
             <area.icon className="h-4 w-4" />
          </div>
          <div className="space-y-1">
             <CardTitle className="font-headline text-base leading-tight">{area.title}</CardTitle>
             <CardDescription className="text-xs">{area.description}</CardDescription>
          </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-1 flex flex-col justify-end">
          {!area.isExternal && (
            <div className="mt-2">
              <Progress value={getCompletionPercentage(area.title)} className="h-1.5" />
              <p className="text-xs text-muted-foreground mt-1 text-right">{getCompletionPercentage(area.title).toFixed(0)}%</p>
            </div>
          )}
          <div className="flex items-center justify-end text-xs font-semibold text-primary mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {area.isExternal ? 'Comenzar' : 'Explorar'} <ArrowRight className="ml-1 h-3 w-3" />
          </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto py-8 space-y-12">
      <div className="space-y-8">
        <div className="space-y-2 text-center">
            <h1 className="text-3xl md:text-4xl font-bold font-headline">Elige tu Aventura de Aprendizaje</h1>
            <p className="text-muted-foreground text-lg">Selecciona un área de estudio para comenzar a explorar tus lecciones.</p>
        </div>

        <Dialog open={!!selectedArea} onOpenChange={(isOpen) => !isOpen && setSelectedArea(null)}>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {studyAreas.map((area) => (
                area.isExternal ? (
                    <Link href={area.href!} key={area.id}>
                        {renderCardContent(area)}
                    </Link>
                ) : (
                    <DialogTrigger key={area.id} asChild onClick={() => setSelectedArea(area.title)}>
                        {renderCardContent(area)}
                    </DialogTrigger>
                )
            ))}
            </div>
            <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle className="font-headline text-2xl flex items-center gap-3">
                <ListTree className="h-6 w-6 text-primary" />
                Temas de {selectedArea}
                </DialogTitle>
                <DialogDescription>
                Estos son los temas disponibles para tu grado actual ({userProgress?.gradeLevel}° Grado).
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-96 overflow-y-auto pr-4">
                <div className="flex flex-col gap-3">
                {topics.length > 0 ? (
                    topics.map((topic, index) => {
                        const isCompleted = userProgress?.completedLessons.includes(topic.id);
                        return (
                            <div key={index} className="flex items-center justify-between rounded-lg border bg-background p-3">
                                <span className="text-sm font-medium text-foreground flex-1 pr-4">{topic.title}</span>
                                {isCompleted ? (
                                    <>
                                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                                        <Button size="sm" variant="outline" asChild>
                                            <Link href={`/dashboard/lesson/${topic.id}`}>Repetir clase</Link>
                                        </Button>
                                    </>
                                ) : (
                                    <Button size="sm" asChild>
                                        <Link href={`/dashboard/lesson/${topic.id}`}>Comenzar clase</Link>
                                    </Button>
                                )}
                            </div>
                        )
                    })
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No hay temas disponibles para esta área en tu grado.</p>
                )}
                </div>
            </div>
            </DialogContent>
        </Dialog>
      </div>
      
       <div className="space-y-8">
        <div className="space-y-2 text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">Pon a Prueba tus Habilidades</h2>
            <p className="text-muted-foreground text-lg">¿Listo para un desafío? ¡Prueba nuestros juegos!</p>
        </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {gameAreas.map((area) => (
                <Link href={area.href!} key={area.id}>
                    {renderCardContent(area)}
                </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
