import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { Button, Empty, Field, PageTitle, Badge } from "../components/UI";
import { TripCard } from "../components/TripCard";
import { api, getApiError } from "../api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faCarSide,
  faCircleCheck,
  faArrowRight,
  faArrowUpRightFromSquare,
  faStar,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";

export function HomePage() {
  const { search, searchTrips, trips, tripsLoading } = useApp();
  const navigate = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await searchTrips({ ...d, seats: Number(d.seats || 1) });
      navigate("/recherche");
    } catch {}
  };
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <img
            className="hero-logo"
            src="/assets/branding/logo/logo-complet.png"
            alt="Drive2CMC"
          />
          <div className="eyebrow">La communauté CMC en mouvement</div>
          <h1>Le trajet est meilleur à plusieurs.</h1>
          <p>
            Partagez vos déplacements entre étudiants et collaborateurs de la
            même communauté CMC. Trouvez un trajet ou proposez vos places en
            quelques étapes.
          </p>
          <div className="hero-actions">
            <Button to="/recherche" variant="dark">
              <>
                Trouver un trajet{" "}
                <FontAwesomeIcon
                  icon={faArrowRight}
                  aria-hidden="true"
                  style={{ fontSize: 15 }}
                />
              </>
            </Button>
            <Button to="/inscription" variant="secondary">
              Rejoindre Drive2CMC
            </Button>
          </div>
        </div>
        <div className="hero-art">
          <span className="art-label">CMC · MOBILITÉ PARTAGÉE</span>
          <span className="sun" />
          <div className="road" />
          <div className="car" />
        </div>
      </section>
      <form className="searchbar" onSubmit={submit}>
        <Field
          label="Départ"
          name="from"
          defaultValue={search.from}
          placeholder="Ex. Rabat"
        />
        <Field
          label="Destination"
          name="to"
          defaultValue={search.to}
          placeholder="Ex. CMC Tamesna"
        />
        <Field
          label="Date"
          name="date"
          type="date"
          defaultValue={search.date}
        />
        <Field
          label="Places"
          name="seats"
          type="number"
          min="1"
          max="8"
          defaultValue={search.seats}
        />
        <Button type="submit" disabled={tripsLoading}>
          {tripsLoading ? (
            "Recherche…"
          ) : (
            <>
              Rechercher{" "}
              <FontAwesomeIcon
                icon={faArrowRight}
                aria-hidden="true"
                style={{ fontSize: 15 }}
              />
            </>
          )}
        </Button>
      </form>
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow-dark">Simple et pratique</div>
            <h2>Le covoiturage pensé pour la CMC.</h2>
          </div>
          <p>
            Une plateforme réservée à la communauté de votre établissement pour
            organiser les déplacements du quotidien.
          </p>
        </div>
        <div className="benefits">
          <article className="benefit">
            <div className="benefit-icon">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                aria-hidden="true"
                style={{ fontSize: 22 }}
              />
            </div>
            <h3>Trouvez un trajet</h3>
            <p>Recherchez par départ, destination, date et nombre de places.</p>
          </article>
          <article className="benefit">
            <div className="benefit-icon">
              <FontAwesomeIcon
                icon={faCarSide}
                aria-hidden="true"
                style={{ fontSize: 22 }}
              />
            </div>
            <h3>Proposez vos places</h3>
            <p>
              Publiez un trajet et partagez les informations utiles avec les
              passagers.
            </p>
          </article>
          <article className="benefit">
            <div className="benefit-icon">
              <FontAwesomeIcon
                icon={faCircleCheck}
                aria-hidden="true"
                style={{ fontSize: 22 }}
              />
            </div>
            <h3>Réservation automatique</h3>
            <p>
              La réservation est confirmée automatiquement si le nombre de
              places est suffisant.
            </p>
          </article>
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow-dark">Trajets disponibles</div>
            <h2>Des trajets près de vous.</h2>
          </div>
          <Button to="/recherche" variant="secondary">
            Voir tous les trajets
          </Button>
        </div>
        {tripsLoading ? (
          <p role="status">Chargement des trajets…</p>
        ) : (
          <div className="list">
            {trips.slice(0, 2).map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        )}
      </section>
      <section className="stats">
        <div className="stat">
          <strong>1</strong>
          <span>communauté CMC</span>
        </div>
        <div className="stat">
          <strong>3</strong>
          <span>rôles distincts</span>
        </div>
        <div className="stat">
          <strong>0</strong>
          <span>paiement en ligne dans la démo</span>
        </div>
        <div className="stat">
          <strong>
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              aria-hidden="true"
            />
          </strong>
          <span>trajets partagés</span>
        </div>
      </section>
    </>
  );
}

export function LoginPage() {
  const { login, busy } = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const d = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const account = await login(d);
      navigate(
        account.role === "Conducteur"
          ? "/conducteur"
          : account.role === "Administrateur"
            ? "/admin"
            : "/passager",
      );
    } catch (err) {
      setError(getApiError(err));
    }
  };
  return (
    <div className="form-card">
      <img
        className="auth-logo"
        src="/assets/branding/logo/logo-complet.png"
        alt="Drive2CMC"
      />
      <div className="eyebrow-dark">Bienvenue sur Drive2CMC</div>
      <h1>Connexion.</h1>
      <p>Connectez-vous à votre espace Drive2CMC.</p>
      <form className="form-stack" onSubmit={submit}>
        <Field
          label="E-mail institutionnel"
          name="email"
          type="email"
          required
          placeholder="nom@exemple.ma"
        />
        <Field
          label="Mot de passe"
          name="password"
          type="password"
          required
          placeholder="Votre mot de passe"
        />
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <Button type="submit" variant="dark" disabled={busy}>
          {busy ? "Connexion…" : "Se connecter"}
        </Button>
      </form>
      <div className="form-actions">
        <Link to="/mot-de-passe-oublie" className="route-link">
          Mot de passe oublié ?
        </Link>
        <span className="helper">
          Pas de compte ?{" "}
          <Link to="/inscription" className="route-link">
            S’inscrire
          </Link>
        </span>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, busy } = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    setError("");
    if (d.password !== d.password2) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (d.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    try {
      await register({
        name: `${d.firstName} ${d.lastName}`.trim(),
        email: d.email,
        phone: d.phone,
        password: d.password,
        password_confirmation: d.password2,
        role: d.role,
      });
      navigate("/verification");
    } catch (err) {
      setError(getApiError(err));
    }
  };
  return (
    <div className="form-card">
      <img
        className="auth-logo"
        src="/assets/branding/logo/logo-complet.png"
        alt="Drive2CMC"
      />
      <div className="eyebrow-dark">Créer un compte membre</div>
      <h1>Rejoignez Drive2CMC.</h1>
      <p>
        L’inscription publique est disponible pour les Conducteurs et les
        Passagers. Les comptes Administrateur sont créés par l’institution.
      </p>
      <form className="form-stack" onSubmit={submit}>
        <div className="form-grid">
          <Field label="Prénom" name="firstName" required />
          <Field label="Nom" name="lastName" required />
          <Field
            label="E-mail institutionnel"
            name="email"
            type="email"
            required
            placeholder="Votre e-mail CMC"
          />
          <Field label="Téléphone" name="phone" type="tel" required />
        </div>
        <div className="field">
          <label>Choisissez votre rôle</label>
          <div className="role-options">
            <label className="role-option">
              <input type="radio" name="role" value="Passager" defaultChecked />
              <span>
                <strong>Passager</strong>
                <small>Je cherche des trajets.</small>
              </span>
            </label>
            <label className="role-option">
              <input type="radio" name="role" value="Conducteur" />
              <span>
                <strong>Conducteur</strong>
                <small>Je propose des places.</small>
              </span>
            </label>
          </div>
        </div>
        <div className="form-grid">
          <Field
            label="Mot de passe"
            name="password"
            type="password"
            minLength="8"
            required
          />
          <Field
            label="Confirmer le mot de passe"
            name="password2"
            type="password"
            minLength="8"
            required
          />
        </div>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <p className="helper">
          La vérification de l’e-mail institutionnel est obligatoire. Le domaine
          autorisé est configuré par l’établissement.
        </p>
        <Button type="submit" disabled={busy}>
          {busy ? (
            "Création…"
          ) : (
            <>
              Créer mon compte{" "}
              <FontAwesomeIcon
                icon={faArrowRight}
                aria-hidden="true"
                style={{ fontSize: 15 }}
              />
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

export function VerifyPage() {
  const { verify, resendCode, pendingUser, busy } = useApp();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await verify(code);
      navigate("/connexion");
    } catch (err) {
      setError(getApiError(err));
    }
  };
  return (
    <div className="form-card">
      <div className="eyebrow-dark">Vérification e-mail</div>
      <h1>Confirmez votre adresse.</h1>
      <p>
        Un code à six chiffres a été envoyé à l’adresse utilisée lors de votre
        inscription.
      </p>
      {pendingUser?.email ? (
        <form className="form-stack" onSubmit={submit}>
          <div className="field">
            <label htmlFor="otp-code">Code de vérification</label>
            <input
              id="otp-code"
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              maxLength="6"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
            />
          </div>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <div className="form-actions">
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={async () => {
                setError("");
                try {
                  await resendCode();
                } catch (err) {
                  setError(getApiError(err));
                }
              }}
            >
              Renvoyer le code
            </Button>
            <Button type="submit" disabled={busy || code.length !== 6}>
              {busy ? "Vérification…" : "Vérifier"}
            </Button>
          </div>
        </form>
      ) : (
        <Empty
          title="Aucune inscription en attente"
          description="Créez un compte avant de vérifier votre e-mail."
          action={<Button to="/inscription">Créer un compte</Button>}
        />
      )}
      <p className="helper">
        Compte en attente : {pendingUser?.email || "—"}. Après vérification,
        connectez-vous avec votre mot de passe.
      </p>
    </div>
  );
}

export function ForgotPage() {
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { busy } = useApp();
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/forgot-password", {
        email: new FormData(e.currentTarget).get("email"),
      });
      setMessage(data.message || "Si le compte existe, un lien a été envoyé.");
      setSent(true);
    } catch (err) {
      setError(getApiError(err));
    }
  };
  return (
    <div className="form-card">
      <div className="eyebrow-dark">Récupération</div>
      <h1>Mot de passe oublié ?</h1>
      <p>Entrez votre adresse e-mail institutionnelle.</p>
      {sent ? (
        <div className="notice success">{message}</div>
      ) : (
        <form className="form-stack" onSubmit={submit}>
          <Field
            label="E-mail institutionnel"
            name="email"
            type="email"
            required
          />
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <Button type="submit" disabled={busy}>
            Envoyer la demande
          </Button>
        </form>
      )}
      <div className="form-actions">
        <Link to="/connexion" className="route-link">
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
}

export function SearchPage() {
  const { search, setSearch, searchTrips, trips, tripsLoading } = useApp();
  const [filters, setFilters] = useState(search);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    const next = { ...d, seats: Number(d.seats || 1) };
    setFilters(next);
    setSearch(next);
    setError("");
    try {
      await searchTrips(next);
    } catch (err) {
      setError(getApiError(err));
    }
  };
  const clear = async () => {
    const reset = { from: "", to: "", date: "", seats: 1 };
    setFilters(reset);
    setSearch(reset);
    setError("");
    try {
      await searchTrips(reset);
    } catch (err) {
      setError(getApiError(err));
    }
  };
  return (
    <>
      <PageTitle
        eyebrow="Recherche de trajets"
        title="Trouvez votre prochain trajet."
        description="Filtrez les trajets disponibles selon vos besoins."
      />
      <form
        className="filter-row"
        key={JSON.stringify(filters)}
        onSubmit={submit}
      >
        <Field label="Départ" name="from" defaultValue={filters.from} />
        <Field label="Destination" name="to" defaultValue={filters.to} />
        <Field
          label="Date"
          name="date"
          type="date"
          defaultValue={filters.date}
        />
        <Field
          label="Places"
          name="seats"
          type="number"
          min="1"
          max="8"
          defaultValue={filters.seats}
        />
        <Button type="submit" disabled={tripsLoading}>
          {tripsLoading ? "Recherche…" : "Filtrer"}
        </Button>
      </form>
      <div className="panel-head">
        <h2>
          {tripsLoading ? "Recherche…" : `${trips.length} trajet(s) trouvé(s)`}
        </h2>
        <button className="link-btn" disabled={tripsLoading} onClick={clear}>
          Effacer les filtres
        </button>
      </div>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="list">
        {trips.map((t) => (
          <TripCard key={t.id} trip={t} />
        ))}
      </div>
      {!tripsLoading && !trips.length && (
        <Empty
          icon={
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              aria-hidden="true"
              style={{ fontSize: 32 }}
            />
          }
          title="Aucun trajet disponible"
          description="Essayez une autre date, un autre itinéraire ou réduisez le nombre de places."
        />
      )}
    </>
  );
}

export function TripDetailsPage() {
  const { id } = useParams();
  const { tripById, loadTrip, role, user, reserve, busy } = useApp();
  const t = tripById(id);
  const [seats, setSeats] = useState(1);
  const [error, setError] = useState("");
  const [detailLoading, setDetailLoading] = useState(!t);
  const navigate = useNavigate();
  useEffect(() => {
    if (!tripById(id)) {
      setDetailLoading(true);
      loadTrip(id).finally(() => setDetailLoading(false));
    }
  }, [id, tripById, loadTrip]);
  if (!t)
    return (
      <Empty
        title={detailLoading ? "Chargement du trajet…" : "Trajet introuvable"}
        description={
          detailLoading
            ? "Récupération des informations depuis Drive2CMC."
            : "Ce trajet est introuvable ou n’est plus accessible."
        }
        action={<Button to="/recherche">Retour à la recherche</Button>}
      />
    );
  const book = async () => {
    setError("");
    if (!user) {
      navigate("/connexion");
      return;
    }
    if (role !== "Passager") {
      setError("La réservation est réservée au rôle Passager.");
      return;
    }
    if (
      window.confirm(`Confirmer ${seats} place(s) pour ${t.from} → ${t.to} ?`)
    ) {
      if (await reserve(t.id, seats)) navigate("/reservation-confirmee");
    }
  };
  return (
    <>
      <PageTitle
        eyebrow="Détail du trajet"
        title={`${t.from} → ${t.to}`}
        description="Vérifiez les informations avant de réserver."
        action={<Badge type="success">{t.status}</Badge>}
      />
      <div className="two-col">
        <div className="panel">
          <h2>Informations du trajet</h2>
          <div className="kv">
            <span>Conducteur</span>
            <b>{t.driver}</b>
            {t.rating && (
              <>
                <span>Note</span>
                <b>
                  <FontAwesomeIcon icon={faStar} aria-hidden="true" />{" "}
                  {t.rating}
                </b>
              </>
            )}
            <span>Départ</span>
            <b>{t.fromAddress}</b>
            <span>Destination</span>
            <b>{t.toAddress}</b>
            <span>Date</span>
            <b>{new Date(`${t.date}T12:00:00`).toLocaleDateString("fr-FR")}</b>
            <span>Heure</span>
            <b>{t.time}</b>
            <span>Places restantes</span>
            <b>
              {t.seatsAvailable} / {t.seatsTotal}
            </b>
            <span>Prix indicatif</span>
            <b>{t.price} MAD / place</b>
          </div>
          <hr />
          <p>{t.description}</p>
        </div>
        <div className="panel">
          <h2>Réserver des places</h2>
          <div className="field">
            <label htmlFor="seat-count">Nombre de places</label>
            <select
              id="seat-count"
              value={Math.min(seats, Math.max(t.seatsAvailable, 1))}
              onChange={(e) => setSeats(Number(e.target.value))}
            >
              {Array.from({ length: Math.max(1, t.seatsAvailable) }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </div>
          <div className="panel-head" style={{ marginTop: 20 }}>
            <b>Total indicatif</b>
            <strong>{t.price * seats} MAD</strong>
          </div>
          <div className="notice">
            La réservation est confirmée automatiquement si les places sont
            suffisantes. Aucun paiement n’est demandé.
          </div>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <div className="form-actions">
            <Button variant="secondary" to="/recherche">
              Retour
            </Button>
            <Button
              disabled={!t.seatsAvailable || t.status !== "À venir" || busy}
              onClick={book}
            >
              {busy ? "Réservation…" : "Confirmer la réservation"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export function BookingSuccessPage() {
  const { latestReservation, tripById } = useApp();
  const r = latestReservation;
  const t = r && (r.trip || tripById(r.tripId));
  return (
    <div className="form-card">
      <div className="eyebrow-dark">Réservation confirmée</div>
      <h1>C’est réservé !</h1>
      <p>Votre réservation a été confirmée automatiquement.</p>
      {r && t ? (
        <div className="panel">
          <Badge type="success">{r.status}</Badge>
          <h2>
            {t.from} → {t.to}
          </h2>
          <p>
            {r.seats} place(s) · {t.date} · {t.time}
          </p>
          <p>
            Référence : <b>{r.reference}</b>
          </p>
          <strong>{r.totalPrice || r.seats * t.price} MAD</strong>
        </div>
      ) : (
        <Empty
          title="Aucune réservation récente"
          description="Cette page confirme la dernière réservation de cette session."
        />
      )}
      <div className="form-actions">
        <Button to="/mes-reservations">Mes réservations</Button>
        <Button to="/recherche" variant="secondary">
          Trouver un autre trajet
        </Button>
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <>
      <div className="panel" style={{ padding: 38, background: "var(--lime)" }}>
        <div className="eyebrow">Drive2CMC · Projet académique</div>
        <h1
          style={{
            fontSize: "clamp(40px,6vw,70px)",
            lineHeight: 1,
            letterSpacing: "-.06em",
            maxWidth: 800,
          }}
        >
          Share the ride, share the journey.
        </h1>
        <p style={{ maxWidth: 650, lineHeight: 1.65 }}>
          Drive2CMC met en relation conducteurs et passagers appartenant à la
          même communauté CMC. L’objectif : faciliter les trajets partagés grâce
          à des réservations automatiquement confirmées lorsque les places sont
          disponibles.
        </p>
      </div>
      <section className="section">
        <div className="benefits">
          <article className="benefit">
            <div className="benefit-icon">
              <FontAwesomeIcon
                icon={faUsers}
                aria-hidden="true"
                style={{ fontSize: 22 }}
              />
            </div>
            <h3>Un rôle par compte</h3>
            <p>
              Conducteur, Passager ou Administrateur géré par l’institution.
            </p>
          </article>
          <article className="benefit">
            <div className="benefit-icon">
              <FontAwesomeIcon
                icon={faCircleCheck}
                aria-hidden="true"
                style={{ fontSize: 22 }}
              />
            </div>
            <h3>E-mail institutionnel vérifié</h3>
            <p>La vérification est requise avant l’accès à l’application.</p>
          </article>
          <article className="benefit">
            <div className="benefit-icon">
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                aria-hidden="true"
                style={{ fontSize: 22 }}
              />
            </div>
            <h3>Réservation automatique</h3>
            <p>
              Les places sont attribuées immédiatement si la capacité le permet.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
