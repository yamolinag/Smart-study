// scripts/lib/firebase-admin.mjs
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Inicializa la app de Firebase Admin.
 * Requiere una de estas opciones:
 *  1. Variable de entorno GOOGLE_APPLICATION_CREDENTIALS apuntando al JSON de la cuenta de servicio.
 *  2. Variable de entorno FIREBASE_SERVICE_ACCOUNT con el contenido JSON de la cuenta de servicio.
 *  3. Un archivo `serviceAccountKey.json` en la raíz del proyecto.
 */
function getServiceAccount() {
  // 1. Variable de entorno con ruta al archivo
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    const p = resolve(process.env.GOOGLE_APPLICATION_CREDENTIALS);
    return JSON.parse(readFileSync(p, 'utf8'));
  }
  // 2. Variable de entorno con el contenido JSON
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  }
  // 3. Archivo por defecto en la raíz
  try {
    const p = resolve('serviceAccountKey.json');
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    throw new Error(
      [
        'No se pudo cargar la cuenta de servicio de Firebase.',
        'Coloca el archivo serviceAccountKey.json en la raíz del proyecto,',
        'o define la variable de entorno GOOGLE_APPLICATION_CREDENTIALS con la ruta al JSON,',
        'o FIREBASE_SERVICE_ACCOUNT con el contenido JSON.',
      ].join('\n')
    );
  }
}

let db;

/**
 * Determina si se debe usar el emulador local de Firestore.
 * Se activa con la variable de entorno FIRESTORE_EMULATOR_HOST=localhost:8080
 * o si se pasa la bandera --emulator al script.
 */
function isEmulator() {
  return process.argv.includes('--emulator') || !!process.env.FIRESTORE_EMULATOR_HOST;
}

export function getDb() {
  if (!db) {
    if (isEmulator()) {
      // Usar emulador local sin credenciales
      if (!getApps().length) {
        initializeApp({ projectId: 'demo-smart-study' });
      }
      db = getFirestore();
      db.settings({ host: 'localhost:8080', ssl: false });
      console.log('🌐 Usando emulador local de Firestore en localhost:8080');
    } else {
      const serviceAccount = getServiceAccount();
      if (!getApps().length) {
        initializeApp({
          credential: cert(serviceAccount),
        });
      }
      db = getFirestore();
    }
  }
  return db;
}
