import { TestBed } from '@angular/core/testing';

import { EstadoGlobalTs } from './estado-global.ts';

describe('EstadoGlobalTs', () => {
  let service: EstadoGlobalTs;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EstadoGlobalTs);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
