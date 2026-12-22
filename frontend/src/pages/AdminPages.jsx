import { useApp } from "../context/AppContext";
import { Badge, Button, Empty, PageTitle } from "../components/UI";
import { DashboardShell } from "../components/Layout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar, faHouse, faUsers, faCarSide, faClipboardList } from "@fortawesome/free-solid-svg-icons";

const adminMenu = [
  ["Vue d’ensemble", "/admin", faHouse],
  ["Gestion des utilisateurs", "/admin/utilisateurs", faUsers],
  ["Gestion des trajets", "/admin/trajets", faCarSide],
  ["Réservations", "/admin/reservations", faClipboardList],
  ["Avis et modération", "/admin/avis", faStar],
];

export function AdminDashboard() {
  const { adminUsers, adminTrips, adminReservations, adminStats } = useApp();
  return (
    <DashboardShell title="Administration CMC" menu={adminMenu}>
      <div className="metrics">
        <div className="metric">
          <span>Utilisateurs démo</span>
          <strong>{adminStats.users ?? adminUsers.length}</strong>
        </div>
        <div className="metric">
          <span>Conducteurs</span>
          <strong>{adminStats.drivers ?? adminUsers.filter((x) => x.role === "Conducteur").length}</strong>
        </div>
        <div className="metric">
          <span>Passagers</span>
          <strong>{adminStats.passengers ?? adminUsers.filter((x) => x.role === "Passager").length}</strong>
        </div>
        <div className="metric">
          <span>Trajets démo</span>
          <strong>{adminStats.trips ?? adminTrips.length}</strong>
        </div>
        <div className="metric">
          <span>Réservations démo</span>
          <strong>{adminStats.reservations ?? adminReservations.length}</strong>
        </div>
      </div>
      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <h2>Activité illustrative</h2>
            <Badge>Données fictives</Badge>
          </div>
          <div className="stat-chart">
            {[38, 52, 44, 70, 63, 91, 78, 100].map((h, i) => (
              <div className="bar" style={{ height: `${h}%` }} key={i}>
                <span>{`S${i + 1}`}</span>
              </div>
            ))}
          </div>
          <p className="journey-note">
            Exemple illustratif, non relié à des données réelles.
          </p>
        </div>
        <div className="panel">
          <h2>Accès rapide</h2>
          <div className="list">
            <Button to="/admin/utilisateurs" variant="secondary">
              Gérer les utilisateurs
            </Button>
            <Button to="/admin/trajets" variant="secondary">
              Gérer les trajets
            </Button>
            <Button to="/admin/reservations" variant="secondary">
              Consulter les réservations
            </Button>
            <Button to="/admin/avis" variant="secondary">
              Modérer les avis
            </Button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export function AdminUsersPage() {
  const { adminUsers: users, toggleUser } = useApp();
  return (
    <DashboardShell title="Gestion des utilisateurs" menu={adminMenu}>
      <div className="panel">
        <div className="panel-head">
          <h2>Comptes utilisateurs</h2>
          <Badge>Exemples fictifs</Badge>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>E-mail fictif</th>
                <th>Rôle unique</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <b>{u.name}</b>
                  </td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <Badge type={u.status === "Actif" ? "success" : "error"}>
                      {u.status}
                    </Badge>
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary btn-small table-action"
                      onClick={() => toggleUser(u.id)}
                    >
                      {u.status === "Actif" ? "Désactiver" : "Activer"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="journey-note">
          Le compte Administrateur est attribué par l’institution, jamais créé
          via l’inscription publique.
        </p>
      </div>
    </DashboardShell>
  );
}

export function AdminTripsPage() {
  const { adminTrips: trips, toggleAdminTrip } = useApp();
  return (
    <DashboardShell title="Gestion des trajets" menu={adminMenu}>
      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Conducteur</th>
                <th>Itinéraire</th>
                <th>Date</th>
                <th>Places disponibles</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((t) => (
                <tr key={t.id}>
                  <td>{t.driver}</td>
                  <td>
                    {t.from} → {t.to}
                  </td>
                  <td>{t.date}</td>
                  <td>
                    {t.seatsAvailable}/{t.seatsTotal}
                  </td>
                  <td>
                    <Badge type={t.status === "Annulé" ? "error" : "success"}>
                      {t.status}
                    </Badge>
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary btn-small table-action"
                      onClick={() => toggleAdminTrip(t.id)}
                    >
                      {t.status === "Annulé" ? "Réactiver" : "Annuler"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}

export function AdminReservationsPage() {
  const { adminReservations: reservations } = useApp();
  return (
    <DashboardShell title="Gestion des réservations" menu={adminMenu}>
      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Passager</th>
                <th>Conducteur</th>
                <th>Trajet</th>
                <th>Places</th>
                <th>Référence</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {reservations.length ? (
                reservations.map((r) => {
                  const t = r.trip;
                  return (
                    <tr key={r.id}>
                      <td>{r.passenger}</td>
                      <td>{t?.driver || "—"}</td>
                      <td>
                        {t?.from || "—"} → {t?.to || "—"}
                      </td>
                      <td>{r.seats}</td>
                      <td>{r.reference}</td>
                      <td>
                        <Badge
                          type={
                            r.status === "Confirmée" || r.status === "Terminée"
                              ? "success"
                              : "error"
                          }
                        >
                          {r.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6">Aucune réservation disponible.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}

export function AdminReviewsPage() {
  const { reviews, hideReview } = useApp();
  return (
    <DashboardShell title="Modération des avis" menu={adminMenu}>
      <div className="panel">
        <div className="panel-head">
          <h2>Avis publiés</h2>
          <Badge>Avis Drive2CMC</Badge>
        </div>
        {reviews.length ? (
          reviews.map((r) => (
            <div className="review-row" key={r.id}>
              <span className="avatar">
                {r.author
                  .split(" ")
                  .map((x) => x[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div>
                <b>{r.author}</b>
                <div className="stars">
                  {Array.from({ length: r.rating }, (_, i) => <FontAwesomeIcon key={`star-${i}`} icon={faStar} aria-hidden="true" />)}
                  {"☆".repeat(5 - r.rating)}
                </div>
                <p className="helper">{r.comment}</p>
              </div>
              <button
                className="btn btn-secondary btn-small"
                onClick={() => hideReview(r.id)}
              >
                Masquer
              </button>
            </div>
          ))
        ) : (
          <Empty
            icon={<FontAwesomeIcon icon={faStar} aria-hidden="true"/>}
            title="Aucun avis à modérer"
            description="Les avis sont soumis après un trajet terminé."
          />
        )}
      </div>
    </DashboardShell>
  );
}
