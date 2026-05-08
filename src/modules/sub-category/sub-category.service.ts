import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { SubCategory, SubCategoryDocument } from './schemas/sub-category.schema';

@Injectable()
export class SubCategoryService {
  constructor(
    @InjectModel(SubCategory.name) private subCategoryModel: Model<SubCategoryDocument>,
  ) {}

  async create(dto: CreateSubCategoryDto) {
    // Note: We assume Category exists if categoryId is provided and valid.
    // In a real scenario, we might want to inject CategoryModel and verify.
    
    const existingCode = await this.subCategoryModel.findOne({ code: dto.code.toUpperCase() });
    if (existingCode) {
      throw new ConflictException('SubCategory with this Code already exists');
    }

    const existingName = await this.subCategoryModel.findOne({ name: dto.name });
    if (existingName) {
      throw new ConflictException('SubCategory with this Name already exists');
    }

    // Map categoryId to category for Mongoose
    const subCategoryData = {
      ...dto,
      category: dto.categoryId,
    };
    delete (subCategoryData as any).categoryId;

    const subCategory = await this.subCategoryModel.create(subCategoryData as any);
    return {
      message: 'SubCategory created successfully',
      data: subCategory,
    };
  }

  findAll() {
    return this.subCategoryModel.find().populate('category').sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    const subCategory = await this.subCategoryModel.findById(id).populate('category');
    if (!subCategory) throw new NotFoundException('SubCategory not found');
    return subCategory;
  }

  async update(id: string, dto: UpdateSubCategoryDto) {
    const subCategory = await this.findOne(id);

    if (dto.name && dto.name !== subCategory.name) {
      const existingName = await this.subCategoryModel.findOne({ name: dto.name });
      if (existingName) throw new ConflictException('SubCategory Name already taken');
    }

    if (dto.code && dto.code.toUpperCase() !== subCategory.code) {
      const existingCode = await this.subCategoryModel.findOne({ code: dto.code.toUpperCase() });
      if (existingCode) throw new ConflictException('SubCategory Code already taken');
    }

    const updateData: any = { ...dto };
    if (dto.categoryId) {
        updateData.category = dto.categoryId;
        delete updateData.categoryId;
    }

    const updatedSubCategory = await this.subCategoryModel.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true },
    ).populate('category');

    return {
      message: 'SubCategory updated successfully',
      data: updatedSubCategory,
    };
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.subCategoryModel.findByIdAndDelete(id);
    return {
      message: 'SubCategory deleted successfully',
    };
  }

  async updateStatus(id: string, isActive: boolean) {
    await this.findOne(id);
    const updatedSubCategory = await this.subCategoryModel.findByIdAndUpdate(
      id,
      { $set: { isActive } },
      { new: true },
    ).populate('category');
    return {
      message: 'SubCategory status updated successfully',
      data: updatedSubCategory,
    };
  }
}
