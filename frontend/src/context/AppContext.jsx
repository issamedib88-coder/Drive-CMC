import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getApiError, pageItems, saveAccessToken, toReservation, toTrip } from '../api';

const STORAGE_KEY = 'drive2cmc-react-v2';
const TOKEN_KEY = 'drive2cmc-access-token';
const AppContext = createContext(null);

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { pendingUser: saved.pendingUser || null, search: saved.search || { from: '', to: '', date: '', seats: 1 } };
  } catch {
    return { pendingUser: null, search: { from: '', to: '', date: '', seats: 1 } };
  }
}

export function AppProvider({ children }) {
  const saved = useMemo(readSaved, []);
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [pendingUser, setPendingUser] = useState(saved.pendingUser);
  const [search, setSearch] = useState(saved.search);
  const [trips, setTrips] = useState([]);
  const [driverTrips, setDriverTrips] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [receivedReservations, setReceivedReservations] = useState([]);
  const [adminTrips, setAdminTrips] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminReservations, setAdminReservations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [adminStats, setAdminStats] = useState({});
  const [latestReservation, setLatestReservation] = useState(null);
  const [toast, setToast] = useState(null);
  const [apiError, setApiError] = useState('');
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [tripsLoading, setTripsLoading] = useState(false);
  const [privateLoading, setPrivateLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ pendingUser, search }));
  }, [pendingUser, search]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message, type = 'success') => setToast({ message, type }), []);
  const handleError = useCallback((error) => {
    const message = getApiError(error);
    setApiError(message);
    notify(message, 'error');
    return message;
  }, [notify]);

  const loadTrips = useCallback(async (filters = {}) => {
    setTripsLoading(true);
    setApiError('');
    try {
      const { data } = await api.get('/trips', { params: filters });
      setTrips(pageItems({ data }).map(toTrip));
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setTripsLoading(false);
    }
  }, [handleError]);

  const loadPrivateData = useCallback(async (account) => {
    if (!account) return;
    setPrivateLoading(true);
    try {
      if (account.role === 'Passager') {
        const [reservationResponse, reviewResponse] = await Promise.all([
          api.get('/passenger/reservations'), api.get('/passenger/reviews'),
        ]);
        const items = pageItems(reservationResponse).map((item) => toReservation(item, account.name));
        setReservations(items);
        setReviews(pageItems(reviewResponse).map((item) => ({
          id: String(item.id), tripId: String(item.trip_id), author: item.author?.name || account.name,
          rating: Number(item.rating), comment: item.comment, status: item.status,
        })));
      } else if (account.role === 'Conducteur') {
        const [tripResponse, reservationResponse] = await Promise.all([
          api.get('/driver/trips'), api.get('/driver/reservations'),
        ]);
        setDriverTrips(pageItems(tripResponse).map((trip) => toTrip({
          ...trip, driver: trip.driver || { name: account.name },
        })));
        setReceivedReservations(pageItems(reservationResponse).map((item) => toReservation(item)));
      } else if (account.role === 'Administrateur') {
        const [statsResponse, usersResponse, tripsResponse, reservationsResponse, reviewsResponse] = await Promise.all([
          api.get('/admin/dashboard'), api.get('/admin/users'), api.get('/admin/trips'),
          api.get('/admin/reservations'), api.get('/admin/reviews'),
        ]);
        setAdminStats(statsResponse.data);
        setAdminUsers(pageItems(usersResponse));
        setAdminTrips(pageItems(tripsResponse).map(toTrip));
        setAdminReservations(pageItems(reservationsResponse).map((item) => toReservation(item)));
        setReviews(pageItems(reviewsResponse).map((item) => ({
          id: String(item.id), tripId: String(item.trip_id), author: item.author?.name || '',
          rating: Number(item.rating), comment: item.comment, status: item.status,
        })));
      }
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setPrivateLoading(false);
    }
  }, [handleError]);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      setTripsLoading(true);
      try {
        const { data } = await api.get('/trips');
        if (active) setTrips(pageItems({ data }).map(toTrip));
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setTripsLoading(false);
      }
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) return;
      try {
        const { data } = await api.get('/auth/me');
        if (!active) return;
        setUser(data.user);
        setRole(data.user.role);
        try { await loadPrivateData(data.user); }
        catch { /* The session stays valid if a secondary dashboard request fails. */ }
      } catch (error) {
        saveAccessToken(null);
        if (active) { setUser(null); setRole(null); handleError(error); }
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    initialize();
    return () => { active = false; };
  }, [handleError, loadPrivateData]);

  const login = async (credentials) => {
    setBusy(true); setApiError('');
    try {
      const { data } = await api.post('/auth/login', credentials);
      saveAccessToken(data.token);
      setUser(data.user); setRole(data.user.role); setPendingUser(null);
      try { await loadPrivateData(data.user); }
      catch { /* Login succeeded even if a secondary dashboard request failed. */ }
      notify(data.message || 'Connexion réussie.');
      return data.user;
    } catch (error) { handleError(error); throw error; }
    finally { setBusy(false); }
  };

  const register = async (details) => {
    setBusy(true); setApiError('');
    try {
      const { data } = await api.post('/auth/register', details);
      const pending = { email: details.email, role: details.role };
      setPendingUser(pending);
      notify(data.message || 'Compte créé. Vérifiez votre adresse e-mail.');
      return pending;
    } catch (error) { handleError(error); throw error; }
    finally { setBusy(false); }
  };

  const verify = async (code) => {
    if (!pendingUser?.email) throw new Error('Aucune inscription en attente.');
    setBusy(true); setApiError('');
    try {
      const { data } = await api.post('/auth/verify-email', { email: pendingUser.email, code });
      const verified = pendingUser;
      setPendingUser(null);
      notify(data.message || 'Adresse e-mail vérifiée. Connectez-vous pour continuer.');
      return verified;
    } catch (error) { handleError(error); throw error; }
    finally { setBusy(false); }
  };

  const resendCode = async () => {
    if (!pendingUser?.email) throw new Error('Aucune inscription en attente.');
    setBusy(true);
    try {
      const { data } = await api.post('/auth/resend-code', { email: pendingUser.email });
      notify(data.message || 'Un nouveau code a été envoyé.');
    } catch (error) { handleError(error); throw error; }
    finally { setBusy(false); }
  };

  const logout = async () => {
    setBusy(true);
    try { await api.post('/auth/logout'); }
    catch (error) { handleError(error); }
    finally {
      saveAccessToken(null); setUser(null); setRole(null); setReservations([]);
      setReceivedReservations([]); setDriverTrips([]); setAdminTrips([]); setLatestReservation(null);
      setBusy(false); notify('Vous êtes déconnecté.');
    }
  };

  const searchTrips = async (filters) => {
    setSearch(filters);
    await loadTrips(filters);
  };

  const loadTrip = useCallback(async (id) => {
    try {
      const { data } = await api.get(`/trips/${id}`);
      const trip = toTrip(data.data);
      setTrips((items) => items.some((item) => item.id === trip.id) ? items : [trip, ...items]);
      return trip;
    } catch (error) { handleError(error); return null; }
  }, [handleError]);

  const tripById = useCallback((id) => [...trips, ...driverTrips, ...adminTrips, latestReservation?.trip]
    .find((trip) => String(trip?.id) === String(id)), [trips, driverTrips, adminTrips, latestReservation]);

  const reserve = async (tripId, seats) => {
    setBusy(true);
    try {
      const { data } = await api.post(`/passenger/trips/${tripId}/reservations`, { seats });
      const reservation = toReservation(data.data, user?.name);
      setLatestReservation(reservation);
      await Promise.all([loadTrips(search), loadPrivateData(user)]);
      notify(data.message || 'Réservation confirmée.');
      return true;
    } catch (error) { handleError(error); return false; }
    finally { setBusy(false); }
  };

  const cancelReservation = async (id) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/passenger/reservations/${id}/cancel`);
      await Promise.all([loadTrips(search), loadPrivateData(user)]);
      notify(data.message || 'Réservation annulée.');
      return true;
    } catch (error) { handleError(error); return false; }
    finally { setBusy(false); }
  };

  const addTrip = async (values) => {
    setBusy(true);
    try {
      const { data } = await api.post('/driver/trips', {
        from_city: values.from, from_address: values.fromAddress,
        to_city: values.to, to_address: values.toAddress,
        departure_date: values.date, departure_time: values.time,
        seats_total: Number(values.seatsTotal), price_per_seat: Number(values.price || 0),
        description: values.description || null,
      });
      const trip = toTrip(data.data);
      setDriverTrips((items) => [trip, ...items]);
      await loadTrips(search);
      notify(data.message || 'Trajet publié.');
      return trip.id;
    } catch (error) { handleError(error); throw error; }
    finally { setBusy(false); }
  };

  const toggleTrip = async (id) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/driver/trips/${id}/cancel`);
      await Promise.all([loadTrips(search), loadPrivateData(user)]);
      notify(data.message || 'Trajet annulé.');
    } catch (error) { handleError(error); }
    finally { setBusy(false); }
  };

  const updateProfile = async (values) => {
    setBusy(true);
    try {
      const { data } = await api.put('/profile', { name: values.name, phone: values.phone || null });
      setUser((current) => ({ ...current, ...data.user }));
      notify(data.message || 'Profil mis à jour.');
    } catch (error) { handleError(error); throw error; }
    finally { setBusy(false); }
  };

  const toggleUser = async (id) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/toggle`);
      setAdminUsers((items) => items.map((item) => item.id === id ? { ...item, status: data.status } : item));
      notify(data.message || 'Statut du compte modifié.');
    } catch (error) { handleError(error); }
  };

  const toggleAdminTrip = async (id) => {
    try {
      const { data } = await api.patch(`/admin/trips/${id}/toggle`);
      setAdminTrips((items) => items.map((item) => item.id === id ? { ...item, status: data.status } : item));
      notify(data.message || 'Statut du trajet modifié.');
    } catch (error) { handleError(error); }
  };

  const addReview = async (review) => {
    try {
      const { data } = await api.post('/passenger/reviews', {
        trip_id: review.tripId, rating: Number(review.rating), comment: review.comment,
      });
      await loadPrivateData(user);
      notify(data.message || 'Avis publié.');
    } catch (error) { handleError(error); }
  };

  const hideReview = async (id) => {
    try {
      const { data } = await api.patch(`/admin/reviews/${id}`, { status: 'Masqué' });
      setReviews((items) => items.filter((item) => item.id !== String(id)));
      notify(data.message || 'Avis masqué.');
    } catch (error) { handleError(error); }
  };

  const value = useMemo(() => ({
    user, role, pendingUser, search, setSearch, trips, driverTrips,
    reservations, receivedReservations, adminTrips, adminUsers, adminReservations,
    adminStats, reviews, latestReservation, toast, notify, apiError,
    authLoading, tripsLoading, privateLoading, busy, loadTrips, loadPrivateData,
    searchTrips, loadTrip, tripById, login, register, verify, resendCode, logout,
    reserve, cancelReservation, addTrip, toggleTrip, toggleUser,
    toggleAdminTrip, updateProfile, addReview, hideReview,
    currentName: user?.name || 'Membre CMC',
  }), [user, role, pendingUser, search, trips, driverTrips, reservations, receivedReservations,
    adminTrips, adminUsers, adminReservations, adminStats, reviews, latestReservation, toast,
    notify, apiError, authLoading, tripsLoading, privateLoading, busy, loadTrips, loadTrip, loadPrivateData]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp doit être utilisé dans AppProvider');
  return value;
}
