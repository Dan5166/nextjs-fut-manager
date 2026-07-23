# Sistema de juego semanal — cómo aplicar

Copia estos archivos encima de los tuyos (mismas rutas).

## Archivos nuevos
- `lib/growth.ts` — el sistema de XP: fórmulas de partido/entrenamiento, umbral de subida/bajada de nivel
- `lib/matchSim.ts` — el simulador de partido (coinflip, como pediste — sin fuerza de equipos ni nada más por ahora)
- `lib/weekActions.ts` — Server Actions `entrenarSemana()` y `jugarJornada()`
- `app/semana/page.tsx` + `components/SemanaPanel.tsx` — la pantalla nueva

## Archivos modificados
- `lib/types.ts` — `Momento` ahora trae `factor`/`isDecline` (necesarios para el XP); `Player` tiene `xp` (contador por sub-atributo); `Club` tiene `ultimaJornadaEntrenada`
- `lib/playerGenerator.ts` — los 8 Momentos ahora tienen su multiplicador de XP; se exportó `recomputeMedia()` para reusarla cuando un atributo sube/baja de nivel
- `lib/db.ts` — nuevas columnas `players.xp` y `clubs.ultima_jornada_entrenada`, más los helpers del ciclo semanal (`getProximaJornada`, `getFixturesDeJornada`, `getResultadosEquipo`, `guardarResultadoFixture`, `guardarProgresoJugador`, `marcarEntrenamientoSemana`, `actualizarMediaEquipo`). **Migración automática incluida** — detecta bases sin estas columnas y las descarta solas.
- `components/Nav.tsx` y `app/page.tsx` — link nuevo a "Semana", con acceso directo desde el home

## Cómo funciona

1. En `/semana` ves tu próximo partido (rival, local/visita).
2. **Entrenar** — una vez por semana (el botón se bloquea si ya lo usaste), aplica XP de entrenamiento a los 29 sub-atributos de cada uno de tus jugadores.
3. **Avanzar semana y jugar** — simula **todos** los partidos de esa jornada (no solo el tuyo, para que la liga completa avance parejo). Es un coinflip: 40% gana local, 40% gana visita, 20% empate, con un marcador simple armado a partir de eso — nada de fuerza de equipos todavía. Solo tu partido genera crecimiento (los rivales no tienen motor de progresión propio por ahora, para no gastar cómputo simulando ~350 jugadores IA sin que se vea en ningún lado).
4. Ganar/perder/empatar se traduce en una "nota" de rendimiento 1-10 aproximada (ganar 6-9, empate 4.5-6.5, perder 2-5) que alimenta la misma fórmula de XP de partido que diseñamos — ligada a Potencial, Momento, Tendencias y Concentración/Resiliencia.
5. Cuando un atributo junta suficiente XP, sube de nivel (o baja, si el jugador está en una etapa de declive) — se ve reflejado al toque en `/plantel` y en la ficha de cada jugador.
6. Los resultados quedan guardados en `fixtures` (`jugado`, `goles_local`, `goles_visita`) — `/semana` muestra tus últimos 5.

## Simplificaciones a propósito (para no bloquear esto en cosas que no pediste)

- **El cuerpo técnico todavía no existe como pantalla** — la fórmula de XP de entrenamiento ya tiene el lugar reservado (`staffMod`) pero está fijo en 1 (neutro) hasta que armemos esa parte.
- **El "factor segunda mano" de las Tendencias es siempre el neutro (0.30)** — no hay todavía sliders de estado de partido (forma, confianza en el DT, etc.) en el proyecto real, así que el XP de partido usa las Tendencias base del jugador en vez de recalcularlas por partido. Cuando se porte esa parte del prototipo, `computeMatchXp` en `growth.ts` es el lugar para conectarla.
- **Los rivales no progresan** — solo tu plantel gana XP. Sus medias quedan fijas tal como se generaron.
- **El resultado no depende de la Media ni de nada del equipo** — es exactamente lo que pediste, "sin nada, solo un coinflip". Cuando quieras que la Media/Tendencias influyan en el resultado, `lib/matchSim.ts` es el único archivo que hay que tocar.

## Lo que probé antes de mandarte esto

Corrí el ciclo completo en un driver de Node contra `sql.js` real: creé una carrera de 8 equipos, entrené, jugué 11 jornadas seguidas (entrenar + jugar cada una), y confirmé que:
- No se puede entrenar dos veces la misma semana
- El XP se acumula y persiste correctamente entre eventos
- Los atributos efectivamente suben de nivel (163 subidas de nivel repartidas en el plantel tras 11 jornadas)
- La Media se recalcula bien tras cada cambio
- Los resultados quedan guardados y se recuperan correctamente con `getResultadosEquipo`
- `getProximaJornada` avanza bien jornada a jornada hasta agotar el calendario
