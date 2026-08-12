// src/app/dashboard/lesson/[id]/page.tsx
import { availableLessons } from "@/lib/data";
import { notFound } from "next/navigation";
import { LessonContent } from "./lesson-content";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { X } from "lucide-react";
import { SmartStudyLogo } from "@/components/shared/logo";

type LessonPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function LessonPage({ params }: LessonPageProps) {
  const { id } = await params;
  const lesson = availableLessons.find(l => l.id === id);

  if (!lesson) {
    notFound();
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
       <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <SmartStudyLogo />
        <Button variant="ghost" asChild>
          <Link href="/">
            <X className="mr-2 h-4 w-4" />
            Salir de la clase
          </Link>
        </Button>
      </header>
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <LessonContent lesson={lesson} />
        </div>
      </main>
    </div>
  );
}
