import { test, expect } from '@playwright/test';
import { BookingApi, expectBookingSchema } from '../../api/BookingApi';
import { buildBooking, type Booking } from '../../test-data/booking';

/**
 * Restful-Booker API tests — full CRUD flow + negative cases.
 * Runs in serial mode because later tests use the booking created earlier.
 */
test.describe.configure({ mode: 'serial' });

test.describe('Booking API', () => {
  let bookingId: number;
  let payload: Booking;

  test('TC-API-01 health check (GET /ping)', { tag: ['@smoke', '@api'] }, async ({ request }) => {
    const res = await new BookingApi(request).ping();
    expect(res.status()).toBe(201);
  });

  test('TC-API-02 auth with valid credentials returns a token', { tag: ['@smoke', '@api'] }, async ({ request }) => {
    const token = await new BookingApi(request).getToken();
    expect(token).toMatch(/^[a-z0-9]+$/i);
  });

  test('TC-API-03 auth with invalid credentials is rejected', { tag: '@api' }, async ({ request }) => {
    const res = await new BookingApi(request).auth('admin', 'wrong');
    const body = await res.json();
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });

  test('TC-API-04 get all bookings returns a list of ids', { tag: '@api' }, async ({ request }) => {
    const res = await new BookingApi(request).getAll();
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThan(0);
    expect(typeof body[0].bookingid).toBe('number');
  });

  test('TC-API-05 create a booking (POST /booking)', { tag: ['@smoke', '@api'] }, async ({ request }) => {
    payload = buildBooking();
    const start = Date.now();
    const res = await new BookingApi(request).create(payload);
    const elapsed = Date.now() - start;

    expect(res.status()).toBe(200);
    expect(elapsed, 'response time (ms)').toBeLessThan(10_000);

    const body = await res.json();
    expect(typeof body.bookingid).toBe('number');
    expect(body.booking).toEqual(payload);
    expectBookingSchema(body.booking);
    bookingId = body.bookingid;
  });

  test('TC-API-06 get the created booking by id', { tag: '@api' }, async ({ request }) => {
    const res = await new BookingApi(request).get(bookingId);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(payload);
  });

  test('TC-API-07 filter bookings by name returns the created booking', { tag: '@api' }, async ({ request }) => {
    const res = await new BookingApi(request).getAll({ firstname: payload.firstname, lastname: payload.lastname });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(bookingId);
  });

  test('TC-API-08 update without token is forbidden', { tag: '@api' }, async ({ request }) => {
    const res = await new BookingApi(request).update(bookingId, { ...payload, firstname: 'Hacker' });
    expect(res.status()).toBe(403);
  });

  test('TC-API-09 full update with token (PUT)', { tag: '@api' }, async ({ request }) => {
    const api = new BookingApi(request);
    const token = await api.getToken();
    const updated: Booking = { ...payload, firstname: 'Updated', totalprice: 999, depositpaid: false };

    const res = await api.update(bookingId, updated, token);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(updated);
    payload = updated;
  });

  test('TC-API-10 partial update with token (PATCH)', { tag: '@api' }, async ({ request }) => {
    const api = new BookingApi(request);
    const token = await api.getToken();

    const res = await api.partialUpdate(bookingId, { additionalneeds: 'Late checkout' }, token);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.additionalneeds).toBe('Late checkout');
    expect(body.firstname).toBe(payload.firstname);
  });

  test('TC-API-11 delete without token is forbidden', { tag: '@api' }, async ({ request }) => {
    const res = await new BookingApi(request).delete(bookingId);
    expect(res.status()).toBe(403);
  });

  test('TC-API-12 delete with token, then booking is gone', { tag: '@api' }, async ({ request }) => {
    const api = new BookingApi(request);
    const token = await api.getToken();

    const del = await api.delete(bookingId, token);
    expect(del.status()).toBe(201);

    const get = await api.get(bookingId);
    expect(get.status()).toBe(404);
  });

  test('TC-API-13 get a non-existing booking returns 404', { tag: '@api' }, async ({ request }) => {
    const res = await new BookingApi(request).get(999_999_999);
    expect(res.status()).toBe(404);
  });

  test('TC-API-14 create booking with an invalid body is rejected', { tag: '@api' }, async ({ request }) => {
    const res = await new BookingApi(request).create({ firstname: 'OnlyName' });
    expect(res.ok()).toBeFalsy();
  });
});
