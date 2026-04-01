import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthPayloadDto } from './dto/auth.dto';
import { GoogleAuthDto } from './dto/google-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('login')
  login(@Body() authPayloadDto: AuthPayloadDto) {
    return this.authService.login(authPayloadDto);
  }

  @Post('register')
  register(@Body() authPayloadDto: AuthPayloadDto) {
    console.log('authPayloadDto', authPayloadDto);
    return this.authService.register(authPayloadDto);
  }

  @Post('google')
  googleAuth(@Body() googleAuthDto: GoogleAuthDto) {
    return this.authService.googleAuth(googleAuthDto);
  }
}
