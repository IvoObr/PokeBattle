import { readFile } from 'node:fs/promises';
import path from 'node:path';

import type { AnyBulkWriteOperation } from 'mongoose';

import { PokemonModel, type Pokemon, type PokemonEvolution } from '../models/pokemon.model';
import { connectDatabase, disconnectDatabase } from '../utils/database';
import { logger } from '../utils/logger';

const datasetPath = path.join('/data', 'pokedex.json');

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const isStringArray = (value: unknown): value is string[] => {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
};

const isNumberArray = (value: unknown): value is number[] => {
  return Array.isArray(value) && value.every((item) => typeof item === 'number');
};

const isEvolutionArray = (value: unknown): value is PokemonEvolution[] => {
  return (
    Array.isArray(value) &&
    value.every((item) => {
      return isRecord(item) && typeof item.num === 'string' && typeof item.name === 'string';
    })
  );
};

const readDataset = async (): Promise<unknown[]> => {
  const file = await readFile(datasetPath, 'utf8');
  const parsed: unknown = JSON.parse(file);

  if (Array.isArray(parsed)) {
    return parsed;
  }

  if (isRecord(parsed) && Array.isArray(parsed.pokemon)) {
    return parsed.pokemon;
  }

  throw new Error('pokedex.json must contain an array or a top-level pokemon array');
};

const validatePokemon = (record: unknown): Pokemon | null => {
  if (!isRecord(record)) {
    return null;
  }

  if (
    typeof record.id !== 'number' ||
    typeof record.num !== 'string' ||
    typeof record.name !== 'string' ||
    typeof record.img !== 'string' ||
    !isStringArray(record.type) ||
    typeof record.height !== 'string' ||
    typeof record.weight !== 'string' ||
    typeof record.candy !== 'string' ||
    typeof record.egg !== 'string' ||
    typeof record.spawn_chance !== 'number' ||
    typeof record.avg_spawns !== 'number' ||
    typeof record.spawn_time !== 'string' ||
    !isStringArray(record.weaknesses)
  ) {
    return null;
  }

  if (record.candy_count !== undefined && typeof record.candy_count !== 'number') {
    return null;
  }

  if (record.multipliers !== null && record.multipliers !== undefined && !isNumberArray(record.multipliers)) {
    return null;
  }

  if (record.prev_evolution !== undefined && !isEvolutionArray(record.prev_evolution)) {
    return null;
  }

  if (record.next_evolution !== undefined && !isEvolutionArray(record.next_evolution)) {
    return null;
  }

  return {
    id: record.id,
    num: record.num,
    name: record.name,
    img: record.img,
    type: record.type,
    height: record.height,
    weight: record.weight,
    candy: record.candy,
    candy_count: record.candy_count,
    egg: record.egg,
    spawn_chance: record.spawn_chance,
    avg_spawns: record.avg_spawns,
    spawn_time: record.spawn_time,
    multipliers: record.multipliers ?? null,
    weaknesses: record.weaknesses,
    prev_evolution: record.prev_evolution,
    next_evolution: record.next_evolution
  };
};

const importPokemon = async (): Promise<void> => {
  const records = await readDataset();
  const seenPokemonIds = new Set<number>();
  const operations: AnyBulkWriteOperation<Pokemon>[] = [];
  let skipped = 0;

  for (const record of records) {
    const pokemon = validatePokemon(record);

    if (!pokemon || seenPokemonIds.has(pokemon.id)) {
      skipped += 1;
      continue;
    }

    seenPokemonIds.add(pokemon.id);
    operations.push({
      updateOne: {
        filter: {
          id: pokemon.id
        },
        update: {
          $setOnInsert: pokemon
        },
        upsert: true
      }
    });
  }

  if (operations.length === 0) {
    logger.info('Imported 0 Pokemon');
    logger.info(`Skipped ${skipped} Pokemon`);
    return;
  }

  await connectDatabase();

  try {
    const result = await PokemonModel.bulkWrite(operations, {
      ordered: false
    });

    logger.info(`Imported ${result.upsertedCount} Pokemon`);
    logger.info(`Skipped ${skipped} Pokemon`);
  } finally {
    await disconnectDatabase();
  }
};

importPokemon().catch(async (error: unknown) => {
  logger.error('Failed to import Pokemon dataset', error);
  await disconnectDatabase();
  process.exit(1);
});
