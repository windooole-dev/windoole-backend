import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserRole } from '../../../common/enums/user-role.enum';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop()
  password?: string;

  @Prop()
  fullName?: string;

  @Prop({ unique: true, sparse: true })
  username?: string;

  @Prop({ unique: true, sparse: true })
  googleId?: string;

  @Prop()
  avatar?: string;

  @Prop({ unique: true, sparse: true })
  phoneNumber?: string;

  @Prop({ type: String, enum: UserRole, default: UserRole.GUEST })
  role: UserRole;

  @Prop({ default: true })
  isActive: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Virtual for id to maintain consistency with Prisma's 'id' field if needed
UserSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

UserSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete (ret as any)._id;
    delete (ret as any).__v;
    delete (ret as any).password;
  },
});

UserSchema.set('toObject', {
  virtuals: true,
  transform: (doc, ret) => {
    delete (ret as any)._id;
    delete (ret as any).__v;
    delete (ret as any).password;
  },
});
