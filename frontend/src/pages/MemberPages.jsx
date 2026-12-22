import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { Badge, Button, Empty, Field, PageTitle } from "../components/UI";
import { DashboardShell } from "../components/Layout";
import { TripCard } from "../components/TripCard";
import { getApiError } from "../api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHand,
  faStar,
  faPlus,
  faHouse,
  faClipboardList,
  faClockRotateLeft,
  faUser,
  faCarSide,
} from "@fortawesome/free-solid-svg-icons";

const passengerMenu = [
  ["Vue d’ensemble", "/passager", faHouse],
  ["Mes réservations", "/mes-reservations", faClipboardList],
  ["Historique", "/historique", faClockRotateLeft],
  ["Avis", "/avis", faStar],
  ["Mon profil", "/profil", faUser],
];
const driverMenu = [
  ["Vue d’ensemble", "/conducteur", faHouse],
  ["Publier un trajet", "/publier-trajet", faPlus],
  ["Mes trajets", "/mes-trajets", faCarSide],
  ["Réservations reçues", "/reservations-recues", faClipboardList],
  ["Historique", "/historique-conducteur", faClockRotateLeft],
  ["Mon profil", "/profil", faUser],
];

export function PassengerDashboard() {
  const { reservations, trips, currentName, privateLoading } = useApp();
  const mine = reservations;
  const upcoming = mine.filter((r) => r.status === "Confirmée");
  return (
    <DashboardShell
      title={
        <>
          Bonjour {currentName.split(" ")[0]}{" "}
          <FontAwesomeIcon icon={faHand} aria-hidden="true" />
        </>
      }
      menu={passengerMenu}
    >
      <div className="metrics">
        <div className="metric">
          <span>Mes réservations</span>
          <strong>{mine.length}</strong>
        </div>
        <div className="metric">
          <span>À venir</span>
          <strong>{upcoming.length}</strong>
        </div>
        <div className="metric">
          <span>Trajets terminés</span>
          <strong>{mine.filter((r) => r.status === "Terminée").length}</strong>
        </div>
        <div className="metric">
          <span>Rôle</span>
          <strong style={{ fontSize: 18 }}>Passager</strong>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>Mes prochaines réservations</h2>
          <Button to="/recherche" className="btn-small">
            Trouver un trajet
          </Button>
        </div>
        <div className="list">
          {privateLoading ? (
            <p role="status">Chargement des réservations…</p>
          ) : upcoming.length ? (
            upcoming.map((r) => {
              const t = r.trip || trips.find((x) => x.id === r.tripId);
              return t ? (
                <div key={r.id}>
                  <TripCard trip={t} showAction={false} />
                  <p className="helper">
                    {r.seats} place(s) · Référence {r.reference}
                  </p>
                </div>
              ) : null;
            })
          ) : (
            <Empty
              title="Aucune réservation à venir"
              description="Recherchez un trajet pour rejoindre la communauté."
              action={<Button to="/recherche">Rechercher un trajet</Button>}
            />
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export function MyReservationsPage() {
  const { reservations, trips, cancelReservation, privateLoading, busy } =
    useApp();
  const mine = reservations;
  return (
    <DashboardShell title="Mes réservations" menu={passengerMenu}>
      <div className="panel">
        <div className="tabs">
          <span className="active">Toutes les réservations</span>
        </div>
        {privateLoading ? (
          <p role="status">Chargement des réservations…</p>
        ) : mine.length ? (
          <div className="list">
            {mine.map((r) => {
              const t = r.trip || trips.find((x) => x.id === r.tripId);
              return (
                <div className="trip-card" key={r.id}>
                  <div>
                    <div className="trip-route">
                      {t?.from || "—"} → {t?.to || "—"}
                    </div>
                    <div className="trip-meta">
                      <span>{t?.date}</span>
                      <span>{r.seats} place(s)</span>
                      <span>Réf. {r.reference}</span>
                    </div>
                    <Badge
                      type={
                        r.status === "Confirmée"
                          ? "success"
                          : r.status === "Annulée"
                            ? "error"
                            : "lime"
                      }
                    >
                      {r.status}
                    </Badge>
                  </div>
                  {r.status === "Confirmée" && (
                    <Button
                      variant="secondary"
                      className="btn-small"
                      disabled={busy}
                      onClick={async () => {
                        if (window.confirm("Annuler cette réservation ?"))
                          await cancelReservation(r.id);
                      }}
                    >
                      Annuler
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <Empty
            title="Aucune réservation"
            description="Vos réservations apparaîtront ici."
            action={<Button to="/recherche">Trouver un trajet</Button>}
          />
        )}
      </div>
    </DashboardShell>
  );
}

export function PassengerHistoryPage() {
  const { reservations, trips, privateLoading } = useApp();
  const mine = reservations.filter((r) =>
    ["Terminée", "Annulée"].includes(r.status),
  );
  return (
    <DashboardShell title="Historique des réservations" menu={passengerMenu}>
      <div className="panel">
        {privateLoading ? (
          <p role="status">Chargement de l’historique…</p>
        ) : mine.length ? (
          <div className="list">
            {mine.map((r) => {
              const t = r.trip || trips.find((x) => x.id === r.tripId);
              return (
                <div className="trip-card" key={r.id}>
                  <div>
                    <div className="trip-route">
                      {t?.from} → {t?.to}
                    </div>
                    <div className="trip-meta">
                      {t?.date} · {r.seats} place(s)
                    </div>
                  </div>
                  <Badge type={r.status === "Terminée" ? "success" : "error"}>
                    {r.status}
                  </Badge>
                </div>
              );
            })}
          </div>
        ) : (
          <Empty
            title="Historique vide"
            description="Les trajets terminés ou annulés apparaîtront ici."
          />
        )}
      </div>
    </DashboardShell>
  );
}

export function DriverDashboard() {
  const { driverTrips, currentName, receivedReservations, privateLoading } =
    useApp();
  const mine = driverTrips;
  const received = receivedReservations.filter((r) => r.status === "Confirmée");
  return (
    <DashboardShell
      title={`Espace Conducteur · ${currentName.split(" ")[0]}`}
      menu={driverMenu}
    >
      <div className="metrics">
        <div className="metric">
          <span>Mes trajets</span>
          <strong>{mine.length}</strong>
        </div>
        <div className="metric">
          <span>À venir</span>
          <strong>{mine.filter((t) => t.status === "À venir").length}</strong>
        </div>
        <div className="metric">
          <span>Places disponibles</span>
          <strong>{mine.reduce((n, t) => n + t.seatsAvailable, 0)}</strong>
        </div>
        <div className="metric">
          <span>Réservations confirmées</span>
          <strong>{received.length}</strong>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>Mes trajets récents</h2>
          <Button to="/publier-trajet">
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" /> Publier un
            trajet
          </Button>
        </div>
        {privateLoading ? (
          <p role="status">Chargement de vos trajets…</p>
        ) : (
          <div className="list">
            {mine.length ? (
              mine.slice(0, 3).map((t) => <TripCard key={t.id} trip={t} />)
            ) : (
              <Empty
                title="Vous n’avez pas encore publié de trajet"
                description="Proposez vos places à la communauté CMC."
                action={
                  <Button to="/publier-trajet">
                    Publier mon premier trajet
                  </Button>
                }
              />
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

export function PublishTripPage() {
  const { addTrip, role, busy } = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  if (role !== "Conducteur")
    return (
      <Empty
        title="Accès réservé"
        description="Seul un compte Conducteur peut publier un trajet."
        action={<Button to="/connexion">Se connecter</Button>}
      />
    );
  const submit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    setError("");
    try {
      await addTrip({
        ...d,
        seatsTotal: Number(d.seatsTotal),
        price: Number(d.price || 0),
      });
      navigate("/mes-trajets");
    } catch (err) {
      setError(getApiError(err));
    }
  };
  return (
    <DashboardShell title="Publier un trajet" menu={driverMenu}>
      <div className="form-card" style={{ maxWidth: 760 }}>
        <h2>Proposez un nouveau trajet.</h2>
        <p>Renseignez les informations utiles aux passagers de la CMC.</p>
        <form className="form-stack" onSubmit={submit}>
          <div className="form-grid">
            <Field
              label="Ville de départ"
              name="from"
              required
              placeholder="Ex. Rabat"
            />
            <Field
              label="Adresse de départ"
              name="fromAddress"
              required
              placeholder="Ex. Gare Rabat-Agdal"
            />
            <Field
              label="Destination"
              name="to"
              required
              defaultValue="CMC Tamesna"
            />
            <Field
              label="Adresse d’arrivée"
              name="toAddress"
              required
              defaultValue="Entrée principale CMC"
            />
            <Field label="Date" name="date" type="date" required />
            <Field label="Heure" name="time" type="time" required />
            <Field
              label="Nombre de places"
              name="seatsTotal"
              type="number"
              min="1"
              max="8"
              required
              defaultValue="3"
            />
            <Field
              label="Prix indicatif par place (MAD)"
              name="price"
              type="number"
              min="0"
              defaultValue="0"
            />
          </div>
          <Field label="Description" name="description" />
          <p className="helper">
            Les informations seront enregistrées dans Drive2CMC. Le paiement
            n’est pas intégré.
          </p>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Publication…" : "Publier le trajet"}
          </Button>
        </form>
      </div>
    </DashboardShell>
  );
}

export function MyTripsPage() {
  const { driverTrips, toggleTrip, privateLoading, busy } = useApp();
  const mine = driverTrips;
  return (
    <DashboardShell title="Mes trajets" menu={driverMenu}>
      <div className="panel">
        <div className="panel-head">
          <h2>Trajets publiés</h2>
          <Button to="/publier-trajet">
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" /> Nouveau trajet
          </Button>
        </div>
        {privateLoading ? (
          <p role="status">Chargement de vos trajets…</p>
        ) : mine.length ? (
          <div className="list">
            {mine.map((t) => (
              <div key={t.id}>
                <TripCard trip={t} />
                <div className="inline-actions" style={{ marginTop: 8 }}>
                  <Badge type={t.status === "Annulé" ? "error" : "success"}>
                    {t.status}
                  </Badge>
                  {t.status !== "Annulé" && (
                    <button
                      className="link-btn"
                      disabled={busy}
                      onClick={() => toggleTrip(t.id)}
                    >
                      Annuler le trajet
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="Aucun trajet publié"
            description="Vos trajets apparaîtront ici."
            action={<Button to="/publier-trajet">Publier un trajet</Button>}
          />
        )}
      </div>
    </DashboardShell>
  );
}

export function DriverReservationsPage() {
  const { receivedReservations, privateLoading } = useApp();
  const received = receivedReservations;
  return (
    <DashboardShell title="Réservations reçues" menu={driverMenu}>
      <div className="panel">
        <p className="helper">
          Les réservations sont confirmées automatiquement par le système. Le
          conducteur ne doit pas les accepter ou les refuser.
        </p>
        {privateLoading ? (
          <p role="status">Chargement des réservations…</p>
        ) : received.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Passager</th>
                  <th>Trajet</th>
                  <th>Places</th>
                  <th>Référence</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {received.map((r) => (
                  <tr key={r.id}>
                    <td>{r.passenger}</td>
                    <td>
                      {r.trip?.from} → {r.trip?.to}
                    </td>
                    <td>{r.seats}</td>
                    <td>{r.reference}</td>
                    <td>
                      <Badge
                        type={r.status === "Confirmée" ? "success" : "error"}
                      >
                        {r.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Aucune réservation reçue"
            description="Les réservations pour vos trajets apparaîtront ici."
          />
        )}
      </div>
    </DashboardShell>
  );
}

export function DriverHistoryPage() {
  const { driverTrips, privateLoading } = useApp();
  const mine = driverTrips.filter((t) =>
    ["Terminé", "Annulé"].includes(t.status),
  );
  return (
    <DashboardShell title="Historique des trajets" menu={driverMenu}>
      <div className="panel">
        {privateLoading ? (
          <p role="status">Chargement de l’historique…</p>
        ) : mine.length ? (
          <div className="list">
            {mine.map((t) => (
              <TripCard key={t.id} trip={t} showAction={false} />
            ))}
          </div>
        ) : (
          <Empty
            title="Aucun trajet passé"
            description="Vos trajets terminés ou annulés apparaîtront ici."
          />
        )}
      </div>
    </DashboardShell>
  );
}

export function ProfilePage() {
  const { user, updateProfile, busy } = useApp();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  if (!user)
    return (
      <Empty
        title="Connexion nécessaire"
        description="Connectez-vous pour accéder à votre profil."
        action={<Button to="/connexion">Connexion</Button>}
      />
    );
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await updateProfile(Object.fromEntries(new FormData(e.currentTarget)));
      setMessage("Profil mis à jour.");
    } catch (err) {
      setError(getApiError(err));
    }
  };
  return (
    <div className="form-card">
      <div className="profile-head">
        <span className="avatar big">
          {user.name
            .split(" ")
            .map((x) => x[0])
            .join("")
            .slice(0, 2)}
        </span>
        <div>
          <h2>{user.name}</h2>
          <p>{user.role} · Compte Drive2CMC</p>
        </div>
      </div>
      <hr />
      <form className="form-stack" onSubmit={submit}>
        <Field
          label="Nom complet"
          name="name"
          defaultValue={user.name}
          required
        />
        <Field
          label="E-mail"
          name="email"
          type="email"
          defaultValue={user.email}
          readOnly
        />
        <Field label="Téléphone" name="phone" defaultValue={user.phone || ""} />
        <Field
          label="Rôle"
          name="roleDisplay"
          defaultValue={user.role}
          disabled
        />
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <Button type="submit" disabled={busy}>
          {busy ? "Enregistrement…" : "Enregistrer les modifications"}
        </Button>
      </form>
      {message && <div className="form-success">{message}</div>}
    </div>
  );
}

export function ReviewsPage() {
  const { reservations, trips, currentName, reviews, addReview } = useApp();
  const eligible = reservations.filter(
    (r) =>
      r.passenger === currentName &&
      r.status === "Terminée" &&
      !reviews.some((x) => x.tripId === r.tripId && x.author === currentName),
  );
  const submit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    addReview({
      tripId: d.tripId,
      rating: Number(d.rating),
      comment: d.comment,
    });
  };
  return (
    <DashboardShell title="Avis et évaluations" menu={passengerMenu}>
      <div className="panel">
        <h2>Donner un avis</h2>
        {eligible.length ? (
          <form className="form-stack" onSubmit={submit}>
            <div className="field">
              <label htmlFor="review-trip">Trajet terminé</label>
              <select id="review-trip" name="tripId">
                {eligible.map((r) => {
                  const t = trips.find((x) => x.id === r.tripId);
                  return (
                    <option key={r.id} value={r.tripId}>
                      {t?.from} → {t?.to} · {t?.date}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="field">
              <label htmlFor="rating">Note</label>
              <select id="rating" name="rating" defaultValue="5">
                <option value="5">5 étoiles</option>
                <option value="4">4 étoiles</option>
                <option value="3">3 étoiles</option>
                <option value="2">2 étoiles</option>
                <option value="1">1 étoile</option>
              </select>
            </div>
            <Field label="Votre commentaire" name="comment">
              <textarea id="comment" name="comment" required />
            </Field>
            <Button type="submit">Publier l’avis</Button>
          </form>
        ) : (
          <Empty
            title="Aucun avis à rédiger"
            description="Un avis est possible uniquement après un trajet terminé auquel vous avez participé."
          />
        )}
      </div>
      <div className="panel">
        <h2>Mes avis</h2>
        {reviews.filter((r) => r.author === currentName).length ? (
          reviews
            .filter((r) => r.author === currentName)
            .map((r, i) => (
              <div className="review-row" key={i}>
                <span className="avatar">
                  {currentName
                    .split(" ")
                    .map((x) => x[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div>
                  <b>{currentName}</b>
                  <div className="stars">
                    {Array.from({ length: r.rating }, (_, i) => (
                      <FontAwesomeIcon
                        key={`star-${i}`}
                        icon={faStar}
                        aria-hidden="true"
                      />
                    ))}
                    {"☆".repeat(5 - r.rating)}
                  </div>
                  <p>{r.comment}</p>
                </div>
              </div>
            ))
        ) : (
          <p className="helper">Vous n’avez pas encore publié d’avis.</p>
        )}
      </div>
    </DashboardShell>
  );
}

export function NotificationsPage() {
  const { reservations } = useApp();
  return (
    <>
      <PageTitle
        title="Notifications"
        description="Aucune notification push ou aucun envoi externe n’est activé dans cette version."
      />
      <div className="panel">
        {reservations.length ? (
          reservations.map((r) => (
            <div className="trip-card" key={r.id}>
              <div>
                <b>Réservation {r.status.toLowerCase()}</b>
                <div className="trip-meta">
                  {r.passenger} · {r.seats} place(s) · {r.reference}
                </div>
              </div>
              <Badge>Simulation</Badge>
            </div>
          ))
        ) : (
          <Empty
            title="Tout est calme"
            description="Les confirmations de réservation simulées apparaîtront ici."
          />
        )}
      </div>
    </>
  );
}

export function SupportPage() {
  const { user, notify } = useApp();
  return (
    <div className="form-card">
      <div className="eyebrow-dark">Besoin d’aide ?</div>
      <h1>Contact & assistance.</h1>
      <p>
        Ce formulaire montre l’interface seulement. Aucun message n’est envoyé.
      </p>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          notify(
            "Aucun message envoyé : formulaire de démonstration uniquement.",
          );
        }}
      >
        <Field
          label="Nom"
          name="name"
          defaultValue={user?.name || ""}
          required
        />
        <Field
          label="E-mail"
          name="email"
          type="email"
          defaultValue={user?.email || ""}
          required
        />
        <Field label="Sujet" name="topic">
          <select id="topic" name="topic">
            <option>Question sur un trajet</option>
            <option>Compte et vérification</option>
            <option>Autre demande</option>
          </select>
        </Field>
        <Field label="Votre message" name="message">
          <textarea id="message" name="message" required />
        </Field>
        <Button type="submit">Prévisualiser le message</Button>
      </form>
    </div>
  );
}
