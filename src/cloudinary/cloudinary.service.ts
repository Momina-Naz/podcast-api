import { Injectable, BadRequestException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { Express } from 'express';

@Injectable()
export class CloudinaryService {
  /**
   * Upload audio file to Cloudinary
   */
  async uploadAudio(file: Express.Multer.File): Promise<{ url: string; publicId: string }> {
    if (!file) {
      throw new BadRequestException('Audio file is required');
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto', // Auto-detect audio/video
          folder: 'episodes/audio',
          format: 'mp3', // Convert to mp3 if needed
        },
        (error, result) => {
          if (error) {
            reject(new BadRequestException(`Failed to upload audio: ${error.message}`));
          } else if (!result) {
            reject(new BadRequestException('Failed to upload audio: No result returned'));
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        },
      );

      uploadStream.end(file.buffer);
    });
  }

  /**
   * Upload image/thumbnail to Cloudinary
   */
  async uploadImage(file: Express.Multer.File): Promise<{ url: string; publicId: string }> {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: 'episodes/thumbnails',
          transformation: [
            { width: 800, height: 800, crop: 'limit' }, // Resize if needed
            { quality: 'auto' }, // Optimize quality
          ],
        },
        (error, result) => {
          if (error) {
            reject(new BadRequestException(`Failed to upload image: ${error.message}`));
          } else if (!result) {
            reject(new BadRequestException('Failed to upload image: No result returned'));
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        },
      );

      uploadStream.end(file.buffer);
    });
  }

  /**
   * Delete file from Cloudinary
   */
  async deleteFile(publicId: string, resourceType: 'image' | 'video' | 'raw' = 'raw'): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });
    } catch (error: any) {
      throw new BadRequestException(`Failed to delete file: ${error.message}`);
    }
  }
}
