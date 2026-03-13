import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateEpisodesDto } from './dto/create-episodes.dto';
import { UpdateEpisodesDto } from './dto/update-episodes.dto';
import { Episode, EpisodeDocument } from './schemas/episode.schema';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class EpisodesService {
  constructor(
    @InjectModel(Episode.name) private episodeModel: Model<EpisodeDocument>,
    private cloudinaryService: CloudinaryService,
  ) {}

  async findAll(sort: 'asc' | 'desc' = 'desc'): Promise<EpisodeDocument[]> {
    const sortOrder = sort === 'asc' ? 1 : -1;
    return this.episodeModel.find().sort({ createdAt: sortOrder }).exec();
  }

  async findFeatured(): Promise<EpisodeDocument[]> {
    return this.episodeModel.find({ featured: true }).exec();
  }

  async findOne(id: string): Promise<EpisodeDocument | null> {
    return this.episodeModel.findById(id).exec();
  }

  async create(
    userId: string,
    createEpisodesDto: CreateEpisodesDto,
    audioFile?: Express.Multer.File,
    thumbnailFile?: Express.Multer.File,
  ): Promise<EpisodeDocument> {
    const episodeData: any = {
      ...createEpisodesDto,
      createdBy: userId,
      publishedAt: createEpisodesDto.publishedAt || new Date(),
    };

    // Upload audio file to Cloudinary if provided
    if (audioFile) {
      const audioUpload = await this.cloudinaryService.uploadAudio(audioFile);
      episodeData.audioUrl = audioUpload.url;
      episodeData.audioPublicId = audioUpload.publicId;
    } else if (!createEpisodesDto.audioUrl) {
      throw new BadRequestException('Either audioFile or audioUrl must be provided');
    }

    // Upload thumbnail file to Cloudinary if provided
    if (thumbnailFile) {
      const imageUpload = await this.cloudinaryService.uploadImage(thumbnailFile);
      episodeData.thumbnailUrl = imageUpload.url;
      episodeData.thumbnailPublicId = imageUpload.publicId;
    }

    const newEpisode = new this.episodeModel(episodeData);
    return newEpisode.save();
  }

  async update(id: string, updateEpisodesDto: UpdateEpisodesDto): Promise<EpisodeDocument> {
    const episode = await this.episodeModel
      .findByIdAndUpdate(id, updateEpisodesDto, { new: true })
      .exec();

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    return episode;
  }

  async delete(id: string): Promise<EpisodeDocument> {
    const episode = await this.episodeModel.findByIdAndDelete(id).exec();

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    return episode;
  }
}
