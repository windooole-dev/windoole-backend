import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CategoryService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateCategoryDto) {
    const existingCode = await this.prisma.category.findUnique({
      where: { code: dto.code },
    });
    if (existingCode) {
      throw new ConflictException('Category with this Code already exists');
    }

    const existingName = await this.prisma.category.findUnique({
      where: { name: dto.name },
    });
    if (existingName) {
      throw new ConflictException('Category with this Name already exists');
    }

    const category = await this.prisma.category.create({
      data: dto,
    });
    return {
      message: 'Category created successfully',
      data: category,
    };
  }

  findAll() {
    return this.prisma.category.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: number, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);

    if (dto.name && dto.name !== category.name) {
      const existingName = await this.prisma.category.findUnique({
        where: { name: dto.name },
      });
      if (existingName) throw new ConflictException('Category Name already taken');
    }

    
    if (dto.code && dto.code !== category.code) {
      const existingCode = await this.prisma.category.findUnique({
        where: { code: dto.code },
      });
      if (existingCode) throw new ConflictException('Category Code already taken');
    }

    const updatedCategory = await this.prisma.category.update({
      where: { id },
      data: dto,
    });
    return {
      message: 'Category updated successfully',
      data: updatedCategory,
    };
  }

  async remove(id: number) {
    await this.findOne(id); 
    await this.prisma.category.delete({
      where: { id },
    });
    return {
      message: 'Category deleted successfully',
    };
  }

  async updateStatus(id: number, isActive: boolean) {
    await this.findOne(id); 
    const updatedCategory = await this.prisma.category.update({
      where: { id },
      data: { isActive },
    });
    return {
      message: 'Category status updated successfully',
      data: updatedCategory,
    };
  }
}
