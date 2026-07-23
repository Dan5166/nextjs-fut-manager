'use server';

import { randomUUID } from 'crypto';
import { redirect } from 'next/navigation';
import { getDb, runStatement, persist } from './db';
import { generateSquad, generateTeamNames, randomRivalPerfilKey } from './playerGenerator';
import { generateFixtures } from './leagueGenerator';
import type { Player } from './types';

const INSERT_PLAYER_SQL = `
  INSERT INTO players (
    id, team_id, nombre, edad, position_code, calidad_key, potencial_tier_key,
    potencial, momento_id, active_axes, active_poles, mentalidad, tendencias_base, atributos, media
  ) VALUES (
    :id, :teamId, :nombre, :edad, :positionCode, :calidadKey, :potencialTierKey,
    :potencial, :momentoId, :activeAxes, :activePoles, :mentalidad, :tendenciasBase, :atributos, :media
  )
`;

export async function crearCarrera(formData: FormData) {
  const clubName = String(formData.get('clubName') || 'Mi Club').trim() || 'Mi Club';
  const cantidad = Math.min(30, Math.max(16, Number(formData.get('cantidad')) || 23));
  const perfilKey = String(formData.get('perfilKey') || 'profesional');
  const numEquipos = Math.min(20, Math.max(8, Number(formData.get('numEquipos')) || 16));

  const database = await getDb();

  // Un jugador por ahora: una nueva carrera reemplaza cualquier carrera anterior
  database.run('DELETE FROM players; DELETE FROM clubs; DELETE FROM teams; DELETE FROM fixtures;');

  const carreraId = randomUUID();
  runStatement(
    database,
    'INSERT INTO clubs (id, nombre, perfil_key, cantidad, created_at) VALUES (:id, :nombre, :perfilKey, :cantidad, :createdAt)',
    {
      ':id': carreraId,
      ':nombre': clubName,
      ':perfilKey': perfilKey,
      ':cantidad': cantidad,
      ':createdAt': new Date().toISOString(),
    }
  );

  // --- Equipo del usuario ---
  const userTeamId = randomUUID();
  const userSquad = generateSquad(userTeamId, cantidad, perfilKey);
  const userMedia = Math.round(userSquad.reduce((s, p) => s + p.atributos.media, 0) / userSquad.length);

  runStatement(
    database,
    'INSERT INTO teams (id, carrera_id, nombre, es_usuario, perfil_key, media) VALUES (:id, :carreraId, :nombre, 1, :perfilKey, :media)',
    { ':id': userTeamId, ':carreraId': carreraId, ':nombre': clubName, ':perfilKey': perfilKey, ':media': userMedia }
  );
  userSquad.forEach(p => insertPlayer(database, p));

  // --- Equipos rivales ---
  const rivalNames = generateTeamNames(numEquipos - 1);
  const allTeamIds = [userTeamId];

  for (const nombre of rivalNames) {
    const rivalTeamId = randomUUID();
    const rivalPerfilKey = randomRivalPerfilKey(perfilKey);
    const rivalSquad = generateSquad(rivalTeamId, cantidad, rivalPerfilKey);
    const rivalMedia = Math.round(rivalSquad.reduce((s, p) => s + p.atributos.media, 0) / rivalSquad.length);

    runStatement(
      database,
      'INSERT INTO teams (id, carrera_id, nombre, es_usuario, perfil_key, media) VALUES (:id, :carreraId, :nombre, 0, :perfilKey, :media)',
      { ':id': rivalTeamId, ':carreraId': carreraId, ':nombre': nombre, ':perfilKey': rivalPerfilKey, ':media': rivalMedia }
    );
    rivalSquad.forEach(p => insertPlayer(database, p));
    allTeamIds.push(rivalTeamId);
  }

  // --- Calendario (todos contra todos, ida y vuelta) ---
  const fixtures = generateFixtures(carreraId, allTeamIds, new Date());
  const insertFixtureSql = `
    INSERT INTO fixtures (id, carrera_id, jornada, fecha, home_team_id, away_team_id, jugado, goles_local, goles_visita)
    VALUES (:id, :carreraId, :jornada, :fecha, :homeTeamId, :awayTeamId, 0, NULL, NULL)
  `;
  fixtures.forEach(f => {
    runStatement(database, insertFixtureSql, {
      ':id': f.id,
      ':carreraId': f.carreraId,
      ':jornada': f.jornada,
      ':fecha': f.fecha,
      ':homeTeamId': f.homeTeamId,
      ':awayTeamId': f.awayTeamId,
    });
  });

  persist(database);

  redirect('/plantel');
}

function insertPlayer(database: Awaited<ReturnType<typeof getDb>>, p: Player) {
  runStatement(database, INSERT_PLAYER_SQL, {
    ':id': p.id,
    ':teamId': p.teamId,
    ':nombre': p.nombre,
    ':edad': p.edad,
    ':positionCode': p.position.code,
    ':calidadKey': p.calidadTier.key,
    ':potencialTierKey': p.potencialTier.key,
    ':potencial': p.potencial,
    ':momentoId': p.momento.id,
    ':activeAxes': JSON.stringify(p.activeAxes),
    ':activePoles': JSON.stringify(p.activePoles),
    ':mentalidad': JSON.stringify(p.mentalidad),
    ':tendenciasBase': JSON.stringify(p.tendenciasBase),
    ':atributos': JSON.stringify(p.atributos),
    ':media': p.atributos.media,
  });
}
