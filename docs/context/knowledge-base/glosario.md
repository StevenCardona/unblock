# Glosario

[← Directorio](README.md)

**Un concepto, un nombre.** La primera columna es como se dice en la interfaz en español; la segunda, en inglés; la tercera, el nombre en código (tablas, tipos, rutas). Nunca usar sinónimos para lo mismo.

| Español (UI) | Inglés (UI) | Código | Qué es |
| --- | --- | --- | --- |
| Habilidad | Skill | `skill` (`L`, `S`, `R`, `W`) | Listening, Speaking, Reading, Writing |
| Nivel | Level | `cefrLevel` (`A1`…`C1`) | Nivel MCER |
| Subnivel | Sublevel | `sublevel` (1–15) | A1.1 … C1.3; etiqueta calculada |
| Rango | Rank | `rank` | Promedio informativo de las 4 habilidades |
| Dominio | Mastery | `mastery` | Promedio ponderado de los últimos 15 puntajes en el subnivel |
| Prueba de nivel | Placement test | `placement` (`assessment` tipo `placement`) | Evaluación inicial adaptativa |
| Examen de nivel | Level exam | `levelExam` (`assessment` tipo `level_exam`) | Evaluación para pasar de nivel MCER en una habilidad |
| Temporada | Season | `season` | Conjunto de mundos de un nivel del mapa |
| Nivel del mapa | Map level | `mapLevel` | Nivel más alto alcanzado por al menos 2 habilidades |
| Mundo | World | `world` | Contexto de trabajo con su guía y sus pasos |
| Guía | Guide | `worldGuide` | Personaje 2D de un mundo (solo texto) |
| Paso | Step | `stage` | Lección de 5–10 min con 3–6 ejercicios |
| Reto final | Final challenge | `finalChallenge` | Simulación al terminar los pasos de un mundo |
| Ejercicio | Exercise | `exercise` | Instancia generada de una plantilla |
| Plantilla de ejercicio | Exercise template | `exerciseTemplate` | Tipo + rúbrica + prompt + tiempos |
| Intento | Attempt | `attempt` | Respuesta del usuario a un ejercicio |
| Puntaje | Score | `score` (0–100) | Resultado de un intento, por habilidad |
| Estrellas | Stars | `stars` (0–3) | Calificación de un paso |
| Objetivo "puedo…" | Can-do goal | `canDoStatement` | Lo que la persona puede hacer en un subnivel |
| Plan de hoy | Today's plan | `dailyPlan` | Lo que el motor propone para el día |
| Meta diaria | Daily goal | `dailyGoalXp` | XP para cumplir el día |
| Banco de errores / Mis errores | Mistake bank / My mistakes | `errorBank`, `errorCategory` | Errores clasificados del usuario |
| Repaso | Review | `review`, `srsItem` | Práctica de repaso espaciado |
| Tarjeta de repaso | Review card | `srsItem` | Frase, error o guardado en el repaso |
| Estudio | Study | `study` | Sección de teoría y repaso |
| Concepto | Concept | `concept` | Ficha de teoría |
| Apuntes | Notes | `stageNote` | Resumen generado al terminar un paso |
| Glosario | Glossary | `glossaryTerm` | Vocabulario con significado, ejemplo y audio |
| Guardado | Saved | `savedItem` | Lo marcado con ⭐ |
| Tip | Tip | `tip` | Consejo de habilidades blandas para el trabajo |
| Escenario | Scenario | `roleScenario` | Situación de un mundo adaptada a un rol |
| XP | XP | `xp` | Puntos de experiencia |
| Gemas | Gems | `gems` | Moneda del juego (sin valor real) |
| Créditos | Credits | `credits` | Moneda de pago (futuro) |
| Racha | Streak | `streak` | Días seguidos practicando |
| Protector de racha | Streak freeze | `streakFreeze` | Salva un día sin práctica |
| Reparar racha | Streak repair | `streakRepair` | Recuperar una racha perdida (≤ 48 h) |
| Modo vacaciones | Vacation mode | `vacationMode` | Pausa de la racha |
| Misión | Quest | `quest` | Objetivo diario con recompensa |
| Logro | Achievement | `achievement` | Insignia |
| Tienda | Store | `store`, `storeItem` | Donde se gastan gemas |
| Personaje | Avatar | `avatar` | Representación del usuario |
| Modo exploración | Explore mode | `exploreMode` | Estado antes de la prueba de nivel |
| Perfil de comunicación | Communication profile | `communicationProfile` | Cómo le habla la app al usuario |
| Memoria | Memory | `userMemory` | Lo que la app recuerda del usuario |
| Beneficio | Feature | `feature`, `entitlement` | Capacidad controlada por plan |
| Plan | Plan | `plan` | Conjunto de beneficios (futuro: de pago) |
| Capacidad de IA | AI capability | `aiCapability` | Tarea de IA con contrato fijo (ej. `answer.evaluate`) |
| Alerta de integridad | Integrity flag | `integrityEvent` | Posible trampa registrada |
