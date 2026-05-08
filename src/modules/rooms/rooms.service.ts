import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Room, RoomDocument } from './schemas/room.schema';
import { CreateRoomDto } from './dto/create-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectModel(Room.name) private roomModel: Model<RoomDocument>,
  ) {}

  async create(userId: string, dto: CreateRoomDto) {
    const room_code = await this.generateUniqueRoomCode();

    const newRoom = await this.roomModel.create({
      title: dto.title,
      description: dto.description,
      agents: dto.agents,
      scheduled_at: dto.scheduledAt,
      is_private: dto.isPrivate ?? false,
      is_paid: dto.isPaid ?? false,
      price: dto.price ?? 0,
      host_id: userId,
      room_code,
      is_active: true,
      guests: [],
    } as any);

    return {
      message: 'Room created successfully',
      data: newRoom,
    };
  }

  private async generateUniqueRoomCode(): Promise<string> {
    let room_code = '';
    let isUnique = false;

    while (!isUnique) {
      room_code = this.generateRandomCode(6);
      const existingRoom = await this.roomModel.findOne({ room_code } as any);
      if (!existingRoom) {
        isUnique = true;
      }
    }

    return room_code;
  }

  private generateRandomCode(length: number): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }

  async findAllByHost(userId: string) {
    return this.roomModel.find({ host_id: userId } as any)
      .populate('host_id')
      .populate('guests.user_id')
      .sort('-created_at')
      .exec();
  }

  async findOne(id: string) {
    const room = await this.roomModel.findById(id)
      .populate('host_id')
      .populate('guests.user_id')
      .exec();
    
    if (!room) {
      throw new NotFoundException('Room not found');
    }
    return room;
  }

  async joinRoom(roomId: string, userId: string) {
    const room = await this.roomModel.findById(roomId);
    if (!room) {
      throw new NotFoundException('Room not found');
    }

    // Check if user is already a guest
    const guestIndex = room.guests.findIndex(g => g.user_id.toString() === userId);

    if (guestIndex > -1) {
      // If already a guest, just ensure has_joined is true (rejoining)
      room.guests[guestIndex].has_joined = true;
    } else {
      // Add new guest
      room.guests.push({
        user_id: userId as any,
        is_paid: false, // Default to false, can be updated after payment
        is_muted: false,
        has_joined: true,
        joined_at: new Date(),
      });
    }

    await room.save();
    
    return {
      message: 'Joined room successfully',
      data: await this.findOne(roomId),
    };
  }

  async updateGuestStatus(roomId: string, userId: string, update: { is_muted?: boolean, is_paid?: boolean }) {
    const room = await this.roomModel.findById(roomId);
    if (!room) throw new NotFoundException('Room not found');

    const guestIndex = room.guests.findIndex(g => g.user_id.toString() === userId);
    if (guestIndex === -1) throw new NotFoundException('Guest not found in this room');

    if (update) {
      if (update.is_muted !== undefined) room.guests[guestIndex].is_muted = update.is_muted;
      if (update.is_paid !== undefined) room.guests[guestIndex].is_paid = update.is_paid;
    }

    await room.save();
    return {
      message: 'Guest status updated successfully',
      data: room,
    };
  }

  async leaveRoom(roomId: string, userId: string) {
    const room = await this.roomModel.findById(roomId);
    if (!room) throw new NotFoundException('Room not found');

    const guestIndex = room.guests.findIndex(g => g.user_id.toString() === userId);
    if (guestIndex > -1) {
      room.guests[guestIndex].has_joined = false;
      await room.save();
    }

    return {
      message: 'Left room successfully',
    };
  }
}
