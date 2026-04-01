import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SubCategoryService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateSubCategoryDto) {
    // 1. Check if Category exists
    const categoryExists = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!categoryExists) {
      throw new NotFoundException('Parent Category not found');
    }

    // 2. Check if Code exists
    const existingCode = await this.prisma.subCategory.findUnique({
      where: { code: dto.code },
    });
    if (existingCode) {
      throw new ConflictException('SubCategory with this Code already exists');
    }

    // 3. Check if Name exists
    const existingName = await this.prisma.subCategory.findUnique({
      where: { name: dto.name },
    });
    if (existingName) {
      throw new ConflictException('SubCategory with this Name already exists');
    }

    // 4. Create
    const subCategory = await this.prisma.subCategory.create({
      data: dto,
    });
    return {
      message: 'SubCategory created successfully',
      data: subCategory,
    };
  }

  findAll() {
    return this.prisma.subCategory.findMany({
      include: {
        category: true, // Join with parent category
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const subCategory = await this.prisma.subCategory.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });
    if (!subCategory) throw new NotFoundException('SubCategory not found');
    return subCategory;
  }

  async update(id: number, dto: UpdateSubCategoryDto) {
    const subCategory = await this.findOne(id);

    // If updating name, check uniqueness
    if (dto.name && dto.name !== subCategory.name) {
      const existingName = await this.prisma.subCategory.findUnique({
        where: { name: dto.name },
      });
      if (existingName) throw new ConflictException('SubCategory Name already taken');
    }

    // If updating code, check uniqueness
    if (dto.code && dto.code !== subCategory.code) {
      const existingCode = await this.prisma.subCategory.findUnique({
        where: { code: dto.code },
      });
      if (existingCode) throw new ConflictException('SubCategory Code already taken');
    }

    // If updating categoryId, check if it exists
    if (dto.categoryId && dto.categoryId !== subCategory.categoryId) {
        const categoryExists = await this.prisma.category.findUnique({
            where: { id: dto.categoryId },
        });
        if (!categoryExists) {
            throw new NotFoundException('Parent Category not found');
        }
    }

    const updatedSubCategory = await this.prisma.subCategory.update({
      where: { id },
      data: dto,
    });
    return {
      message: 'SubCategory updated successfully',
      data: updatedSubCategory,
    };
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.subCategory.delete({
      where: { id },
    });
    return {
      message: 'SubCategory deleted successfully',
    };
  }

  async updateStatus(id: number, isActive: boolean) {
    await this.findOne(id);
    const updatedSubCategory = await this.prisma.subCategory.update({
      where: { id },
      data: { isActive },
    });
    return {
      message: 'SubCategory status updated successfully',
      data: updatedSubCategory,
    };
  }
}
