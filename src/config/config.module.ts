import { ConfigModule } from '@nestjs/config';
import { validationSchema } from './config.validation';

export const AppConfigModule = ConfigModule.forRoot({
  isGlobal: true,
  envFilePath: ['.env', `.env.${process.env.NODE_ENV}`, '.env.local'],
  validationSchema,
});
