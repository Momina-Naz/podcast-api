import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  Put,
  Delete,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiParam, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { EpisodesService } from './episodes.service';
import { CreateEpisodesDto } from './dto/create-episodes.dto';
import { UpdateEpisodesDto } from './dto/update-episodes.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { EpisodeFilesInterceptor } from './interceptors/episode-files.interceptor';

@ApiTags('episodes')
@Controller('episodes')
export class EpisodesController {
    constructor(private episodesService: EpisodesService) {}

    @Get()
    @ApiOperation({ 
        summary: 'Get all episodes',
        description: 'Retrieves all podcast episodes with optional sorting by creation date'
    })
    @ApiQuery({ 
        name: 'sort', 
        required: false, 
        enum: ['asc', 'desc'],
        description: 'Sort order by creation date',
        example: 'desc'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Episodes retrieved successfully',
        schema: {
            example: [
                {
                    _id: '507f1f77bcf86cd799439011',
                    title: 'Introduction to Podcasting',
                    description: 'Learn the basics of podcasting',
                    featured: true,
                    topic: 'Technology',
                    audioUrl: 'https://cloudinary.com/audio.mp3',
                    thumbnailUrl: 'https://cloudinary.com/thumb.jpg',
                    duration: 3600,
                    episodeNumber: 1,
                    publishedAt: '2026-03-11T10:00:00.000Z',
                    createdBy: '507f1f77bcf86cd799439012',
                    createdAt: '2026-03-11T10:00:00.000Z',
                    updatedAt: '2026-03-11T10:00:00.000Z'
                }
            ]
        }
    })
    findAll(@Query('sort') sort: 'asc' | 'desc' = 'desc') {
        return this.episodesService.findAll(sort);
    }

    @Get('featured')
    @ApiOperation({ 
        summary: 'Get featured episodes',
        description: 'Retrieves all episodes marked as featured'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Featured episodes retrieved successfully',
        schema: {
            example: [
                {
                    _id: '507f1f77bcf86cd799439011',
                    title: 'Featured Episode',
                    description: 'This is a featured episode',
                    featured: true,
                    topic: 'Technology',
                    audioUrl: 'https://cloudinary.com/audio.mp3',
                    duration: 3600,
                    episodeNumber: 1,
                    publishedAt: '2026-03-11T10:00:00.000Z'
                }
            ]
        }
    })
    findFeatured() {
        return this.episodesService.findFeatured();
    }

    @Get(':id')
    @ApiOperation({ 
        summary: 'Get episode by ID',
        description: 'Retrieves a single episode by its ID'
    })
    @ApiParam({ 
        name: 'id', 
        description: 'Episode MongoDB ObjectId',
        example: '507f1f77bcf86cd799439011'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Episode retrieved successfully',
        schema: {
            example: {
                _id: '507f1f77bcf86cd799439011',
                title: 'Introduction to Podcasting',
                description: 'Learn the basics of podcasting',
                featured: true,
                topic: 'Technology',
                audioUrl: 'https://cloudinary.com/audio.mp3',
                thumbnailUrl: 'https://cloudinary.com/thumb.jpg',
                duration: 3600,
                episodeNumber: 1,
                publishedAt: '2026-03-11T10:00:00.000Z',
                createdBy: {
                    _id: '507f1f77bcf86cd799439012',
                    name: 'John Doe',
                    email: 'john@example.com'
                },
                createdAt: '2026-03-11T10:00:00.000Z',
                updatedAt: '2026-03-11T10:00:00.000Z'
            }
        }
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Episode not found',
        schema: {
            example: {
                statusCode: 404,
                message: 'Episode not found',
                error: 'Not Found'
            }
        }
    })
    findOne(@Param('id') id: string) {
        return this.episodesService.findOne(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(EpisodeFilesInterceptor)
    @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
    @ApiBearerAuth('JWT-auth')
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ 
        summary: 'Create a new episode',
        description: 'Creates a new podcast episode. Requires authentication. You can either upload an audioFile or provide an audioUrl. Maximum file size: 100MB for audio, 5MB for images.'
    })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', example: 'My First Episode' },
                description: { type: 'string', example: 'This is a great episode about podcasting' },
                featured: { type: 'boolean', example: false },
                topic: { type: 'string', example: 'Technology' },
                audioFile: {
                    type: 'string',
                    format: 'binary',
                    description: 'Audio file (mp3, wav, m4a, ogg, mp4). Required if audioUrl is not provided.'
                },
                audioUrl: {
                    type: 'string',
                    format: 'url',
                    example: 'https://example.com/audio.mp3',
                    description: 'Audio URL. Required if audioFile is not provided.'
                },
                thumbnailFile: {
                    type: 'string',
                    format: 'binary',
                    description: 'Thumbnail image file (jpg, jpeg, png, webp). Optional.'
                },
                thumbnailUrl: {
                    type: 'string',
                    format: 'url',
                    example: 'https://example.com/thumb.jpg',
                    description: 'Thumbnail image URL. Optional.'
                },
                duration: { type: 'number', example: 3600, description: 'Duration in seconds' },
                episodeNumber: { type: 'number', example: 1 },
                publishedAt: {
                    type: 'string',
                    format: 'date-time',
                    example: '2026-03-11T10:00:00.000Z',
                    description: 'Publication date. Optional, defaults to current date.'
                }
            },
            required: ['title', 'description', 'featured', 'topic', 'duration', 'episodeNumber']
        }
    })
    @ApiResponse({ 
        status: 201, 
        description: 'Episode created successfully',
        schema: {
            example: {
                _id: '507f1f77bcf86cd799439011',
                title: 'My First Episode',
                description: 'This is a great episode',
                featured: false,
                topic: 'Technology',
                audioUrl: 'https://res.cloudinary.com/.../audio.mp3',
                audioPublicId: 'episodes/audio/xyz123',
                thumbnailUrl: 'https://res.cloudinary.com/.../thumb.jpg',
                thumbnailPublicId: 'episodes/thumbnails/xyz456',
                duration: 3600,
                episodeNumber: 1,
                publishedAt: '2026-03-11T10:00:00.000Z',
                createdBy: '507f1f77bcf86cd799439012',
                createdAt: '2026-03-11T10:00:00.000Z',
                updatedAt: '2026-03-11T10:00:00.000Z'
            }
        }
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Bad request - Validation failed or missing audio file/URL',
        schema: {
            example: {
                statusCode: 400,
                message: 'Either audioFile or audioUrl must be provided',
                error: 'Bad Request'
            }
        }
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Unauthorized - Invalid or missing token'
    })
    create(
      @Body() input: CreateEpisodesDto,
      @Request() req,
      @UploadedFiles() files?: { audioFile?: Express.Multer.File[]; thumbnailFile?: Express.Multer.File[] },
    ) {
      const audioFile = files?.audioFile?.[0];
      const thumbnailFile = files?.thumbnailFile?.[0];

      return this.episodesService.create(req.user._id as string, input, audioFile, thumbnailFile);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @UsePipes(new ValidationPipe())
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ 
        summary: 'Update an episode',
        description: 'Updates an existing episode. All fields are optional. Only the episode creator can update their episodes.'
    })
    @ApiParam({ 
        name: 'id', 
        description: 'Episode MongoDB ObjectId',
        example: '507f1f77bcf86cd799439011'
    })
    @ApiBody({ type: UpdateEpisodesDto })
    @ApiResponse({ 
        status: 200, 
        description: 'Episode updated successfully',
        schema: {
            example: {
                _id: '507f1f77bcf86cd799439011',
                title: 'Updated Episode Title',
                description: 'Updated description',
                featured: true,
                topic: 'Technology',
                audioUrl: 'https://cloudinary.com/audio.mp3',
                duration: 3600,
                episodeNumber: 1,
                updatedAt: '2026-03-11T11:00:00.000Z'
            }
        }
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Unauthorized - Invalid or missing token'
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Episode not found',
        schema: {
            example: {
                statusCode: 404,
                message: 'Episode not found',
                error: 'Not Found'
            }
        }
    })
    update(@Param('id') id: string, @Body() input: UpdateEpisodesDto, @Request() req) {
        return this.episodesService.update(id, input);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ 
        summary: 'Delete an episode',
        description: 'Permanently deletes an episode. Only the episode creator can delete their episodes.'
    })
    @ApiParam({ 
        name: 'id', 
        description: 'Episode MongoDB ObjectId',
        example: '507f1f77bcf86cd799439011'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Episode deleted successfully',
        schema: {
            example: {
                _id: '507f1f77bcf86cd799439011',
                title: 'Deleted Episode',
                message: 'Episode deleted successfully'
            }
        }
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Unauthorized - Invalid or missing token'
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Episode not found'
    })
    delete(@Param('id') id: string) {
        return this.episodesService.delete(id);
    }
}
