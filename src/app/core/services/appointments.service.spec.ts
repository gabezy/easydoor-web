import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import { AppointmentsService } from './appointments.service';

describe('AppointmentsService', () => {
  let service: AppointmentsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AppointmentsService,
        {
          provide: ApiClientService,
          useValue: {
            getAppointments: () => of([]),
            getAppointmentById: () => of(null),
            createAppointment: () => of({}),
          },
        },
      ],
    });

    service = TestBed.inject(AppointmentsService);
  });

  it('derives pending status when there are no timestamps', () => {
    expect(
      service.deriveStatus({
        id: 1,
        approvedAt: null,
        canceledAt: null,
        finishedAt: null,
      }),
    ).toBe('pendente');
  });

  it('derives approved, canceled and finished statuses', () => {
    expect(service.deriveStatus({ id: 2, approvedAt: '2025-01-01T10:00:00Z' })).toBe('aprovado');
    expect(service.deriveStatus({ id: 3, canceledAt: '2025-01-01T10:00:00Z' })).toBe('cancelado');
    expect(service.deriveStatus({ id: 4, finishedAt: '2025-01-01T10:00:00Z' })).toBe('finalizado');
  });
});
