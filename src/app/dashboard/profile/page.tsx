'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ProfileStats } from '@/components/profile/profile-stats';
import { StudyCharts } from '@/components/profile/study-charts';
import { Achievements } from '@/components/profile/achievements';
import { Separator } from '@/components/ui/separator';
import { DiagnosticTestTrigger } from '@/components/diagnostic-test-trigger';
import { GradeSelector } from '@/components/profile/grade-selector';
import { useProgress, type UserProgress } from '@/lib/hooks/use-progress';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { saveUserProgress } from '@/app/actions';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Trash2 } from 'lucide-react';
import { ThemeSwitcher } from '@/components/profile/theme-switcher';


function UserNameSelector() {
  const { userProgress, updateUserProgress } = useProgress();
  const [name, setName] = useState(userProgress?.userName || '');
  
  const handleNameChange = async () => {
    if (name.trim().length > 2 && name !== userProgress?.userName && userProgress) {
      const updatedProgress = { ...userProgress, userName: name };
      updateUserProgress({ userName: name }); // Update local state first
      const saveId = userProgress.uid || name;
      await saveUserProgress(saveId, updatedProgress);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Tu Nombre</CardTitle>
        <CardDescription>
          Así es como te identificaremos y guardaremos tu progreso.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex gap-2">
        <Input 
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tu nombre"
        />
        <Button onClick={handleNameChange} disabled={name === userProgress?.userName || name.trim().length < 3}>
          Guardar
        </Button>
      </CardContent>
    </Card>
  )
}

function ResetProgress() {

    const handleReset = () => {
        localStorage.removeItem('userProgress');
        window.location.reload();
    }

    return (
        <Card className="border-destructive/50">
            <CardHeader>
                <CardTitle className="font-headline text-destructive">Zona de Peligro</CardTitle>
                <CardDescription>
                    Esta acción es irreversible. Perderás todo tu progreso guardado.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Restablecer Progreso
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se borrará permanentemente todo tu progreso,
                                incluyendo tu nombre, grado, lecciones completadas y puntos de experiencia.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleReset} className="bg-destructive hover:bg-destructive/90">
                                Sí, borrar mi progreso
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
    )
}


export default function ProfilePage() {
  const { reloadUserProgress, lastSynced } = useProgress();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await reloadUserProgress();
    setIsRefreshing(false);
  };

  // Sincroniza con Firestore cada vez que se visita la página de perfil
  useEffect(() => {
    reloadUserProgress();
  }, [reloadUserProgress]);

  return (
    <div className="container mx-auto">
      <div className="space-y-2 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold font-headline">Mi Perfil</h1>
          <p className="text-muted-foreground text-lg">Aquí puedes ver tu progreso, logros y estadísticas.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
          {isRefreshing ? 'Sincronizando...' : 'Refrescar Datos'}
        </Button>
      </div>
      {lastSynced && (
        <p className="text-xs text-muted-foreground mb-4">
          Última sincronización: {lastSynced.toLocaleTimeString()}
        </p>
      )}
      
      <div className="space-y-8">
        <ProfileStats />
        <Separator />
        <StudyCharts />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <UserNameSelector />
            <GradeSelector />
        </div>
         <Card>
              <CardHeader>
                  <CardTitle className="font-headline">Reevalúa tu Conocimiento</CardTitle>
                  <CardDescription>
                      Realiza la prueba de diagnóstico de nuevo para obtener un feedback actualizado.
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  <DiagnosticTestTrigger />
              </CardContent>
          </Card>
        <Achievements />
        <ThemeSwitcher />
        <Separator />
        <ResetProgress />
      </div>
    </div>
  );
}
