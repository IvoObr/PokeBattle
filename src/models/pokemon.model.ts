import { Schema, model, type HydratedDocument } from 'mongoose';

export interface PokemonEvolution {
  num: string;
  name: string;
}

export interface Pokemon {
  id: number;
  num: string;
  name: string;
  img: string;
  type: string[];
  height: string;
  weight: string;
  candy: string;
  candy_count?: number;
  egg: string;
  spawn_chance: number;
  avg_spawns: number;
  spawn_time: string;
  multipliers: number[] | null;
  weaknesses: string[];
  prev_evolution?: PokemonEvolution[];
  next_evolution?: PokemonEvolution[];
}

export type PokemonDocument = HydratedDocument<Pokemon>;

const pokemonEvolutionSchema = new Schema<PokemonEvolution>(
  {
    num: {
      type: String,
      required: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    }
  },
  {
    _id: false
  }
);

const pokemonSchema = new Schema<Pokemon>(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
      index: true
    },
    num: {
      type: String,
      required: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    img: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: [String],
      required: true,
      default: []
    },
    height: {
      type: String,
      required: true,
      trim: true
    },
    weight: {
      type: String,
      required: true,
      trim: true
    },
    candy: {
      type: String,
      required: true,
      trim: true
    },
    candy_count: {
      type: Number,
      required: false
    },
    egg: {
      type: String,
      required: true,
      trim: true
    },
    spawn_chance: {
      type: Number,
      required: true
    },
    avg_spawns: {
      type: Number,
      required: true
    },
    spawn_time: {
      type: String,
      required: true,
      trim: true
    },
    multipliers: {
      type: [Number],
      required: false,
      default: null
    },
    weaknesses: {
      type: [String],
      required: true,
      default: []
    },
    prev_evolution: {
      type: [pokemonEvolutionSchema],
      required: false
    },
    next_evolution: {
      type: [pokemonEvolutionSchema],
      required: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export const PokemonModel = model<Pokemon>('Pokemon', pokemonSchema);
