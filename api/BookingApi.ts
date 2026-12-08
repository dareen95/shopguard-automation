import { type APIRequestContext, expect } from '@playwright/test';
import { type Booking, ADMIN } from '../test-data/booking';

/** Thin client for the Restful-Booker API */
export class BookingApi {
  constructor(private readonly request: APIRequestContext) {}

  ping() {
    return this.request.get('/ping');
  }

  auth(username = ADMIN.username, password = ADMIN.password) {
    return this.request.post('/auth', { data: { username, password } });
  }

  async getToken(): Promise<string> {
    const res = await this.auth();
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.token, 'auth should return a token').toBeTruthy();
    return body.token as string;
  }

  getAll(params?: Record<string, string>) {
    return this.request.get('/booking', { params });
  }

  get(id: number) {
    return this.request.get(`/booking/${id}`);
  }

  create(booking: Partial<Booking> | Record<string, unknown>) {
    return this.request.post('/booking', { data: booking });
  }

  update(id: number, booking: Booking, token?: string) {
    return this.request.put(`/booking/${id}`, {
      data: booking,
      headers: token ? { Cookie: `token=${token}` } : {},
    });
  }

  partialUpdate(id: number, changes: Partial<Booking>, token?: string) {
    return this.request.patch(`/booking/${id}`, {
      data: changes,
      headers: token ? { Cookie: `token=${token}` } : {},
    });
  }

  delete(id: number, token?: string) {
    return this.request.delete(`/booking/${id}`, {
      headers: token ? { Cookie: `token=${token}` } : {},
    });
  }
}

/** Lightweight schema check for a booking object */
export function expectBookingSchema(b: any) {
  expect(typeof b.firstname).toBe('string');
  expect(typeof b.lastname).toBe('string');
  expect(typeof b.totalprice).toBe('number');
  expect(typeof b.depositpaid).toBe('boolean');
  expect(b.bookingdates.checkin).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(b.bookingdates.checkout).toMatch(/^\d{4}-\d{2}-\d{2}$/);
}
