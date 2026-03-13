import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: false })
  bio: string;

  @Prop({ required: false })
  avatar: string;

  @Prop({ required: false })
  location: string;
  
}

export const UserSchema = SchemaFactory.createForClass(User);