import { IsString, IsBoolean, IsNumber, IsDate, IsNotEmpty, IsOptional, Min, IsUrl, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEpisodesDto {
    @ApiProperty({
        description: 'Episode title',
        example: 'Introduction to Podcasting'
    })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty({
        description: 'Episode description',
        example: 'Learn the basics of podcasting in this comprehensive guide'
    })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({
        description: 'Whether the episode is featured',
        example: false
    })
    @IsBoolean()
    @IsNotEmpty()
    featured: boolean;

    @ApiProperty({
        description: 'Episode topic/category',
        example: 'Technology'
    })
    @IsString()
    @IsNotEmpty()
    topic: string;

    @ApiProperty({
        description: 'Audio file URL (required if audioFile is not provided)',
        example: 'https://example.com/audio.mp3',
        format: 'url',
        required: false
    })
    @ValidateIf((o) => !o.audioFile)
    @IsString()
    @IsNotEmpty()
    @IsUrl()
    audioUrl?: string;

    @ApiProperty({
        description: 'Thumbnail image URL',
        example: 'https://example.com/thumbnail.jpg',
        format: 'url',
        required: false
    })
    @IsString()
    @IsOptional()
    @IsUrl()
    thumbnailUrl?: string;

    @ApiProperty({
        description: 'Episode duration in seconds',
        example: 3600,
        minimum: 1
    })
    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    duration: number;

    @ApiProperty({
        description: 'Publication date',
        example: '2026-03-11T10:00:00.000Z',
        format: 'date-time',
        required: false
    })
    @IsDate()
    @IsOptional()
    publishedAt?: Date;

    @ApiProperty({
        description: 'Episode number',
        example: 1,
        minimum: 1
    })
    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    episodeNumber: number;
}