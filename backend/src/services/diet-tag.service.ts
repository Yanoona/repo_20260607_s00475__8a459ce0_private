import { v4 as uuidv4 } from 'uuid';
import { DietTagRepository } from '../repositories/diet-tag.repository.js';
import { DietTag } from '../models/index.js';
import { CreateDietTagInput } from '../schemas/index.js';

const dietTagRepo = new DietTagRepository();

export class DietTagService {
  async getAll(limit = 50, offset = 0): Promise<DietTag[]> {
    return dietTagRepo.findAll(limit, offset);
  }

  async getById(id: number): Promise<DietTag | null> {
    return dietTagRepo.findById(id);
  }

  async getByCategory(category: string): Promise<DietTag[]> {
    return dietTagRepo.findByCategory(category);
  }

  async create(input: CreateDietTagInput): Promise<DietTag> {
    const tagNo = input.tag_no || `DT-${Date.now()}-${uuidv4().substring(0, 8)}`;
    return dietTagRepo.create({
      tag_no: tagNo,
      name: input.name,
      description: input.description,
      responsible_person: input.responsible_person,
      category: input.category,
      severity_level: input.severity_level
    });
  }

  async update(id: number, input: Partial<DietTag>): Promise<DietTag | null> {
    return dietTagRepo.update(id, input);
  }

  async count(): Promise<number> {
    return dietTagRepo.count();
  }

  async countByCategory(): Promise<{ category: string; count: string }[]> {
    return dietTagRepo.countByCategory();
  }
}
