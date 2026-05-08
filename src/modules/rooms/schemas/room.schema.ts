import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type RoomDocument = Room & Document;

@Schema()
export class RoomGuest {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  user_id: User;

  @Prop({ default: false })
  is_paid: boolean;

  @Prop({ default: false })
  is_muted: boolean;

  @Prop({ default: true })
  has_joined: boolean;

  @Prop({ default: Date.now })
  joined_at: Date;
}

const RoomGuestSchema = SchemaFactory.createForClass(RoomGuest);

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Room {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  host_id: User;

  @Prop({ type: [RoomGuestSchema], default: [] })
  guests: RoomGuest[];

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ type: [String], default: [] })
  agents: string[];

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  room_code: string;

  @Prop({ default: true })
  is_active: boolean;

  @Prop({ default: false })
  is_private: boolean;

  @Prop({ default: false })
  is_paid: boolean;

  @Prop({ type: Number, default: 0 })
  price: number;

  @Prop({ default: 'INR' })
  currency: string;

  @Prop()
  scheduled_at?: Date;

  @Prop()
  ended_at?: Date;
}

export const RoomSchema = SchemaFactory.createForClass(Room);

RoomSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

RoomSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete (ret as any)._id;
    delete (ret as any).__v;
  },
});
