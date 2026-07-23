# Liga de equipos rivales + calendario — cómo aplicar

Copia estos archivos encima de los tuyos en `manager-futbol` (mismas rutas relativas).

## Archivos nuevos
- `lib/leagueGenerator.ts` — arma el calendario round-robin (todos contra todos, ida y vuelta)
- `app/liga/page.tsx` — tabla de los equipos de la liga (ordenados por media, tu club destacado)
- `app/calendario/page.tsx` — partidos agrupados por jornada, tus partidos resaltados

## Archivos modificados
- `lib/types.ts` — se agregaron `Team` y `Fixture`; `Player.clubId` pasó a llamarse `Player.teamId` (ahora un jugador pertenece a un **equipo**, no directamente al club/carrera — porque ahora hay muchos equipos por carrera)
- `lib/playerGenerator.ts` — `generatePlayer`/`generateSquad` reciben `teamId` en vez de `clubId`; se agregó `generateTeamNames()` (nombres de clubes rivales) y `randomRivalPerfilKey()` (perfil de cada rival, sesgado alrededor del tuyo para que la liga no quede desbalanceada)
- `lib/db.ts` — tablas nuevas `teams` y `fixtures`; la columna `players.club_id` pasó a `players.team_id`; se agregaron `getEquipos()`, `getEquipo()`, `getEquipoUsuario()`, `getCalendario()`. **Incluye una migración automática**: si abre una base con el esquema viejo (como la que subiste, con `club_id` y sin `teams`/`fixtures`), la descarta sola — no rompe nada, solo hay que crear una carrera nueva de nuevo
- `lib/actions.ts` — `crearCarrera` ahora, además del plantel del usuario: genera los equipos rivales (con su propio plantel completo cada uno) y arma+guarda el calendario completo
- `app/carrera/nueva/page.tsx` — nuevo slider "Equipos en la liga" (8 a 20, default 16)
- `app/page.tsx` — el home ahora muestra tu posición en la liga (por media) y tu próximo partido, con accesos directos a `/liga` y `/calendario`

## Qué probé antes de mandarte esto

Corrí el flujo completo (`crearCarrera` con generación de equipos + calendario) contra una copia exacta de tu `data/manager.db` real que subiste — confirmé que:
- La migración descarta el esquema viejo sin errores
- Con 16 equipos: se generan 15 rivales con nombres únicos, cada uno con su plantel de 23 jugadores completo
- El calendario da exactamente 240 partidos (16 × 15, ida y vuelta) en 30 jornadas, sin que ningún equipo juegue dos veces en la misma jornada ni contra sí mismo
- `getCarreraActual()`, `getEquipos()` y `getCalendario()` devuelven todo correctamente

## Para probarlo tú

```bash
npm run dev
```

Entra a `/carrera/nueva`, ajusta "Equipos en la liga" si quieres, genera el plantel — te va a redirigir a `/plantel` como siempre. Desde el home (`/`) vas a ver tu posición en la liga y el próximo partido; `/liga` y `/calendario` muestran todo lo generado.

## Pendiente (no incluido todavía)

Los partidos del calendario se generan pero no se simulan — `fixtures.jugado`, `goles_local` y `goles_visita` quedan en 0/NULL, listos para cuando armemos el simulador de partidos.
