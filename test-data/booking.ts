import { uniqueSuffix } from '../utils/helpers';

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: 'QA',
    lastname: `Auto${uniqueSuffix()}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-15' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

export const ADMIN = { username: 'admin', password: 'password123' };
