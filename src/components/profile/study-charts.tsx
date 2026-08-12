'use client';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { useProgress } from '@/lib/hooks/use-progress';
import { Skeleton } from '../ui/skeleton';
import { availableLessons } from '@/lib/data';
import { format, subDays, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '../ui/button';
import { useState } from 'react';
import { getFeedbackFromScoresAction } from '@/app/actions';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from '../ui/alert-dialog';
import { Loader2 } from 'lucide-react';

const chartConfig: ChartConfig = {
    minutes: {
        label: "Minutos",
        color: "hsl(var(--primary))",
    },
    score: {
        label: "Calificación",
        color: "hsl(var(--primary))",
    },
    "Ciencias Naturales": { label: "C. Naturales", color: "hsl(var(--chart-1))" },
    "Ciencias Sociales": { label: "C. Sociales", color: "hsl(var(--chart-2))" },
    "Español": { label: "Español", color: "hsl(var(--chart-3))" },
    "Matemáticas": { label: "Matemáticas", color: "hsl(var(--chart-4))" },
    "Inglés": { label: "Inglés", color: "hsl(var(--chart-5))" },
}

export function StudyCharts() {
  const { userProgress } = useProgress();
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!userProgress) {
    return (
        <div className="grid gap-8 md:grid-cols-2">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
        </div>
    )
  }
    
  const diagnosticData = userProgress.diagnosticResults || {};
  const areas = ["Ciencias Naturales", "Ciencias Sociales", "Español", "Matemáticas", "Inglés"];
  const areaScores = areas.map(area => ({
    name: area,
    score: diagnosticData[area] || 0,
    fill: `hsl(var(--chart-${areas.indexOf(area) + 1}))`,
  }));

  const totalScore = areaScores.reduce((sum, item) => sum + item.score, 0);
  const averageScore = areaScores.length > 0 ? parseFloat((totalScore / areaScores.length).toFixed(1)) : 0;

  const fullChartData = [
    { name: 'General', score: averageScore, fill: 'hsl(var(--primary))' },
    ...areaScores
  ];

  // Calculate performance data based on completed lessons
  const performanceData = areas.map(area => {
    const totalLessonsInArea = availableLessons.filter(l => l.topic === area).length;
    const completedLessonsInArea = availableLessons.filter(l => l.topic === area && userProgress.completedLessons.includes(l.id)).length;
    const performanceScore = totalLessonsInArea > 0 ? parseFloat(((completedLessonsInArea / totalLessonsInArea) * 10).toFixed(1)) : 0;
    return {
        name: area,
        score: performanceScore,
        fill: `hsl(var(--chart-${areas.indexOf(area) + 1}))`,
    };
  });
  
  const totalPerformance = performanceData.reduce((sum, item) => sum + item.score, 0);
  const averagePerformance = performanceData.length > 0 ? parseFloat((totalPerformance / performanceData.length).toFixed(1)) : 0;

  const fullPerformanceData = [
    { name: 'General', score: averagePerformance, fill: 'hsl(var(--primary))' },
    ...performanceData
  ];

  // Prepare data for study time chart
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i)).reverse();
  const studyTimeData = last7Days.map(date => {
    const dateString = format(date, 'yyyy-MM-dd');
    const dayName = format(date, 'eee', { locale: es });
    return {
      date: dayName.charAt(0).toUpperCase() + dayName.slice(1),
      minutes: Math.round(userProgress.studyTime[dateString] || 0),
    };
  });

  const handleGenerateFeedback = async () => {
    if (!userProgress || !userProgress.diagnosticResults) return;

    setIsLoadingFeedback(true);
    setFeedback(null);
    
    try {
        const result = await getFeedbackFromScoresAction({
            scores: userProgress.diagnosticResults,
            studentName: userProgress.userName,
            gradeLevel: userProgress.gradeLevel
        });
        setFeedback(result);
    } catch (error) {
        console.error(error);
        setFeedback("Hubo un error al generar el feedback. Por favor, inténtalo de nuevo.");
    } finally {
        setIsLoadingFeedback(false);
    }
  };


  return (
    <>
        <div className="grid gap-8 md:grid-cols-2">
            <Card>
                <CardHeader>
                <CardTitle className="font-headline">Conocimientos Previos</CardTitle>
                <CardDescription>Tu desempeño en la prueba de diagnóstico inicial.</CardDescription>
                </CardHeader>
                <CardContent>
                <ChartContainer config={chartConfig} className="h-[200px] w-full">
                    <BarChart accessibilityLayer data={fullChartData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid horizontal={false} />
                        <XAxis type="number" domain={[0, 10]} dataKey="score" />
                        <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} tickMargin={8} width={100} />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dot" />}
                        />
                        <Bar dataKey="score" radius={4}>
                            {fullChartData.map((entry, index) => (
                                <Bar key={`bar-${index}`} dataKey="score" fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ChartContainer>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleGenerateFeedback} disabled={isLoadingFeedback}>
                        {isLoadingFeedback && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Generar Feedback
                    </Button>
                </CardFooter>
            </Card>
            <Card>
                <CardHeader>
                <CardTitle className="font-headline">Rendimiento por Área</CardTitle>
                <CardDescription>Tu progreso en las lecciones completadas.</CardDescription>
                </CardHeader>
                <CardContent>
                <ChartContainer config={chartConfig} className="h-[200px] w-full">
                    <BarChart accessibilityLayer data={fullPerformanceData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid horizontal={false} />
                        <XAxis type="number" domain={[0, 10]} dataKey="score" />
                        <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} tickMargin={8} width={100} />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dot" />}
                        />
                        <Bar dataKey="score" radius={4}>
                            {fullPerformanceData.map((entry, index) => (
                                <Bar key={`bar-perf-${index}`} dataKey="score" fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ChartContainer>
                </CardContent>
            </Card>
        </div>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Tiempo de Estudio (Últimos 7 Días)</CardTitle>
                <CardDescription>Tu dedicación diaria medida en minutos.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[200px] w-full">
                    <BarChart accessibilityLayer data={studyTimeData}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                        />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="minutes" fill="var(--color-minutes)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>

        <AlertDialog open={!!feedback} onOpenChange={(isOpen) => !isOpen && setFeedback(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="font-headline">Feedback de tus Resultados</AlertDialogTitle>
                </AlertDialogHeader>
                <div className="max-h-80 overflow-y-auto pr-4">
                  {feedback && feedback.split('\n').map((line, i) => <p key={i} className="mb-2">{line}</p>)}
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cerrar</AlertDialogCancel>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </>
  );
}
