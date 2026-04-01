import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly configService: ConfigService,
  ) {}

  private isMailConfigured() {
    return Boolean(
      this.configService.get<string>('MAIL_HOST') &&
        this.configService.get<string>('MAIL_PORT') &&
        this.configService.get<string>('MAIL_USER') &&
        this.configService.get<string>('MAIL_PASS') &&
        this.configService.get<string>('MAIL_FROM'),
    );
  }

  async sendWelcomeEmail(email: string, name?: string | null) {
    if (!this.isMailConfigured()) {
      this.logger.warn(
        `Welcome email skipped for ${email} because SMTP config is incomplete`,
      );
      return;
    }

    await this.mailerService.sendMail({
      to: email,
      subject: 'Welcome to Windoole!',
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h1>Welcome, ${name || 'User'}!</h1>
          <p>Thanks for joining Windoole.</p>
          <p>We are excited to have you with us.</p>
        </div>
      `,
    });
  }
}
