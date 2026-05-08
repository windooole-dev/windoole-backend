import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppConfigModule } from './config/config.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { FreelancerModule } from './modules/freelancer/freelancer.module';
import { BusinessModule } from './modules/business/business.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { SkillsModule } from './modules/skills/skills.module';
import { ChatModule } from './modules/chat/chat.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { CategoryModule } from './modules/category/category.module';
import { SubCategoryModule } from './modules/sub-category/sub-category.module';
import { ReferenceModule } from './modules/reference/reference.module';
import { RoomsModule } from './modules/rooms/rooms.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppMailModule } from './modules/mail/mail.module';

@Module({
  imports: [
    AppConfigModule,
    AuthModule,
    AppMailModule,
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
      }),
    }),
    CategoryModule,
    SubCategoryModule,
    ReferenceModule,
    RoomsModule,
    UsersModule,
    // FreelancerModule,
    // BusinessModule,
    // JobsModule,
    // SkillsModule,
    // ChatModule,
    // PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
