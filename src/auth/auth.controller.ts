import { Controller, HttpCode, HttpStatus, Post, Body, UsePipes, ValidationPipe, Delete, Put, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt.auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}
   
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    @UsePipes(new ValidationPipe())
    @ApiOperation({ 
        summary: 'Register a new user',
        description: 'Creates a new user account and returns JWT access token. Password must be at least 6 characters long.'
    })
    @ApiBody({ type: RegisterDto })
    @ApiResponse({ 
        status: 201, 
        description: 'User successfully registered',
        schema: {
            example: {
                _id: '507f1f77bcf86cd799439011',
                email: 'user@example.com',
                name: 'John Doe',
                bio: null,
                avatar: null,
                location: null,
                createdAt: '2026-03-11T10:00:00.000Z',
                updatedAt: '2026-03-11T10:00:00.000Z',
                access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
            }
        }
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Bad request - Validation failed',
        schema: {
            example: {
                statusCode: 400,
                message: ['email must be an email', 'password must be longer than or equal to 6 characters'],
                error: 'Bad Request'
            }
        }
    })
    @ApiResponse({ 
        status: 409, 
        description: 'Conflict - Email already exists',
        schema: {
            example: {
                statusCode: 409,
                message: 'User already exists',
                error: 'Conflict'
            }
        }
    })
    async register(@Body() registerDto: RegisterDto){
        return this.authService.register(registerDto);
    }
    
    @Post('login')
    @HttpCode(HttpStatus.OK)
    @UsePipes(new ValidationPipe())
    @ApiOperation({ 
        summary: 'Login user',
        description: 'Authenticates user with email and password, returns JWT access token'
    })
    @ApiBody({ type: LoginDto })
    @ApiResponse({ 
        status: 200, 
        description: 'User successfully logged in',
        schema: {
            example: {
                _id: '507f1f77bcf86cd799439011',
                email: 'user@example.com',
                name: 'John Doe',
                bio: 'Podcast enthusiast',
                avatar: 'https://example.com/avatar.jpg',
                location: 'New York',
                createdAt: '2026-03-11T10:00:00.000Z',
                updatedAt: '2026-03-11T10:00:00.000Z',
                access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
            }
        }
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Unauthorized - Invalid credentials',
        schema: {
            example: {
                statusCode: 401,
                message: 'Invalid credentials',
                error: 'Unauthorized'
            }
        }
    })
    async login(@Body() loginDto: LoginDto){
        return this.authService.login(loginDto);
    }

    @Get('profile')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @UsePipes(new ValidationPipe())
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ 
        summary: 'Get user profile',
        description: 'Returns the authenticated user\'s profile information. Requires JWT token in Authorization header.'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Profile retrieved successfully',
        schema: {
            example: {
                _id: '507f1f77bcf86cd799439011',
                email: 'user@example.com',
                name: 'John Doe',
                bio: 'Podcast creator',
                avatar: 'https://example.com/avatar.jpg',
                location: 'New York',
                createdAt: '2026-03-11T10:00:00.000Z',
                updatedAt: '2026-03-11T10:00:00.000Z'
            }
        }
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Unauthorized - Invalid or missing token',
        schema: {
            example: {
                statusCode: 401,
                message: 'Unauthorized'
            }
        }
    })
    @ApiResponse({ 
        status: 404, 
        description: 'User not found',
        schema: {
            example: {
                statusCode: 404,
                message: 'User not found',
                error: 'Not Found'
            }
        }
    })
    async getProfile(@Request() req) {
        return this.authService.getProfile(req.user._id as string);
    }

    @Put('profile')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @UsePipes(new ValidationPipe())
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ 
        summary: 'Update user profile',
        description: 'Updates the authenticated user\'s profile. All fields are optional. Email must be unique if provided.'
    })
    @ApiBody({ type: UpdateProfileDto })
    @ApiResponse({ 
        status: 200, 
        description: 'Profile updated successfully',
        schema: {
            example: {
                _id: '507f1f77bcf86cd799439011',
                email: 'updated@example.com',
                name: 'Jane Doe',
                bio: 'Updated bio',
                avatar: 'https://example.com/new-avatar.jpg',
                location: 'Los Angeles',
                createdAt: '2026-03-11T10:00:00.000Z',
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
        description: 'User not found'
    })
    @ApiResponse({ 
        status: 409, 
        description: 'Conflict - Email already taken',
        schema: {
            example: {
                statusCode: 409,
                message: 'Email already taken',
                error: 'Conflict'
            }
        }
    })
    async updateProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
        return this.authService.updateProfile(req.user._id as string, updateProfileDto);
    }

    @Put('change-password')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @UsePipes(new ValidationPipe())
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ 
        summary: 'Change user password',
        description: 'Changes the authenticated user\'s password. Requires current password verification.'
    })
    @ApiBody({ type: ChangePasswordDto })
    @ApiResponse({ 
        status: 200, 
        description: 'Password changed successfully',
        schema: {
            example: {
                message: 'Password changed successfully'
            }
        }
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Unauthorized - Invalid current password or missing token',
        schema: {
            example: {
                statusCode: 401,
                message: 'Current password is incorrect',
                error: 'Unauthorized'
            }
        }
    })
    @ApiResponse({ 
        status: 404, 
        description: 'User not found'
    })
    async changePassword(@Request() req, @Body() changePasswordDto: ChangePasswordDto) {
        return this.authService.changePassword(req.user._id as string, changePasswordDto);
    }

    @Delete('profile')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ 
        summary: 'Delete user account',
        description: 'Permanently deletes the authenticated user\'s account'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Account deleted successfully',
        schema: {
            example: {
                message: 'Account deleted successfully'
            }
        }
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Unauthorized - Invalid or missing token'
    })
    @ApiResponse({ 
        status: 404, 
        description: 'User not found'
    })
    async deleteAccount(@Request() req) {
        return this.authService.deleteAccount(req.user._id as string);
    }
}
