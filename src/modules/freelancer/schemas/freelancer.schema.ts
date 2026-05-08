import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type FreelancerDocument = Freelancer & Document;

@Schema({ timestamps: true })
export class Freelancer {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true })
  user: User;

  @Prop()
  bio?: string;

  @Prop()
  hourlyRate?: number;

  @Prop()
  experience?: number;
}

export const FreelancerSchema = SchemaFactory.createForClass(Freelancer);

FreelancerSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

FreelancerSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete (ret as any)._id;
    delete (ret as any).__v;
  },
});
