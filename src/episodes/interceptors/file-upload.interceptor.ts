import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Injectable, mixin, NestInterceptor, Type } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import * as multer from 'multer';

interface LocalFilesInterceptorOptions {
  fieldName: string;
  path?: string;
  fileFilter?: MulterOptions['fileFilter'];
  limits?: MulterOptions['limits'];
}

function LocalFilesInterceptor(options: LocalFilesInterceptorOptions): Type<NestInterceptor> {
  @Injectable()
  class Interceptor implements NestInterceptor {
    fileInterceptor: NestInterceptor;

    constructor(configService: ConfigService) {
      const multerOptions: MulterOptions = {
        storage: multer.memoryStorage(),
        fileFilter: options.fileFilter,
        limits: options.limits || {
          fileSize: 100 * 1024 * 1024, // 100MB default
        },
      };

      this.fileInterceptor = new (FilesInterceptor(options.fieldName, 10, multerOptions))();
    }

    intercept(...args: Parameters<NestInterceptor['intercept']>) {
      return this.fileInterceptor.intercept(...args);
    }
  }
  return mixin(Interceptor);
}

export const AudioFileInterceptor = LocalFilesInterceptor({
  fieldName: 'audioFile',
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.match(/\/(mp3|wav|m4a|ogg|mp4)$/)) {
      return cb(new Error('Only audio files are allowed!'), false);
    }
    cb(null, true);
  },
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
});

export const ImageFileInterceptor = LocalFilesInterceptor({
  fieldName: 'thumbnailFile',
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

export const EpisodeFilesInterceptor = LocalFilesInterceptor({
  fieldName: 'files',
  fileFilter: (req, file, cb) => {
    // Allow both audio and image files
    if (
      file.mimetype.match(/\/(mp3|wav|m4a|ogg|mp4)$/) ||
      file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only audio and image files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
});
