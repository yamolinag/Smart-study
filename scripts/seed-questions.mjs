// scripts/seed-questions.mjs
// Carga el banco de preguntas desde docs/question-bank/seed-batch-01.json a Firestore.
// Uso: node scripts/seed-questions.mjs [--file path/to/questions.json] [--clear]
import { getDb } from './lib/firebase-admin.mjs';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const fileFlagIndex = args.indexOf('--file');
const filePath = fileFlagIndex !== -1 ? args[fileFlagIndex + 1] : 'docs/question-bank/seed-batch-01.json';
const shouldClear = args.includes('--clear');

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function main() {
  const db = getDb();
  const questions = JSON.parse(readFileSync(resolve(filePath), 'utf8'));

  console.log(`📚 Cargando ${questions.length} preguntas desde ${filePath}...`);

  if (shouldClear) {
    console.log('🧹 Limpiando colección questionBank...');
    const snapshot = await db.collection('questionBank').get();
    const batch = db.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    console.log(`   Eliminados ${snapshot.size} documentos existentes.`);
  }

  const now = new Date().toISOString();
  let added = 0;
  let skipped = 0;

  // Procesar en lotes de 50 para no exceder el límite de escritura por batch
  for (let i = 0; i < questions.length; i += 50) {
    const chunk = questions.slice(i, i + 50);
    const batch = db.batch();

    for (const q of chunk) {
      // Generar un ID determinístico basado en el contenido para evitar duplicados
      const id = slugify(`${q.grade}-${q.area}-${q.subject}-${q.topic}-${q.text}`).slice(0, 150);
      const ref = db.collection('questionBank').doc(id);

      const existing = await ref.get();
      if (existing.exists) {
        skipped++;
        continue;
      }

      batch.set(ref, {
        grade: q.grade,
        area: q.area,
        subject: q.subject,
        topic: q.topic,
        level: q.level,
        text: q.text,
        answers: q.answers,
        correct: q.correct,
        metadata: q.metadata || {},
        createdAt: now,
        updatedAt: now,
      });
      added++;
    }

    if (chunk.length > 0) {
      await batch.commit();
      console.log(`   Procesado lote ${Math.floor(i / 50) + 1} (${chunk.length} preguntas)`);
    }
  }

  console.log(`\n✅ Listo!`);
  console.log(`   ➕ Agregadas: ${added}`);
  console.log(`   ⏭️  Omitidas (ya existían): ${skipped}`);
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});