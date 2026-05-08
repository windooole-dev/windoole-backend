import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthPayloadDto } from './dto/auth.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { GoogleAuthDto } from './dto/google-auth.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccessToken } from 'livekit-server-sdk';
import { MailService } from '../mail/mail.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  private buildJwtPayload(user: any) {
    return {
      sub: user.id,
      id: user.id,
      role: user.role,
      email: user.email,
    };
  }

  async login(dto: AuthPayloadDto) {
    const user = await this.userModel.findOne({ email: dto.email });

    if (!user) {
      throw new UnauthorizedException('no email id is available');
    }

    if (!user.password) {
      throw new UnauthorizedException('This account uses Google sign-in');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('password is not matched');
    }

    if (user.role !== dto.role) {
      throw new UnauthorizedException('Invalid role for this user');
    }

    const token = this.jwtService.sign(this.buildJwtPayload(user));

    return {
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName ?? null,
        avatar: user.avatar ?? null,
      },
    };
  }

  async register(dto: AuthPayloadDto) {
    const existingUser = await this.userModel.findOne({ email: dto.email });
    if (existingUser) {
      throw new UnauthorizedException('Email already in use');
    }
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const newUser = await this.userModel.create({
      email: dto.email,
      role: dto.role,
      password: hashedPassword,
    });

    return {
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
      },
    };
  }

  async googleAuth(dto: GoogleAuthDto) {
    const email = dto.email.trim().toLowerCase();
    const fullName = dto.name?.trim() || null;
    const avatar = dto.avatar?.trim() || null;
    const googleId = dto.googleId?.trim() || null;

    const existingUser = await this.userModel.findOne({ email });

    const user = await this.userModel.findOneAndUpdate(
      { email },
      {
        fullName,
        avatar,
        googleId,
        isActive: true,
      },
      { upsert: true, new: true },
    );

    if (!existingUser) {
      try {
        await this.mailService.sendWelcomeEmail(email, fullName);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown email error';
        this.logger.error(`Welcome email failed for ${email}: ${message}`);
      }
    }

    const token = this.jwtService.sign(this.buildJwtPayload(user));

    return {
      success: true,
      message: 'Google authentication successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName ?? null,
        avatar: user.avatar ?? null,
        role: user.role,
      },
    };
  }

  async createLivekitToken(room: string, username: string) {
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      throw new InternalServerErrorException(
        'LiveKit credentials are not configured',
      );
    }

    try {
      const accessToken = new AccessToken(apiKey, apiSecret, {
        identity: username,
      });

      accessToken.addGrant({
        roomJoin: true,
        room,
        canPublish: true,
        canSubscribe: true,
      });

      const token = await accessToken.toJwt();

      return { token };
    } catch {
      throw new InternalServerErrorException('Token generation failed');
    }
  }
}
