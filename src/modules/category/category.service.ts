import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category, CategoryDocument } from './schemas/category.schema';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(dto: CreateCategoryDto) {
    const existingCode = await this.categoryModel.findOne({ code: dto.code.toUpperCase() });
    if (existingCode) {
      throw new ConflictException('Category with this Code already exists');
    }

    const existingName = await this.categoryModel.findOne({ name: dto.name });
    if (existingName) {
      throw new ConflictException('Category with this Name already exists');
    }

    const category = await this.categoryModel.create(dto);
    return {
      message: 'Category created successfully',
      data: category,
    };
  }

  findAll() {
    return this.categoryModel.find().sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    const category = await this.categoryModel.findById(id);
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);

    if (dto.name && dto.name !== category.name) {
      const existingName = await this.categoryModel.findOne({ name: dto.name });
      if (existingName) throw new ConflictException('Category Name already taken');
    }

    if (dto.code && dto.code.toUpperCase() !== category.code) {
      const existingCode = await this.categoryModel.findOne({ code: dto.code.toUpperCase() });
      if (existingCode) throw new ConflictException('Category Code already taken');
    }

    const updatedCategory = await this.categoryModel.findByIdAndUpdate(
      id,
      { $set: dto },
      { new: true },
    );

    return {
      message: 'Category updated successfully',
      data: updatedCategory,
    };
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.categoryModel.findByIdAndDelete(id);
    return {
      message: 'Category deleted successfully',
    };
  }

  async updateStatus(id: string, isActive: boolean) {
    await this.findOne(id);
    const updatedCategory = await this.categoryModel.findByIdAndUpdate(
      id,
      { $set: { isActive } },
      { new: true },
    );
    return {
      message: 'Category status updated successfully',
      data: updatedCategory,
    };
  }
}
