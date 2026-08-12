'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useProgress } from '@/lib/hooks/use-progress';
import { SmartStudyLogo } from '@/components/shared/logo';
import { Loader2 } from 'lucide-react';
import { loginWithEmailAndPassword, registerWithEmailAndPassword } from '@/lib/firebase/auth';

export default function NameSelectorPage() {
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { fetchAndSetUser } = useProgress();

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userName.trim().length < 3) return;
    if (!email.trim() || password.trim().length < 6) {
      setError('Ingresa un correo válido y una contraseña de al menos 6 caracteres.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const authUser = mode === 'register'
        ? await registerWithEmailAndPassword(email.trim(), password)
        : await loginWithEmailAndPassword(email.trim(), password);

      await fetchAndSetUser(userName.trim(), authUser?.uid);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'No se pudo completar el acceso.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8">
        <SmartStudyLogo />
      </div>
      <Card className="w-full max-w-md animate-in fade-in">
        <CardContent className="flex flex-col items-center justify-center p-8">
          <h1 className="font-headline text-3xl font-bold text-center">¿Cómo te llamas?</h1>
          <p className="text-muted-foreground mt-2 text-center">Escribe tu nombre para guardar o recuperar tu progreso.</p>
          <form onSubmit={handleContinue} className="flex flex-col gap-4 my-8 w-full max-w-sm">
            <Input
              type="text"
              placeholder="Escribe tu nombre aquí..."
              value={userName}
              onChange={e => setUserName(e.target.value)}
              required
              minLength={3}
              className="text-center text-lg h-12"
              disabled={isLoading}
            />
            <Input
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="text-center text-lg h-12"
              disabled={isLoading}
            />
            <Input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
              className="text-center text-lg h-12"
              disabled={isLoading}
            />
            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}
            <div className="flex gap-2">
              <Button type="button" variant={mode === 'register' ? 'default' : 'outline'} size="sm" onClick={() => setMode('register')} disabled={isLoading}>
                Crear cuenta
              </Button>
              <Button type="button" variant={mode === 'login' ? 'default' : 'outline'} size="sm" onClick={() => setMode('login')} disabled={isLoading}>
                Iniciar sesión
              </Button>
            </div>
            <Button size="lg" type="submit" disabled={userName.trim().length < 3 || !email.trim() || password.trim().length < 6 || isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {mode === 'login' ? 'Entrando...' : 'Creando...'}
                </>
              ) : (
                mode === 'login' ? 'Entrar a Smart Study' : '¡Comenzar a aprender!'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
