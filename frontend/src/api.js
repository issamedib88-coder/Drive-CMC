import axios from 'axios';

const TOKEN_KEY = 'drive2cmc-access-token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function saveAccessToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getApiError(error) {
  const data = error?.response?.data;
  const validation = data?.errors && Object.values(data.errors).flat();
  if (validation?.length) return validation.join(' ');
  return data?.message || error?.message || 'Une erreur est survenue. Réessayez.';
}

export function pageItems(response) {
  const page = response.data?.data;
  return Array.isArray(page) ? page : (page?.data || []);
}

export function toTrip(trip) {
  if (!trip) return null;
  return {
    id: String(trip.id),
    driverId: trip.driver_id,
    driver: trip.driver?.name || 'Conducteur',
    rating: trip.driver?.rating ?? null,
    from: trip.from_city,
    fromAddress: trip.from_address,
    to: trip.to_city,
    toAddress: trip.to_address,
    date: String(trip.departure_date || '').slice(0, 10),
    time: String(trip.departure_time || '').slice(0, 5),
    seatsTotal: Number(trip.seats_total || 0),
    seatsAvailable: Number(trip.seats_available || 0),
    price: Number(trip.price_per_seat || 0),
    description: trip.description || '',
    status: trip.status,
    verified: Boolean(trip.driver?.email),
    reservationsCount: trip.reservations_count,
  };
}

export function toReservation(reservation, passengerName = '') {
  return {
    id: String(reservation.id),
    reference: reservation.reference,
    tripId: String(reservation.trip_id ?? reservation.trip?.id),
    trip: toTrip(reservation.trip),
    passenger: reservation.passenger?.name || passengerName,
    seats: Number(reservation.seats),
    status: reservation.status,
    totalPrice: Number(reservation.total_price || 0),
    createdAt: reservation.created_at,
  };
}
