import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AuthPayloadDto } from './dto/auth.dto';
import { GoogleAuthDto } from './dto/google-auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  login(@Body() authPayloadDto: AuthPayloadDto) {
    return this.authService.login(authPayloadDto);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  register(@Body() authPayloadDto: AuthPayloadDto) {
    return this.authService.register(authPayloadDto);
  }

  @Post('google')
  @ApiOperation({ summary: 'Login/Register with Google' })
  googleAuth(@Body() googleAuthDto: GoogleAuthDto) {
    return this.authService.googleAuth(googleAuthDto);
  }
}
