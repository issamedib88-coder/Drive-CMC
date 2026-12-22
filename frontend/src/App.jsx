import { Navigate, Route, Routes } from "react-router-dom";
import { useApp } from "./context/AppContext";
import { AppShell, ToastHost } from "./components/Layout";
import { Empty, Button } from "./components/UI";
import {
  HomePage,
  LoginPage,
  RegisterPage,
  VerifyPage,
  ForgotPage,
  SearchPage,
  TripDetailsPage,
  BookingSuccessPage,
  AboutPage,
} from "./pages/PublicPages";
import {
  PassengerDashboard,
  MyReservationsPage,
  PassengerHistoryPage,
  DriverDashboard,
  PublishTripPage,
  MyTripsPage,
  DriverReservationsPage,
  DriverHistoryPage,
  ProfilePage,
  ReviewsPage,
  NotificationsPage,
  SupportPage,
} from "./pages/MemberPages";
import {
  AdminDashboard,
  AdminUsersPage,
  AdminTripsPage,
  AdminReservationsPage,
  AdminReviewsPage,
} from "./pages/AdminPages";

function Guard({ roles, children }) {
  const { user, role, authLoading } = useApp();
  if (authLoading)
    return (
      <div className="panel" role="status">
        Vérification de votre session…
      </div>
    );
  if (!user) return <Navigate to="/connexion" replace />;
  if (roles && !roles.includes(role)) {
    const path =
      role === "Conducteur"
        ? "/conducteur"
        : role === "Administrateur"
          ? "/admin"
          : "/passager";
    return <Navigate to={path} replace />;
  }
  return children;
}
function NotFound() {
  return (
    <Empty
      icon="404"
      title="Cette page n’existe pas"
      description="Revenez à l’accueil de Drive2CMC."
      action={<Button to="/">Accueil</Button>}
    />
  );
}
function Protected({ roles, children }) {
  return <Guard roles={roles}>{children}</Guard>;
}
export default function App() {
  return (
    <>
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/inscription" element={<RegisterPage />} />
          <Route path="/verification" element={<VerifyPage />} />
          <Route path="/mot-de-passe-oublie" element={<ForgotPage />} />
          <Route path="/recherche" element={<SearchPage />} />
          <Route path="/trajet/:id" element={<TripDetailsPage />} />
          <Route
            path="/reservation-confirmee"
            element={
              <Protected roles={["Passager"]}>
                <BookingSuccessPage />
              </Protected>
            }
          />
          <Route path="/a-propos" element={<AboutPage />} />
          <Route
            path="/passager"
            element={
              <Protected roles={["Passager"]}>
                <PassengerDashboard />
              </Protected>
            }
          />
          <Route
            path="/mes-reservations"
            element={
              <Protected roles={["Passager"]}>
                <MyReservationsPage />
              </Protected>
            }
          />
          <Route
            path="/historique"
            element={
              <Protected roles={["Passager"]}>
                <PassengerHistoryPage />
              </Protected>
            }
          />
          <Route
            path="/avis"
            element={
              <Protected roles={["Passager"]}>
                <ReviewsPage />
              </Protected>
            }
          />
          <Route
            path="/conducteur"
            element={
              <Protected roles={["Conducteur"]}>
                <DriverDashboard />
              </Protected>
            }
          />
          <Route
            path="/publier-trajet"
            element={
              <Protected roles={["Conducteur"]}>
                <PublishTripPage />
              </Protected>
            }
          />
          <Route
            path="/mes-trajets"
            element={
              <Protected roles={["Conducteur"]}>
                <MyTripsPage />
              </Protected>
            }
          />
          <Route
            path="/reservations-recues"
            element={
              <Protected roles={["Conducteur"]}>
                <DriverReservationsPage />
              </Protected>
            }
          />
          <Route
            path="/historique-conducteur"
            element={
              <Protected roles={["Conducteur"]}>
                <DriverHistoryPage />
              </Protected>
            }
          />
          <Route
            path="/profil"
            element={
              <Protected>
                <ProfilePage />
              </Protected>
            }
          />
          <Route
            path="/notifications"
            element={
              <Protected>
                <NotificationsPage />
              </Protected>
            }
          />
          <Route path="/assistance" element={<SupportPage />} />
          <Route
            path="/admin"
            element={
              <Protected roles={["Administrateur"]}>
                <AdminDashboard />
              </Protected>
            }
          />
          <Route
            path="/admin/utilisateurs"
            element={
              <Protected roles={["Administrateur"]}>
                <AdminUsersPage />
              </Protected>
            }
          />
          <Route
            path="/admin/trajets"
            element={
              <Protected roles={["Administrateur"]}>
                <AdminTripsPage />
              </Protected>
            }
          />
          <Route
            path="/admin/reservations"
            element={
              <Protected roles={["Administrateur"]}>
                <AdminReservationsPage />
              </Protected>
            }
          />
          <Route
            path="/admin/avis"
            element={
              <Protected roles={["Administrateur"]}>
                <AdminReviewsPage />
              </Protected>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AppShell>
      <ToastHost />
    </>
  );
}
