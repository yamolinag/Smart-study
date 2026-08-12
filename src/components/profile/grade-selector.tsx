'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProgress } from '@/lib/hooks/use-progress';
import { gradeLevels } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';

export function GradeSelector() {
  const { userProgress, updateUserProgress } = useProgress();

  if (!userProgress) {
    return null;
  }

  const handleGradeChange = (newGrade: string) => {
    updateUserProgress({ gradeLevel: newGrade });
  };

  return (
    <Card>
        <CardHeader>
            <CardTitle className="font-headline">Tu Grado Escolar</CardTitle>
            <CardDescription>
                Cambia tu grado para ajustar el contenido y las pruebas a tu nivel.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <Select
                value={userProgress.gradeLevel}
                onValueChange={handleGradeChange}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona tu grado" />
                </SelectTrigger>
                <SelectContent>
                    {gradeLevels.map((grade) => (
                    <SelectItem key={grade.id} value={grade.id}>
                        {grade.name}
                    </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </CardContent>
    </Card>
  );
}
