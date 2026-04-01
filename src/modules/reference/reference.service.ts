import { Injectable } from '@nestjs/common';
import * as iso3166 from 'iso-3166-1';
import iso639 from 'iso-639-1';

@Injectable()
export class ReferenceService {
  getCountries() {
  
    return iso3166.all().map(country => ({
      code: country.alpha2,
      name: country.country,
    }));
  }

  getLanguages() {
    
    return iso639.getAllCodes().map(code => ({
      code: code,
      name: iso639.getName(code),
    }));
  }

  getProficiencyLevels() {
    return [
      { id: 1, name: 'Beginner' },
      { id: 2, name: 'Intermediate' },
      { id: 3, name: 'Professional' },
      { id: 4, name: 'Expert' },
    ];
  }
}
