import type { Model } from 'mongoose';

import { PokemonModel, type Pokemon } from '../models/pokemon.model';

export interface PokemonRepositoryContract {
  findById(id: number): Promise<Pokemon | null>;
  findByName(name: string): Promise<Pokemon | null>;
  findManyByNames(names: string[]): Promise<Pokemon[]>;
  findManyByIds(ids: number[]): Promise<Pokemon[]>;
}

export class PokemonRepository implements PokemonRepositoryContract {
  constructor(private readonly pokemonModel: Model<Pokemon> = PokemonModel) {}

  async findById(id: number): Promise<Pokemon | null> {
    return this.pokemonModel.findOne({ id }).lean<Pokemon>().exec();
  }

  async findByName(name: string): Promise<Pokemon | null> {
    return this.pokemonModel.findOne({ name }).lean<Pokemon>().exec();
  }

  async findManyByNames(names: string[]): Promise<Pokemon[]> {
    return this.pokemonModel
      .find({
        name: {
          $in: names
        }
      })
      .lean<Pokemon[]>()
      .exec();
  }

  async findManyByIds(ids: number[]): Promise<Pokemon[]> {
    return this.pokemonModel
      .find({
        id: {
          $in: ids
        }
      })
      .lean<Pokemon[]>()
      .exec();
  }
}

export const pokemonRepository = new PokemonRepository();
