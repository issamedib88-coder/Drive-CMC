import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleNotch } from "@fortawesome/free-solid-svg-icons";

export function Button({
  children,
  to,
  variant = "primary",
  className = "",
  ...props
}) {
  const cls = `btn btn-${variant} ${className}`.trim();
  return to ? (
    <Link className={cls} to={to} {...props}>
      {children}
    </Link>
  ) : (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}

export function PageTitle({
  eyebrow = "Drive2CMC",
  title,
  description,
  action,
}) {
  return (
    <div className="page-title">
      <div>
        <div className="eyebrow-dark">{eyebrow}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required = false,
  placeholder,
  min,
  max,
  step,
  children,
  ...props
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children || (
        <input
          id={name}
          name={name}
          type={type}
          defaultValue={defaultValue}
          required={required}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          {...props}
        />
      )}
    </div>
  );
}

export function Badge({ children, type = "lime" }) {
  return <span className={`badge ${type}`}>{children}</span>;
}

export function Empty({ icon = <FontAwesomeIcon icon={faCircleNotch} aria-hidden="true" />, title, description, action }) {
  return (
    <div className="empty">
      <div className="emoji">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function DemoNotice() {
  return (
    <div className="notice form-note">
      Prototype académique : les données sont fictives et enregistrées
      localement dans ce navigateur. Aucun e-mail, paiement ou message réel
      n’est envoyé.
    </div>
  );
}
