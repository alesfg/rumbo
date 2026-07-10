# Handoff: Rumbo — App de seguimiento de hábitos

## Overview
Rumbo es una app móvil de seguimiento de hábitos centrada en una mascota-zorro que actúa como coach personal. El usuario hace un check-in diario en ~30 segundos; cada semana la app genera (vía Claude) un resumen conversacional con hábitos positivos/negativos detectados, una "frase de dirección" y preguntas de seguimiento, todo presentado como una conversación con el personaje, no como un informe.

## About the Design Files
Los archivos de este paquete (`Rumbo.dc.html`, `rumbo-data.js`) son **referencias de diseño construidas en HTML/JS**, un prototipo funcional que demuestra look & behavior — no son código de producción para copiar tal cual. La tarea es **recrear este diseño en el stack real del proyecto** (React Native / Flutter / SwiftUI / Kotlin nativo, lo que corresponda) usando los patrones y librerías ya establecidos en esa base de código. Si no existe stack aún, elegir el framework más adecuado para una app móvil multiplataforma con IA integrada.

`Rumbo.dc.html` es un único archivo autocontenido (HTML + estilos inline + una clase de lógica JS con estado tipo React) pensado para previsualizarse en navegador dentro de un frame de iPhone (402×874). `rumbo-data.js` contiene los datos mock de 3 semanas y los constructores de prompts para Claude — su contenido (no su formato de módulo JS) es lo reutilizable.

## Fidelity
**Alta fidelidad (hifi)**: colores, tipografía, espaciados e interacciones están definidos y son intencionales. Recrear la UI con precisión visual, adaptando a los componentes nativos/librería UI del proyecto destino.

## Screens / Views

### 1. Inicio (Home)
**Propósito**: pantalla de aterrizaje diaria; la mascota saluda y resume el estado del usuario.
**Layout**: columna con padding 20px horizontal. Header con saludo + fecha a la izquierda, badge de racha total (🔥 + nº días) a la derecha. Debajo, tarjeta de mascota (fondo degradado `linear-gradient(180deg,#FFEFDC,#FFE3C4)`, border-radius 28px, padding 22px/20px). Debajo, fila de 2 tarjetas de rachas (ejercicio / pantallas tarde), gap 10px. Al final, tarjeta "Tu rumbo ahora mismo" con la última frase de dirección y link al resumen completo.
**Componentes**:
- Mascota: SVG ilustrado de zorro (orejas triangulares, cara ovalada, ojos negros con brillo, hocico). 4 estados de ánimo controlados por 2 variables: la curva de la boca (`mascotMouthPath`, un `Q` de SVG cuyo punto de control Y varía 104→158 de "preocupado" a "genial") y cejas/mofletes condicionales (`mascotWorried` dibuja cejas inclinadas + gota de sudor; `mascotShowBlush` dibuja 2 elipses de rubor). Estado derivado del ánimo medio de los últimos 7 días registrados (umbral: ≥4.2 genial, ≥3.3 bien, ≥2.5 regular, si no preocupado).
- Badge de estado bajo la mascota: pill blanca, texto "Rumbo · {estado}", Baloo 2 700, 12px, color `#C85A2A`.
- Burbuja de mensaje: caja blanca redondeada (18px), texto 15px, mensaje varía según si el check-in de hoy está hecho y la racha de ejercicio.
- Botón CTA "Check-in de hoy →": solo visible si no se ha registrado hoy. Fondo `#E8703A`, texto blanco, Baloo 2 700 16px, radio 16px, padding 14px.
- Tarjetas de racha: fondo `#E3EEE1` (ejercicio, verde) y `#F6E3DF` (pantallas, rojizo), radio 18px, emoji grande + número Baloo 2 700 20px + etiqueta 12px.

### 2. Registro diario
**Propósito**: check-in rápido (~30s): ánimo, energía, sueño + chips de actividades + nota libre.
**Layout**: mismos 20px de padding. Tres bloques de "medidor de barras" (mood/energía/sueño), luego chips de hábitos en flex-wrap, luego textarea de nota, luego botón guardar. Tras guardar, la vista cambia a un resumen de "ya tengo lo de hoy" con opción de editar.
**Componentes**:
- **Medidor de barras** (reemplaza filas de emoji genéricas): cada escala (Ánimo/Energía/Sueño) tiene un icono de línea propio (círculo con carita simplificada / rayo / luna, trazo `#E8703A`) + etiqueta de texto a la derecha con la palabra seleccionada ("Fatal", "Mal", "Normal", "Bien", "Genial" para ánimo; "Agotado"…"A tope" para energía; "Fatal"…"De lujo" para sueño). Debajo, 5 barras verticales de altura creciente (14/21/28/34/40px), gap 6px, cada una un botón sin icono: rellena en `#E8703A` si su nivel ≤ valor seleccionado, si no `#EEDFC8` a opacidad 0.6; la barra exactamente seleccionada lleva un outline `2px solid #C85A2A`. Toda la fila mide 40px de alto.
- **Chips de hábitos**: pills (radio 100px), positivos con paleta verde (`#E3EEE1`/`#6B8F71` seleccionado), negativos con paleta terracota (`#F6E3DF`/`#C97064` seleccionado). 8 hábitos: ejercicio 🏃, comida sana 🥗, leer 📖, socializar 👥, comida basura 🍔, alcohol 🍷, pantallas hasta tarde 📱, curro excesivo 💼.
- **Nota libre**: textarea 64px min-height, radio 14px, borde `#EEDFC8`, placeholder "Algo que quieras contarle a Rumbo…".
- **Botón Guardar**: deshabilitado hasta que mood+energy+sleep estén elegidos (gris `#EEDFC8`/texto `#B7A688`); activo en `#E8703A`.
- **Vista "ya registrado"**: tarjeta `#FFF3E2`, pills de resumen con las 3 palabras + chips de actividades elegidas + botón "Editar" (blanco, borde `#F3D9BC`).

### 3. Resumen semanal (con IA)
**Propósito**: pantalla estrella. Presenta el análisis de Claude como conversación con la mascota, no como informe, y permite chatear con ella.
**Layout**: tabs horizontales por semana arriba (scroll horizontal). Debajo, si la semana ya tiene resumen generado: dos "burbujas" del zorro (positivos, negativos), una tarjeta oscura de "Tu dirección", el hilo de chat, y un input de texto al fondo. Si no tiene resumen aún: burbuja invitando a generarlo + botón "Generar resumen ✨".
**Componentes**:
- Tabs de semana: pill `#3A2A1F`/blanco si activa, `#FFF3E2`/`#C08A4E` si no.
- Burbuja "Lo bueno 🌱": avatar circular 30px con 🦊 sobre `#FFEFDC` + burbuja blanca (radio 18px, esquina superior-izq 4px) listando 3 positivos.
- Burbuja "Lo que se cuela 👀": mismo patrón, título en `#B4695D`, listando 2-3 negativos.
- Tarjeta "Tu dirección": fondo `#3A2A1F`, texto blanco, label dorado `#E8B75A` en mayúsculas, frase en Baloo 2 600 16px — la frase clave del análisis.
- Hilo de chat: burbujas del zorro alineadas a la izquierda (blancas, con avatar), burbujas del usuario a la derecha (fondo `#E8703A`, texto blanco, sin avatar). Indicador de "escribiendo" (···) mientras se espera respuesta de Claude.
- Input + botón enviar (círculo 46px, flecha ➤), deshabilitado si vacío o mientras Claude responde.
- Botón "Generar resumen ✨": fondo `#3A2A1F`, cambia a "Pensando…" mientras carga.

### 4. Mi rumbo
**Propósito**: vista de progreso a medio plazo — trayectoria visual, tendencia mensual, rachas activas.
**Layout**: tarjeta "Trayectoria semanal" (fondo `#FFF3E2`) con un SVG de camino curvo y nodos de color por semana (clicables → llevan al resumen de esa semana). Debajo, tarjeta "Tendencia mensual" con gráfica de líneas (ánimo sólido naranja, energía discontinua azul `#7FA8B8`). Al final, lista de "Rachas activas" (top 5 hábitos con racha > 0, ordenados desc).
**Componentes**:
- Nodos de trayectoria: círculo relleno según tendencia de esa semana — verde `#6B8F71` (up), dorado `#E8B75A` (flat), terracota `#C97064` (down), gris `#C9BBA8` (pending/sin resumen). El nodo de la semana en curso es más grande (r=9 vs 7).
- Gráfica: `<polyline>` simple normalizada 1–5 sobre viewBox 320×120.
- Filas de racha: fila blanca con emoji + nombre + "🔥 N" en verde o terracota según polaridad del hábito.

## Interactions & Behavior
- **Navegación**: tab bar inferior de 4 iconos (Inicio / Registro / Resumen / Mi rumbo), estado activo en `#E8703A`, inactivo `#B7A688`.
- **Check-in diario**: seleccionar barra en cada escala actualiza estado inmediatamente (sin confirmación intermedia); chips de hábito son toggle libre (multi-select); Guardar solo se habilita con las 3 escalas rellenas; tras guardar, la vista pasa a modo "resumen de hoy" con botón Editar para volver al formulario con los valores precargados.
- **Generación de resumen (estrella)**: botón "Generar resumen ✨" llama a `window.claude.complete({system, messages})` con un system prompt que define la personalidad del zorro y pide *exclusivamente* un JSON `{positivos[3], negativos[2-3], direccion, preguntas[2-3]}` (ver Claude API abajo). Mientras carga, botón muestra "Pensando…" y se deshabilita. Si falla el parseo/la llamada, se muestra un mensaje de error breve con opción de reintentar.
- **Chat de seguimiento**: tras generar el resumen, se siembra el hilo con la primera pregunta de seguimiento. Cada respuesta del usuario se añade al hilo y se reenvía a Claude junto con el contexto de la semana (datos + resumen ya generado) como historial de conversación; mientras se espera respuesta se muestra un indicador "···". Enter en el input también envía.
- **Trayectoria**: los nodos de semanas ya cerradas son clicables y navegan a la pestaña Resumen con esa semana seleccionada; la semana en curso no es clicable (aún no tiene resumen).
- **Estados de la mascota**: puramente derivados de datos (media de ánimo de últimos 7 check-ins), no hay estado propio separado.

## State Management
Estado necesario (visto en la clase de lógica del prototipo):
- `weeks`: array de semanas cerradas (id, label, days[], summary|null, chat[], trend).
- `currentWeek`: semana en curso, con sus days[] parciales.
- `draft`: valores en edición del check-in de hoy (mood, energy, sleep, activities[], note).
- `editing`: boolean, si el formulario de registro está en modo edición tras ya haber guardado.
- `activeTab`: pestaña activa ('inicio' | 'registro' | 'resumen' | 'rumbo').
- `selectedSummaryWeekId`: semana seleccionada en la pantalla Resumen.
- `summaryLoading` / `summaryError`: estado de la llamada de generación de resumen.
- `chatInput`: texto en composición del chat.
- `chatLoadingWeekId`: qué semana está esperando respuesta del chat (para mostrar "···" solo en la pestaña correcta).

Transiciones clave: guardar check-in → cierra formulario, abre resumen del día; generar resumen → llamada a Claude → parsea JSON → guarda summary + siembra chat + calcula trend comparando con la semana anterior; enviar mensaje de chat → añade mensaje usuario → llamada a Claude con historial → añade respuesta.

## Design Tokens

**Colores**
- Fondo general: `#EFE6D6` (exterior), `#FFF8EE` (app)
- Superficie cálida: `#FFFDF8`, `#FFF3E2`, `#FFEFDC`
- Acento principal (naranja zorro): `#E8703A` (hover/dark: `#C85A2A`)
- Texto principal: `#3A2A1F`
- Texto secundario: `#9C876F`, `#C08A4E`
- Positivo (verde): fondo `#E3EEE1`, texto `#4E6E54`/`#6B8F71`, seleccionado `#6B8F71`
- Negativo (terracota): fondo `#F6E3DF`, texto `#A15B4F`/`#B4695D`, seleccionado `#C97064`
- Dorado (tendencia flat / detalles): `#E8B75A`
- Azul secundario (energía en gráfica): `#7FA8B8`
- Oscuro (tarjeta "dirección"): `#3A2A1F`
- Deshabilitado: fondo `#EEDFC8`, texto `#B7A688`
- Bordes suaves: `#EEDFC8`, `#F0E4D0`, `#F3D9BC`

**Tipografía**
- Display / títulos / labels destacados: **Baloo 2** (weights 500/600/700/800) — redondeada, cálida, encaja con el personaje.
- Cuerpo de texto / UI: **Figtree** (weights 400–800).
- Escalas usadas: 26px (saludo), 24px (títulos de sección), 16-16.5px (botones/dirección), 15px (labels), 14.5px (cuerpo/burbujas), 13-13.5px (secundario), 12-12.5px (etiquetas pequeñas/pills), 10.5px (tab bar).

**Radios**
- Tarjetas grandes: 22–28px. Tarjetas medianas: 16–20px. Pills/chips/botones: 100px (full) o 14–16px. Inputs: 14px.

**Sombras**
- Burbujas de chat y tarjetas flotantes: `0 2px 8px rgba(58,42,31,0.06)` a `0 2px 10px rgba(58,42,31,0.06)`.
- Filas de lista: `0 1px 4px rgba(58,42,31,0.05)`.

## Assets
- **Mascota**: ilustrada íntegramente en SVG inline (sin imagen externa) — zorro geométrico simple (orejas, cara, ojos, hocico) con expresión controlada por parámetros (ver sección Inicio). Recrear como asset ilustrado propio (Lottie/vector) en el stack final; no reutilizar el SVG del prototipo tal cual salvo como referencia de forma/expresión.
- **Iconos**: todos los iconos (tab bar, escalas de check-in, mascota) son SVG de trazo simple dibujados a mano en el prototipo — no son de una librería de iconos. Recrear con el sistema de iconos del proyecto destino manteniendo la forma/actitud (trazos redondeados, simples, sin relleno salvo donde se indica).
- **Fuentes**: Baloo 2 y Figtree, cargadas de Google Fonts en el prototipo.

## Claude API — system prompt y formato de datos
El prototipo usa dos llamadas a Claude, ambas definidas en `rumbo-data.js`:

1. **Resumen semanal** (`buildWeeklySummaryPrompt`): envía los check-ins de la semana (mood/energy/sleep/activities/note por día) como JSON en el mensaje de usuario, con un system prompt que exige devolver *solo* un JSON `{"positivos":[3], "negativos":[2-3], "direccion":"...", "preguntas":[2-3]}`.
2. **Chat de seguimiento** (`buildChatContext`): construye un system prompt con la personalidad del zorro + los datos de la semana + el resumen ya entregado como contexto, y continúa la conversación turno a turno con el historial de chat como `messages`.

El **system prompt de personalidad completo** (reutilizable tal cual, o como base) vive en `CHARACTER_SYSTEM_PROMPT` dentro de `rumbo-data.js`: define que Rumbo habla en primera persona como el zorro, en español de España, de tú, con humor suave, sin sermonear, sin inventar datos, basándose siempre en las cifras reales del usuario.

En producción, estas llamadas deben hacerse desde un backend propio (con la API key de Anthropic protegida), no desde el cliente — el prototipo usa un helper de llamada directa solo válido en este entorno de diseño.

## Files
- `Rumbo.dc.html` — prototipo completo (markup + estilos inline + lógica de estado), pensado para verse en un frame de iPhone 402×874.
- `rumbo-data.js` — datos mock de 3 semanas (con notas y resúmenes ya "generados" para semanas 1-2, semana 3 pendiente de generar en vivo), lista de hábitos, escalas de check-in, y los dos constructores de prompt de Claude + el system prompt de personalidad completo.
