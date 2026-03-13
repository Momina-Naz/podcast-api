import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoose from 'mongoose';

export type EpisodeDocument = Episode & Document;

@Schema({ timestamps: true })
export class Episode {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ default: false })
  featured: boolean;

  @Prop({ required: true })
  topic: string;

  @Prop({ required: true })
  audioUrl: string;

  @Prop({ required: false })
  audioPublicId: string;

  @Prop({ required: false })
  thumbnailUrl: string;

  @Prop({ required: false })
  thumbnailPublicId: string;

  @Prop({ required: true })
  duration: number;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  createdBy: mongoose.Types.ObjectId;

  @Prop({ required: true })
  publishedAt: Date;

  @Prop({ required: true })
  episodeNumber: number;
}

export const EpisodeSchema = SchemaFactory.createForClass(Episode);
