'use server';

import { randomUUID } from 'crypto';
import { redirect } from 'next/navigation';
import { getDb, runStatement, persist } from './db';
import { generateSquad } from './playerGenerator';
import type { Player } from './types';

export async function crearCarrera(formData: FormData) {
  const clubName = String(formData.get('clubName') || 'Mi Club').trim() || 'Mi Club';
  const cantidad = Math.min(30, Math.max(16, Number(formData.get('cantidad')) || 23));
  const perfilKey = String(formData.get('perfilKey') || 'profesional');

  const database = await getDb();

  // Un jugador por ahora: una nueva carrera reemplaza cualquier carrera anterior
  database.run('DELETE FROM players; DELETE FROM clubs;');

  const clubId = randomUUID();
  runStatement(
    database,
    'INSERT INTO clubs (id, nombre, perfil_key, cantidad, created_at) VALUES (:id, :nombre, :perfilKey, :cantidad, :createdAt)',
    {
      ':id': clubId,
      ':nombre': clubName,
      ':perfilKey': perfilKey,
      ':cantidad': cantidad,
      ':createdAt': new Date().toISOString(),
    }
  );

  const squad = generateSquad(clubId, cantidad, perfilKey);

  const insertSql = `
    INSERT INTO players (
      id, club_id, nombre, edad, position_code, calidad_key, potencial_tier_key,
      potencial, momento_id, active_axes, active_poles, mentalidad, tendencias_base, atributos, media
    ) VALUES (
      :id, :clubId, :nombre, :edad, :positionCode, :calidadKey, :potencialTierKey,
      :potencial, :momentoId, :activeAxes, :activePoles, :mentalidad, :tendenciasBase, :atributos, :media
    )
  `;

  for (const p of squad as Player[]) {
    runStatement(database, insertSql, {
      ':id': p.id,
      ':clubId': p.clubId,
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

  persist(database);

  redirect('/plantel');
}
