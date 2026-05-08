import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async findAll() {
    return this.userModel.find().exec();
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async update(id: string, dto: UpdateProfileDto) {
    const user = await this.findOne(id);

    // Check email uniqueness if being updated
    if (dto.email && dto.email !== user.email) {
      const existingEmail = await this.userModel.findOne({ email: dto.email });
      if (existingEmail) {
        throw new ConflictException('Email already in use');
      }
    }

    // Check phone number uniqueness if being updated
    if (dto.phoneNumber && dto.phoneNumber !== user.phoneNumber) {
      const existingPhone = await this.userModel.findOne({ phoneNumber: dto.phoneNumber });
      if (existingPhone) {
        throw new ConflictException('Phone number already in use');
      }
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      id,
      { $set: dto },
      { new: true },
    ).exec();

    return {
      message: 'Profile updated successfully',
      data: updatedUser,
    };
  }

  async remove(id: string) {
    const user = await this.findOne(id);
    await this.userModel.findByIdAndDelete(id).exec();
    return {
      message: 'User removed successfully',
    };
  }
}
