import { Controller, Get } from '@nestjs/common';
import { ReferenceService } from './reference.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Reference')
@Controller('reference')
export class ReferenceController {
  constructor(private readonly referenceService: ReferenceService) {}

  @Get('countries')
  @ApiOperation({ summary: 'Get all countries' })
  getCountries() {
    return this.referenceService.getCountries();
  }

  @Get('languages')
  @ApiOperation({ summary: 'Get all languages' })
  getLanguages() {
    return this.referenceService.getLanguages();
  }

  @Get('proficiency-levels')
  @ApiOperation({ summary: 'Get proficiency levels' })
  getProficiencyLevels() {
    return this.referenceService.getProficiencyLevels();
  }
}
