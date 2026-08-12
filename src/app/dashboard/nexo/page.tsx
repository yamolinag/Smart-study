// src/app/dashboard/nexo/page.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { useProgress } from '@/lib/hooks/use-progress';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, User, BrainCircuit, Loader2 } from 'lucide-react';
import { getNexoAssistanceAction } from '@/app/actions';
import { cn } from '@/lib/utils';
import { AITutorAssistanceOutput } from '@/ai/flows/ai-tutor-assistance';

type Message = {
    role: 'user' | 'model';
    content: string | AITutorAssistanceOutput;
};

export default function NexoPage() {
    const { userProgress, loading: progressLoading } = useProgress();
    const [history, setHistory] = useState<Message[]>([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const viewport = scrollAreaRef.current?.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
          viewport.scrollTo({
            top: viewport.scrollHeight,
            behavior: 'smooth',
          });
        }
    }, [history]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim() || !userProgress) return;

        const userMessage: Message = { role: 'user', content: query };
        setHistory(prev => [...prev, userMessage]);
        setLoading(true);
        setQuery('');

        const response = await getNexoAssistanceAction({
            query,
            studentLevel: userProgress.gradeLevel,
            studentName: userProgress.userName,
            subjects: userProgress.subjects,
            diagnosticResults: userProgress.diagnosticResults,
            completedLessons: userProgress.completedLessons,
        });

        const modelMessage: Message = { role: 'model', content: response };
        setHistory(prev => [...prev, modelMessage]);
        setLoading(false);
    };
    
    if (progressLoading) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Cargando Tutor...</p>
            </div>
        );
    }

    const getMessageContent = (msg: Message): string => {
        if (typeof msg.content === 'string') {
            return msg.content;
        }
        return msg.content.response;
    }

    return (
        <div className="relative flex h-[calc(100vh-8rem)] w-full flex-col items-center justify-center p-4">
            <Card className="w-full max-w-2xl h-full flex flex-col">
                <CardHeader className="text-center">
                    <CardTitle className="font-headline text-3xl flex items-center justify-center gap-3">
                        <BrainCircuit className="h-8 w-8 text-primary" />
                        Nexo Tutor
                    </CardTitle>
                    <CardDescription>Tu asistente de IA personal para resolver dudas.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
                    <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
                        <div className="space-y-6">
                            {history.length === 0 && (
                                <div className="text-center text-muted-foreground p-8">
                                    <p>¡Hola! Soy Nexo. Hazme una pregunta para empezar.</p>
                                </div>
                            )}
                            {history.map((msg, index) => (
                                <div key={index} className={cn("flex items-start gap-3", msg.role === 'user' ? 'justify-end' : '')}>
                                    {msg.role === 'model' && (
                                        <div className="p-2 rounded-full bg-primary/10 text-primary"><BrainCircuit size={20} /></div>
                                    )}
                                    <div className={cn("max-w-[75%] rounded-xl p-3", msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                                        <div className="prose prose-sm dark:prose-invert max-w-full whitespace-pre-wrap break-words">
                                            {getMessageContent(msg)}
                                        </div>
                                    </div>
                                    {msg.role === 'user' && (
                                        <div className="p-2 rounded-full bg-muted/80"><User size={20} /></div>
                                    )}
                                </div>
                            ))}
                            {loading && (
                                <div className="flex items-start gap-3">
                                     <div className="p-2 rounded-full bg-primary/10 text-primary"><BrainCircuit size={20} /></div>
                                     <div className="bg-muted rounded-xl p-3">
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                     </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                    <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t pt-4">
                        <Input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Escribe tu pregunta aquí..."
                            disabled={loading}
                        />
                        <Button type="submit" disabled={!query.trim() || loading}>
                            <Send />
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
