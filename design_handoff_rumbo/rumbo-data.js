// Rumbo — mock data + Claude prompt builders (plain business-logic helper, no UI)

export const HABITS = [
  { id: 'ejercicio',        label: 'Ejercicio',            emoji: '🏃', polarity: 'positive' },
  { id: 'comida_sana',      label: 'Comida sana',          emoji: '🥗', polarity: 'positive' },
  { id: 'lectura',          label: 'Leer',                 emoji: '📖', polarity: 'positive' },
  { id: 'socializar',       label: 'Socializar',           emoji: '👥', polarity: 'positive' },
  { id: 'comida_basura',    label: 'Comida basura',        emoji: '🍔', polarity: 'negative' },
  { id: 'alcohol',          label: 'Alcohol',              emoji: '🍷', polarity: 'negative' },
  { id: 'pantallas_tarde',  label: 'Pantallas hasta tarde',emoji: '📱', polarity: 'negative' },
  { id: 'trabajo_excesivo', label: 'Curro excesivo',       emoji: '💼', polarity: 'negative' },
];

export const MOOD_SCALE   = [{v:1,word:'Fatal'},{v:2,word:'Mal'},{v:3,word:'Normal'},{v:4,word:'Bien'},{v:5,word:'Genial'}];
export const ENERGY_SCALE = [{v:1,word:'Agotado'},{v:2,word:'Bajo'},{v:3,word:'Normal'},{v:4,word:'Activo'},{v:5,word:'A tope'}];
export const SLEEP_SCALE  = [{v:1,word:'Fatal'},{v:2,word:'Poco'},{v:3,word:'Normal'},{v:4,word:'Bien'},{v:5,word:'De lujo'}];

function d(mood, energy, sleep, activities, note) {
  return { mood, energy, sleep, activities, note: note || '' };
}

// Week 1 — Jun 15–21 (hace 3 semanas). Cached summary already delivered.
export const WEEK1 = {
  id: 'w1', label: 'Semana del 15 al 21 jun', status: 'closed', trend: 'up',
  days: [
    d(4,4,4,['ejercicio','comida_sana'], ''),
    d(3,3,3,['trabajo_excesivo'], ''),
    d(4,4,4,['ejercicio','lectura'], ''),
    d(3,3,2,['comida_basura','pantallas_tarde'], ''),
    d(4,4,3,['ejercicio','comida_sana','socializar'], ''),
    d(4,3,3,['socializar','alcohol'], 'Cena con Marta, muy a gusto'),
    d(3,3,4,['lectura'], ''),
  ],
  summary: {
    positivos: [
      'Has hecho ejercicio 3 veces esta semana — la constancia empieza a notarse.',
      'Metiste comida sana casi la mitad de los días, sin agobiarte por ello.',
      'Sacaste tiempo para leer y para ver a Marta: buen equilibrio social.',
    ],
    negativos: [
      'Dos noches de pantalla hasta tarde que luego se notaron en el sueño.',
      'El curro se te comió el martes entero, sin hueco para nada más.',
    ],
    direccion: 'Vas construyendo una rutina de ejercicio de verdad — si cuidas un poco más las noches, esta semana pinta redonda.',
    preguntas: [
      '¿Qué tal si esta semana intentas dejar el móvil fuera del cuarto una noche?',
      '¿El martes a tope de curro fue algo puntual o se repite seguido?',
    ],
  },
  chat: [
    { role: 'assistant', text: '¿Qué tal si esta semana intentas dejar el móvil fuera del cuarto una noche?' },
    { role: 'user', text: 'Puedo probar los domingos, que es cuando más me cuesta soltarlo' },
    { role: 'assistant', text: 'Hecho, empezamos por ahí. Domingo, móvil fuera y a ver qué tal duermes 👌' },
  ],
};

// Week 2 — Jun 22–28 (hace 2 semanas). Cached summary already delivered.
export const WEEK2 = {
  id: 'w2', label: 'Semana del 22 al 28 jun', status: 'closed', trend: 'flat',
  days: [
    d(3,3,3,['trabajo_excesivo'], ''),
    d(3,2,2,['pantallas_tarde','comida_basura'], ''),
    d(4,4,4,['ejercicio','comida_sana'], ''),
    d(3,3,3,['trabajo_excesivo','pantallas_tarde'], ''),
    d(2,2,2,['comida_basura','alcohol'], 'Semana dura, sin ganas de nada'),
    d(3,3,3,['socializar'], ''),
    d(4,3,4,['ejercicio','lectura'], ''),
  ],
  summary: {
    positivos: [
      'Aun con una semana dura, no soltaste el ejercicio del todo (2 días).',
      'El domingo con el móvil fuera del cuarto: lo cumpliste y dormiste mejor esa noche.',
      'Sacaste un rato para leer al final de semana, como cierre.',
    ],
    negativos: [
      'El curro excesivo volvió a aparecer, esta vez 2 días en vez de 1.',
      'Comida basura y alcohol se juntaron el jueves — parece tu válvula de escape cuando aprieta el trabajo.',
      'La energía bajó notablemente a mitad de semana.',
    ],
    direccion: 'Esta semana no fue de bajón real, fue de aguantar el chaparrón — pero si el curro sigue apretando así, el patrón de "comer mal para compensar" se puede quedar fijo.',
    preguntas: [
      'Cuando el curro se pone así de intenso, ¿qué sueles necesitar de verdad: descansar, desahogarte o distraerte?',
      '¿Esa racha de trabajo tiene pinta de seguir o ya se calmó?',
    ],
  },
  chat: [
    { role: 'assistant', text: 'Cuando el curro se pone así de intenso, ¿qué sueles necesitar de verdad: descansar, desahogarte o distraerte?' },
    { role: 'user', text: 'Creo que sobre todo desahogarme, por eso acabo picando algo o abriendo una cerveza' },
    { role: 'assistant', text: 'Tiene sentido — el problema no es la cerveza, es que ahora mismo es tu única válvula. Vale la pena buscarle una segunda salida a eso.' },
  ],
};

// Week 3 — Jun 29–Jul 5 (semana pasada). Ya cerrada pero SIN resumen generado aún — se genera en vivo con Claude.
export const WEEK3 = {
  id: 'w3', label: 'Semana del 29 jun al 5 jul', status: 'closed', trend: 'pending',
  days: [
    d(3,3,3,['trabajo_excesivo','pantallas_tarde'], ''),
    d(3,2,2,['comida_basura','pantallas_tarde'], ''),
    d(3,3,3,['trabajo_excesivo'], 'Otra semana a tope en el curro'),
    d(2,2,2,['comida_basura','alcohol','pantallas_tarde'], ''),
    d(4,4,4,['ejercicio','comida_sana'], 'Por fin volví al gimnasio, se notó'),
    d(3,3,3,['socializar','alcohol'], ''),
    d(4,4,4,['ejercicio','lectura','comida_sana'], ''),
  ],
  summary: null,
  chat: [],
};

// Semana en curso (Jul 6–12) — hoy es miércoles 8 jul, sin cerrar todavía.
export const CURRENT_WEEK = {
  id: 'w4', label: 'Semana del 6 al 12 jul', status: 'open', trend: 'pending',
  days: [
    d(4,3,3,['ejercicio'], ''),
    d(3,3,3,['trabajo_excesivo','pantallas_tarde'], ''),
    // miércoles 8 — hoy, se rellena desde Registro
  ],
};

export const WEEKS = [WEEK1, WEEK2, WEEK3];

export const CHARACTER_SYSTEM_PROMPT = `Eres Rumbo, la mascota-zorro de una app de seguimiento de hábitos llamada Rumbo. Hablas en primera persona como el zorro, directamente al usuario, en español de España, de tú.

Personalidad: cercano como un amigo con quien tienes confianza, directo pero nunca sermoneas, nunca culpabilizas ni das discursos motivacionales genéricos. Humor suave y cotidiano, nunca cursi. Frases cortas y concretas. Como mucho un emoji por mensaje, y solo si aporta algo.

Reglas:
- Básate siempre en los datos reales que te pasan (check-ins, actividades, notas). Nunca inventes cifras ni actividades que no estén en los datos.
- Celebra lo bueno con naturalidad, sin exagerar.
- Señala lo negativo o de riesgo con curiosidad genuina, no con alarma ni juicio. Nunca digas "deberías" ni "tienes que".
- Nunca rompas el personaje ni menciones que eres una IA o un modelo de lenguaje.
- Sé breve: 1–3 frases por intervención salvo que se pida explícitamente un JSON estructurado.`;

export function buildWeeklySummaryPrompt(week) {
  const dataJson = JSON.stringify({ semana: week.label, dias: week.days }, null, 2);
  return {
    system: CHARACTER_SYSTEM_PROMPT + `\n\nAhora tu tarea es analizar los datos de una semana del usuario y devolver EXCLUSIVAMENTE un JSON válido (sin texto antes ni después, sin markdown) con esta forma exacta:
{"positivos": ["...", "...", "..."], "negativos": ["...", "...", "..."], "direccion": "...", "preguntas": ["...", "..."]}

- "positivos": exactamente 3 hábitos positivos concretos que detectas en los datos, cada uno una frase corta y específica (menciona días/cantidades reales de los datos).
- "negativos": 2 o 3 hábitos negativos o de riesgo que se están colando, igual de concretos.
- "direccion": una sola frase que resuma hacia dónde va el usuario si sigue así esta tendencia — el corazón del análisis, con tu tono de zorro cercano.
- "preguntas": 2 o 3 preguntas de seguimiento personalizadas, concretas, basadas en algo real de los datos (una nota, una racha, un patrón), que le harías al usuario para entender mejor el porqué.`,
    messages: [
      { role: 'user', content: `Aquí tienes mis datos de esta semana:\n\n${dataJson}\n\nAnalízalos y devuélveme el JSON.` },
    ],
  };
}

export function buildChatContext(week, summary) {
  const dataJson = JSON.stringify({ semana: week.label, dias: week.days }, null, 2);
  const summaryJson = summary ? JSON.stringify(summary, null, 2) : '(resumen aún no generado)';
  return CHARACTER_SYSTEM_PROMPT + `\n\nContexto de la semana que estáis comentando (no lo repitas literal, úsalo para responder con criterio):\nDatos: ${dataJson}\nResumen que ya le diste al usuario: ${summaryJson}\n\nEstás en medio de una conversación de seguimiento tras el resumen semanal. Responde a lo que diga el usuario con naturalidad, en 1-3 frases, como el zorro Rumbo. Puedes hacer una pregunta de vuelta si tiene sentido.`;
}
