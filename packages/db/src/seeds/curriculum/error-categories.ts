import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { errorCategories, type NewErrorCategory } from '@unblock/db/schema/curriculum/error-categories';

// KB 07 §3
const errorCategorySeeds: readonly NewErrorCategory[] = [
  category('verb-tense', 'grammar', 'Tiempos verbales', 'Verb tenses'),
  category('subject-verb-agreement', 'grammar', 'Concordancia entre sujeto y verbo', 'Subject-verb agreement'),
  category('articles', 'grammar', 'Artículos', 'Articles'),
  category('prepositions', 'grammar', 'Preposiciones', 'Prepositions'),
  category('word-order', 'grammar', 'Orden de las palabras', 'Word order'),
  category('plurals', 'grammar', 'Plurales', 'Plurals'),
  category('modals', 'grammar', 'Verbos modales', 'Modal verbs'),
  category('questions', 'grammar', 'Preguntas', 'Questions'),
  category('conditionals', 'grammar', 'Condicionales', 'Conditionals'),
  category('passive', 'grammar', 'Voz pasiva', 'Passive voice'),
  category('wrong-word', 'vocabulary', 'Palabra equivocada', 'Wrong word'),
  category('false-friend', 'vocabulary', 'Falsos amigos', 'False friends'),
  category('collocation', 'vocabulary', 'Palabras que van juntas', 'Collocations'),
  category('register', 'vocabulary', 'Tono formal o informal', 'Formal or informal tone'),
  category('tech-term', 'vocabulary', 'Términos técnicos', 'Technical terms'),
  category('spelling', 'writing', 'Ortografía', 'Spelling'),
  category('punctuation', 'writing', 'Puntuación', 'Punctuation'),
  category('capitalization', 'writing', 'Mayúsculas', 'Capital letters'),
  category('phoneme-th', 'pronunciation', 'El sonido “th”', 'The “th” sound'),
  category('phoneme-v-b', 'pronunciation', 'Los sonidos “v” y “b”', 'The “v” and “b” sounds'),
  category('vowel-length', 'pronunciation', 'Vocales largas y cortas', 'Long and short vowels'),
  category('final-consonant', 'pronunciation', 'Consonantes finales', 'Final consonants'),
  category('word-stress', 'pronunciation', 'Acento de la palabra', 'Word stress'),
  category('intonation', 'pronunciation', 'Entonación', 'Intonation'),
  category('silent-letter', 'pronunciation', 'Letras mudas', 'Silent letters'),
  category('missed-detail', 'comprehension', 'Un detalle que se pasó', 'A missed detail'),
  category('missed-main-idea', 'comprehension', 'La idea principal', 'The main idea'),
  category('wrong-inference', 'comprehension', 'Lo que se quiso decir', 'What was implied'),
  category('task-not-answered', 'discourse', 'No responde a lo que se pide', 'Does not answer the task'),
  category('too-short', 'discourse', 'Respuesta muy corta', 'Answer too short'),
  category('coherence', 'discourse', 'Orden de las ideas', 'Order of ideas'),
  category('politeness', 'discourse', 'Cortesía', 'Politeness'),
];

/** Inserts or refreshes the categories of the corrections. One that an admin edited is not touched. */
export async function seedErrorCategories(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(errorCategories)
    .values([...errorCategorySeeds])
    .onConflictDoUpdate({
      target: errorCategories.key,
      set: {
        group: sql`excluded."group"`,
        nameEs: sql`excluded.name_es`,
        nameEn: sql`excluded.name_en`,
        updatedAt: sql`now()`,
      },
      setWhere: sql`${errorCategories.updatedBy} is null
        and (${errorCategories.group}, ${errorCategories.nameEs}, ${errorCategories.nameEn})
          is distinct from (excluded."group", excluded.name_es, excluded.name_en)`,
    });
}

function category(key: string, group: NewErrorCategory['group'], nameEs: string, nameEn: string): NewErrorCategory {
  return { key, group, nameEs, nameEn };
}
