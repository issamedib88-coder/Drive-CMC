import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useApp } from "../context/AppContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faMagnifyingGlass, faTableColumns, faUser, faRightFromBracket, faBars, faXmark } from "@fortawesome/free-solid-svg-icons";

export function Header() {
  const [open, setOpen] = useState(false);
  const { user, role, logout, apiError, busy } = useApp();
  const navigate = useNavigate();
  const dashboard =
    role === "Conducteur"
      ? "/conducteur"
      : role === "Administrateur"
        ? "/admin"
        : "/passager";
  const nav = [
    { to: "/", label: "Accueil" },
    { to: "/recherche", label: "Trouver un trajet" },
    { to: "/a-propos", label: "À propos" },
  ];
  return (
    <>
      <div className="topbar">
        <div className="wrap top-inner">
          <Link to="/" className="brand">
            <img className="brand-logo" src="/assets/branding/logo/logo-complet-small.png" alt="Drive2CMC — accueil" />
          </Link>
          <nav className={`nav ${open ? "open" : ""}`} id="main-nav">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)}>
                {n.label}
              </NavLink>
            ))}
            {user && (
              <NavLink to={dashboard} onClick={() => setOpen(false)}>
                Mon espace
              </NavLink>
            )}
          </nav>
          <div className="nav-actions">
            {user ? (
              <>
                <button
                  className="btn btn-secondary btn-small"
                  onClick={() => navigate("/profil")}
                >
                  {user.name.split(" ")[0]}
                </button>
                <button
                  className="btn btn-dark btn-small"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" style={{ fontSize: 15 }} /> Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-secondary btn-small" to="/connexion">
                  Connexion
                </Link>
                <Link className="btn btn-primary btn-small" to="/inscription">
                  S’inscrire
                </Link>
              </>
            )}
          </div>
          <button
            className="menu-toggle"
            onClick={() => setOpen((v) => !v)}
            aria-label="Ouvrir le menu"
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} aria-hidden="true" style={{ fontSize: 20 }} />
          </button>
        </div>
      </div>
      <div className={`demo-banner ${apiError ? "api-offline" : ""}`} role={apiError ? "alert" : undefined}>
        {apiError ? <><b>Erreur API</b> · {apiError}</> : <><b>Drive2CMC</b> · API REST Laravel{busy ? " · Opération en cours…" : ""}</>}
      </div>
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <Link to="/" className="footer-brand" aria-label="Drive2CMC — accueil"><img src="/assets/branding/logo/logo-complet-fond-sombre.png" alt="Drive2CMC" style={{ width: 130, height: 30, objectFit: "contain" }} /></Link>
        <span>Share the ride, share the journey.</span>
        <span>Projet académique · CMC</span>
      </div>
    </footer>
  );
}

export function MobileNav() {
  const { user, role } = useApp();
  if (!user) return null;
  const dashboard =
    role === "Conducteur"
      ? "/conducteur"
      : role === "Administrateur"
        ? "/admin"
        : "/passager";
  return (
    <div className="mobile-bottom">
      <Link to="/" aria-label="Accueil">
        <FontAwesomeIcon icon={faHouse} aria-hidden="true" style={{ fontSize: 18 }} /><span>Accueil</span>
      </Link>
      <Link to="/recherche" aria-label="Recherche">
        <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" style={{ fontSize: 18 }} /><span>Recherche</span>
      </Link>
      <Link to={dashboard} aria-label="Espace">
        <FontAwesomeIcon icon={faTableColumns} aria-hidden="true" style={{ fontSize: 18 }} /><span>Espace</span>
      </Link>
      <Link to="/profil" aria-label="Profil">
        <FontAwesomeIcon icon={faUser} aria-hidden="true" style={{ fontSize: 18 }} /><span>Profil</span>
      </Link>
    </div>
  );
}

export function AppShell({ children }) {
  return (
    <>
      <Header />
      <main className="main">
        <div className="wrap">{children}</div>
      </main>
      <Footer />
      <MobileNav />
    </>
  );
}

export function ToastHost() {
  const { toast } = useApp();
  return toast ? (
    <div className={`toast ${toast.type}`} role="status">
      {toast.message}
    </div>
  ) : null;
}

export function DashboardShell({ title, menu, children }) {
  return (
    <>
      <div className="page-title">
        <div>
          <div className="eyebrow-dark">Espace Drive2CMC</div>
          <h1>{title}</h1>
        </div>
      </div>
      <div className="content-grid">
        <aside className="sidebar">
          <div className="sidebar-head">Navigation</div>
          {menu.map(([label, to, icon]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <FontAwesomeIcon icon={icon} aria-hidden="true" style={{ fontSize: 18 }} />
              {label}
            </NavLink>
          ))}
        </aside>
        <section className="dash-content">{children}</section>
      </div>
    </>
  );
}
