import { IsString, IsBoolean, IsNumber, IsDate, IsOptional, Min, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateEpisodesDto {
    @ApiProperty({
        description: 'Episode title',
        example: 'Updated Episode Title',
        required: false
    })
    @IsString()
    @IsOptional()
    title?: string;

    @ApiProperty({
        description: 'Episode description',
        example: 'Updated description',
        required: false
    })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({
        description: 'Whether the episode is featured',
        example: true,
        required: false
    })
    @IsBoolean()
    @IsOptional()
    featured?: boolean;

    @ApiProperty({
        description: 'Episode topic/category',
        example: 'Technology',
        required: false
    })
    @IsString()
    @IsOptional()
    topic?: string;

    @ApiProperty({
        description: 'Audio file URL',
        example: 'https://example.com/audio.mp3',
        format: 'url',
        required: false
    })
    @IsString()
    @IsOptional()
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
        minimum: 1,
        required: false
    })
    @IsNumber()
    @IsOptional()
    @Min(1)
    duration?: number;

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
        example: 2,
        minimum: 1,
        required: false
    })
    @IsNumber()
    @IsOptional()
    @Min(1)
    episodeNumber?: number;
}   