// scripts/seed-topics.mjs
// Carga el catálogo de tópicos con descripciones desde docs/topic-catalog/seed-topics.json a Firestore.
// Uso: node scripts/seed-topics.mjs [--file path/to/topics.json] [--clear]
import { getDb } from './lib/firebase-admin.mjs';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const fileFlagIndex = args.indexOf('--file');
const filePath = fileFlagIndex !== -1 ? args[fileFlagIndex + 1] : 'docs/topic-catalog/seed-topics.json';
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
  const topics = JSON.parse(readFileSync(resolve(filePath), 'utf8'));

  console.log(`📚 Cargando ${topics.length} tópicos desde ${filePath}...`);

  if (shouldClear) {
    console.log('🧹 Limpiando colección topicCatalog...');
    const snapshot = await db.collection('topicCatalog').get();
    const batch = db.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    console.log(`   Eliminados ${snapshot.size} documentos existentes.`);
  }

  const now = new Date().toISOString();
  let added = 0;
  let skipped = 0;

  // Procesar en lotes de 50
  for (let i = 0; i < topics.length; i += 50) {
    const chunk = topics.slice(i, i + 50);
    const batch = db.batch();

    for (const t of chunk) {
      // ID determinístico: grade-area-subject-topic
      const id = slugify(`${t.grade}-${t.area}-${t.subject}-${t.topic}`).slice(0, 150);
      const ref = db.collection('topicCatalog').doc(id);

      const existing = await ref.get();
      if (existing.exists) {
        skipped++;
        continue;
      }

      batch.set(ref, {
        grade: t.grade,
        area: t.area,
        subject: t.subject,
        topic: t.topic,
        description: t.description,
        keywords: t.keywords || [],
        difficulty: t.difficulty || 'easy',
        createdAt: now,
        updatedAt: now,
      });
      added++;
    }

    if (chunk.length > 0) {
      await batch.commit();
      console.log(`   Procesado lote ${Math.floor(i / 50) + 1} (${chunk.length} tópicos)`);
    }
  }

  console.log(`\n✅ Listo!`);
  console.log(`   ➕ Agregados: ${added}`);
  console.log(`   ⏭️  Omitidos (ya existían): ${skipped}`);
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});