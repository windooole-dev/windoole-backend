import { IsNotEmpty, IsString, IsOptional, IsArray, IsDateString, IsBoolean, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRoomDto {
  @ApiProperty({ example: 'Strategy Meeting' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Discussing the new MVP plan' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: ['agent1', 'agent2'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  agents?: string[];

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isPaid?: boolean;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ example: '2026-05-10T10:00:00Z' })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
