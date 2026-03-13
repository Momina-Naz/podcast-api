import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
@Injectable()
export class AuthService {
    constructor(private usersService: UsersService, private jwtService: JwtService) {}

    /**
     * Hash a plain text password
     */
    private async hashPassword(password: string): Promise<string> {
        const saltRounds = 10;
        return bcrypt.hash(password, saltRounds);
    }

    /**
     * Compare plain password with hashed password
     */
    private async comparePassword(password: string, hash: string): Promise<boolean> {
        return bcrypt.compare(password, hash);
    }

    /**
     * Generate JWT token for a user
     * Updated to use _id (MongoDB's ID field)
     */
    private async generateToken(user: { _id: string | any; email: string }) {
        // Convert _id to string if it's an ObjectId
        const userId = typeof user._id === 'string' ? user._id : user._id.toString();
        const payload = { sub: userId, email: user.email };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }

    /**
     * Register a new user
     */
    async register(registerDto: RegisterDto) {
        const { email, password, name } = registerDto;

        // Hash the password before storing
        const passwordHash = await this.hashPassword(password);

        // Create user with hashed password
        const user = await this.usersService.create(email, passwordHash, name);

        // Convert Mongoose document to plain object
        const userObject = user.toObject();

        // Generate JWT token
        const token = await this.generateToken(userObject);

        // Return user without passwordHash
        const { passwordHash: _, ...userWithoutPassword } = userObject;
        return {
            ...userWithoutPassword,
            ...token,
        };
    }

    /**
     * Login user
     */
    async login(loginDto: LoginDto) {
        const { email, password } = loginDto;

        // Find user by email
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Compare provided password with stored hash
        const isPasswordValid = await this.comparePassword(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Convert Mongoose document to plain object
        const userObject = user.toObject();

        // Generate JWT token
        const token = await this.generateToken(userObject);

        // Return user without passwordHash
        const { passwordHash: _, ...userWithoutPassword } = userObject;
        return {
            ...userWithoutPassword,
            ...token,
        };
    }
    /**
     * Get user profile
     */
    async getProfile(id: string) {
        const user = await this.usersService.findById(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        // Remove passwordHash before returning
        const { passwordHash, ...userWithoutPassword } = user.toObject();
        return userWithoutPassword;
    }

    /**
     * Update user profile
     */
    async updateProfile(id: string, updateProfileDto: UpdateProfileDto) {
        // Check email uniqueness if email is being updated
        if (updateProfileDto.email) {
            const existingUser = await this.usersService.findByEmail(updateProfileDto.email);
            if (existingUser && existingUser._id.toString() !== id) {
                throw new ConflictException('Email already taken');
            }
        }

        const user = await this.usersService.updateProfile(id, updateProfileDto);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Remove passwordHash before returning
        const { passwordHash, ...userWithoutPassword } = user.toObject();
        return userWithoutPassword;
    }

    /**
     * Change user password
     */
    async changePassword(id: string, changePasswordDto: ChangePasswordDto) {
        // Find user
        const user = await this.usersService.findById(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Verify current password
        const isCurrentPasswordValid = await this.comparePassword(
            changePasswordDto.currentPassword,
            user.passwordHash,
        );

        if (!isCurrentPasswordValid) {
            throw new UnauthorizedException('Current password is incorrect');
        }

        // Hash new password
        const newPasswordHash = await this.hashPassword(changePasswordDto.newPassword);

        // Update password
        await this.usersService.updatePassword(id, newPasswordHash);

        return { message: 'Password changed successfully' };
    }

    /**
     * Delete user account
     */
    async deleteAccount(id: string) {
        const user = await this.usersService.deleteUser(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return { message: 'Account deleted successfully' };
    }
}