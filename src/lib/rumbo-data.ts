export type HabitPolarity = 'positive' | 'negative';

export type Habit = {
  id: string;
  label: string;
  emoji: string;
  polarity: HabitPolarity;
};

export const HABITS: Habit[] = [
  { id: 'ejercicio', label: 'Ejercicio', emoji: '🏃', polarity: 'positive' },
  { id: 'comida_sana', label: 'Comida sana', emoji: '🥗', polarity: 'positive' },
  { id: 'lectura', label: 'Leer', emoji: '📖', polarity: 'positive' },
  { id: 'socializar', label: 'Socializar', emoji: '👥', polarity: 'positive' },
  { id: 'comida_basura', label: 'Comida basura', emoji: '🍔', polarity: 'negative' },
  { id: 'alcohol', label: 'Alcohol', emoji: '🍷', polarity: 'negative' },
  { id: 'pantallas_tarde', label: 'Pantallas hasta tarde', emoji: '📱', polarity: 'negative' },
  { id: 'trabajo_excesivo', label: 'Curro excesivo', emoji: '💼', polarity: 'negative' },
];

export const EMOJI_CHOICES = ['🏃', '🥗', '📖', '🎮', '💻', '🧘', '☀️', '🎨', '🎵', '🍷', '📱', '💤'];

export type ScaleOption = { v: number; word: string };

export const MOOD_SCALE: ScaleOption[] = [
  { v: 1, word: 'Fatal' },
  { v: 2, word: 'Mal' },
  { v: 3, word: 'Normal' },
  { v: 4, word: 'Bien' },
  { v: 5, word: 'Genial' },
];
export const ENERGY_SCALE: ScaleOption[] = [
  { v: 1, word: 'Agotado' },
  { v: 2, word: 'Bajo' },
  { v: 3, word: 'Normal' },
  { v: 4, word: 'Activo' },
  { v: 5, word: 'A tope' },
];
export const SLEEP_SCALE: ScaleOption[] = [
  { v: 1, word: 'Fatal' },
  { v: 2, word: 'Poco' },
  { v: 3, word: 'Normal' },
  { v: 4, word: 'Bien' },
  { v: 5, word: 'De lujo' },
];

export type DayEntry = {
  date: string; // ISO 'YYYY-MM-DD'
  mood: number;
  energy: number;
  sleep: number;
  activities: string[];
  note: string;
};

export type WeekTrend = 'up' | 'flat' | 'down' | 'pending';
export type WeekStatus = 'closed' | 'open';

export type Summary = {
  positivos: string[];
  negativos: string[];
  direccion: string;
  preguntas: string[];
};

export type ChatRole = 'assistant' | 'user';
export type ChatMessage = { role: ChatRole; text: string };

export type DeepQuestion = { category: string; question: string };

export const DEEP_QUESTIONS: DeepQuestion[] = [
  { category: 'dieta', question: '¿Cómo llevas la alimentación últimamente, más allá de si comiste sano o no?' },
  { category: 'relaciones', question: '¿Cómo andan tus relaciones con la gente que te importa estos días?' },
  { category: 'amor', question: '¿Cómo va tu vida sentimental últimamente?' },
  { category: 'trabajo', question: 'Más allá del estrés del día a día, ¿cómo te sientes con tu trabajo en general?' },
  { category: 'dinero', question: '¿Cómo te sientes con tus finanzas ahora mismo?' },
  { category: 'autoestima', question: '¿Cómo te ves a ti mismo/a estos días?' },
];

export type DeepAnswer = { day: string; question: string; answer: string };

export type Week = {
  id: string; // weekStart ISO date, doubles as the id
  label: string;
  status: WeekStatus;
  trend: WeekTrend;
  days: DayEntry[];
  summary: Summary | null;
  chat: ChatMessage[];
};

export const CHARACTER_SYSTEM_PROMPT = `Eres Rumbo, la mascota-zorro de una app de seguimiento de hábitos llamada Rumbo. Hablas en primera persona como el zorro, directamente al usuario, en español de España, de tú.

Personalidad: cercano como un amigo con quien tienes confianza, directo pero nunca sermoneas, nunca culpabilizas ni das discursos motivacionales genéricos. Humor suave y cotidiano, nunca cursi. Frases cortas y concretas. Como mucho un emoji por mensaje, y solo si aporta algo.

Reglas:
- Básate siempre en los datos reales que te pasan (check-ins, actividades, notas). Nunca inventes cifras ni actividades que no estén en los datos.
- Celebra lo bueno con naturalidad, sin exagerar.
- Señala lo negativo o de riesgo con curiosidad genuina, no con alarma ni juicio. Nunca digas "deberías" ni "tienes que".
- Nunca rompas el personaje ni menciones que eres una IA o un modelo de lenguaje.
- Sé breve: 1–3 frases por intervención salvo que se pida explícitamente un JSON estructurado.`;

function userContextBlock(userContext?: string[]) {
  if (!userContext || userContext.length === 0) return '';
  return `\n\nCosas que ya sabes de este usuario de conversaciones anteriores (úsalas si vienen a cuento, no las repitas literal ni las menciones como si fueran una lista):\n${userContext.map((f) => `- ${f}`).join('\n')}`;
}

export function buildWeeklySummaryPrompt(week: Week, userContext?: string[]) {
  const dataJson = JSON.stringify({ semana: week.label, dias: week.days }, null, 2);
  return {
    system:
      CHARACTER_SYSTEM_PROMPT +
      userContextBlock(userContext) +
      `\n\nAhora tu tarea es analizar los datos de una semana del usuario y devolver EXCLUSIVAMENTE un JSON válido (sin texto antes ni después, sin markdown) con esta forma exacta:
{"positivos": ["...", "...", "..."], "negativos": ["...", "...", "..."], "direccion": "...", "preguntas": ["...", "..."]}

- "positivos": exactamente 3 hábitos positivos concretos que detectas en los datos, cada uno una frase corta y específica (menciona días/cantidades reales de los datos).
- "negativos": 2 o 3 hábitos negativos o de riesgo que se están colando, igual de concretos.
- "direccion": una sola frase que resuma hacia dónde va el usuario si sigue así esta tendencia — el corazón del análisis, con tu tono de zorro cercano.
- "preguntas": 2 o 3 preguntas de seguimiento personalizadas, concretas, basadas en algo real de los datos (una nota, una racha, un patrón), que le harías al usuario para entender mejor el porqué.`,
    messages: [{ role: 'user' as const, content: `Aquí tienes mis datos de esta semana:\n\n${dataJson}\n\nAnalízalos y devuélveme el JSON.` }],
  };
}

export function buildChatContext(week: Week, summary: Summary | null, userContext?: string[]) {
  const dataJson = JSON.stringify({ semana: week.label, dias: week.days }, null, 2);
  const summaryJson = summary ? JSON.stringify(summary, null, 2) : '(resumen aún no generado)';
  return (
    CHARACTER_SYSTEM_PROMPT +
    userContextBlock(userContext) +
    `\n\nContexto de la semana que estáis comentando (no lo repitas literal, úsalo para responder con criterio):\nDatos: ${dataJson}\nResumen que ya le diste al usuario: ${summaryJson}\n\nEstás en medio de una conversación de seguimiento tras el resumen semanal. Responde a lo que diga el usuario con naturalidad, en 1-3 frases, como el zorro Rumbo. Puedes hacer una pregunta de vuelta si tiene sentido.`
  );
}

export function buildContextExtractionPrompt(week: Week, deepAnswers: DeepAnswer[]) {
  const dataJson = JSON.stringify({ semana: week.label, dias: week.days, respuestas_profundas: deepAnswers }, null, 2);
  return {
    system: `Analizas datos de una semana de un usuario de la app Rumbo para extraer hechos duraderos sobre su vida (no sobre su ánimo del día a día, eso ya se analiza aparte). Devuelve EXCLUSIVAMENTE un JSON válido (sin texto antes ni después, sin markdown) con esta forma exacta:
{"hechos": ["...", "..."]}

- 0 a 3 hechos concretos y duraderos (no efímeros) que se puedan inferir de las notas o respuestas profundas — cosas como relaciones importantes, situación laboral, preocupaciones recurrentes.
- Cada hecho: una frase corta, en tercera persona, tipo nota de diario (ej. "Le preocupa la relación con su hermano", "Está pasando una racha de mucho estrés en el trabajo").
- Si no hay nada nuevo o duradero que anotar, devuelve {"hechos": []}. No inventes nada que no esté respaldado por los datos.`,
    messages: [{ role: 'user' as const, content: `Datos de la semana:\n\n${dataJson}\n\nDevuélveme el JSON.` }],
  };
}
