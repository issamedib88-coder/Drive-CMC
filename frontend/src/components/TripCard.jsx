import { Link } from "react-router-dom";
import { Badge } from "./UI";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faCalendarDays, faClock, faUser, faStar } from "@fortawesome/free-solid-svg-icons";

export function TripCard({ trip, showAction = true }) {
  return (
    <article className="trip-card">
      <div>
        <div className="inline-actions">
          <div className="trip-route">
            {trip.from} <span>→</span> {trip.to}
          </div>
          {trip.verified && <Badge type="success"><FontAwesomeIcon icon={faCircleCheck} aria-hidden="true"/> Vérifié</Badge>}
        </div>
        <div className="trip-meta">
          <span>
            <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true"/> {" "}
            {new Date(`${trip.date}T12:00:00`).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
          <span><FontAwesomeIcon icon={faClock} aria-hidden="true"/> {trip.time}</span>
          <span><FontAwesomeIcon icon={faUser} aria-hidden="true"/> {trip.seatsAvailable} place(s)</span>
        </div>
        <div className="driver-line">
          <span className="avatar">
            {trip.driver
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)}
          </span>
          <span>
            {trip.driver}{trip.rating ? <> · <FontAwesomeIcon icon={faStar} aria-hidden="true"/> {trip.rating}</> : ""}
          </span>
        </div>
      </div>
      <div className="trip-price">
        {trip.price} MAD<small>par place</small>
        {showAction && (
          <Link className="btn btn-primary btn-small" to={`/trajet/${trip.id}`}>
            Voir le trajet
          </Link>
        )}
      </div>
    </article>
  );
}
