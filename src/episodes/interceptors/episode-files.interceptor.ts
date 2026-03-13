import { Injectable, mixin, NestInterceptor, Type } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

export const EpisodeFilesInterceptor = FileFieldsInterceptor(
  [
    { name: 'audioFile', maxCount: 1 },
    { name: 'thumbnailFile', maxCount: 1 },
  ],
  {
    limits: {
      fileSize: 100 * 1024 * 1024, // 100MB max
    },
    fileFilter: (req, file, cb) => {
      // Allow audio files for audioFile field
      if (file.fieldname === 'audioFile') {
        // Common audio MIME types: audio/mpeg, audio/mp3, audio/wav, audio/wave, audio/mp4, audio/x-m4a, audio/ogg, audio/vorbis, video/mp4 (for audio)
        const allowedAudioTypes = [
          'audio/mpeg',
          'audio/mp3',
          'audio/x-mpeg',
          'audio/wav',
          'audio/wave',
          'audio/x-wav',
          'audio/mp4',
          'audio/x-m4a',
          'audio/m4a',
          'audio/ogg',
          'audio/vorbis',
          'video/mp4', // MP4 can contain audio
        ];
        if (allowedAudioTypes.includes(file.mimetype) || file.mimetype.startsWith('audio/')) {
          return cb(null, true);
        }
        return cb(new Error('Only audio files (mp3, wav, m4a, ogg, mp4) are allowed for audioFile!'), false);
      }
      // Allow image files for thumbnailFile field
      if (file.fieldname === 'thumbnailFile') {
        const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (allowedImageTypes.includes(file.mimetype)) {
          return cb(null, true);
        }
        return cb(new Error('Only image files (jpg, jpeg, png, webp) are allowed for thumbnailFile!'), false);
      }
      cb(null, true);
    },
  },
);
