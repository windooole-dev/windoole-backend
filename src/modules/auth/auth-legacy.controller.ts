import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { GoogleAuthDto } from './dto/google-auth.dto';

@Controller()
export class AuthLegacyController {
  constructor(private readonly authService: AuthService) {}

  @Post('api/auth/google')
  legacyGoogleAuth(@Body() googleAuthDto: GoogleAuthDto) {
    return this.authService.googleAuth(googleAuthDto);
  }

  @Get('api/livekit/token')
  getLegacyLivekitToken(
    @Query('room') room?: string,
    @Query('username') username?: string,
  ) {
    if (!room || !username) {
      throw new BadRequestException('room and username are required');
    }

    return this.authService.createLivekitToken(room, username);
  }
}
