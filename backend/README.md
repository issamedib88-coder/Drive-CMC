# Drive2CMC — Backend Laravel REST API

API JSON destinée au frontend React de Drive2CMC. Stack : Laravel 12, PHP 8.2+, MySQL, Laravel Sanctum.

## Fonctionnalités

- Authentification par e-mail/mot de passe et token Sanctum.
- Inscription publique Conducteur ou Passager uniquement.
- Vérification e-mail par code OTP à 6 chiffres (durée 10 minutes).
- Domaine institutionnel configurable : `CMC_ALLOWED_EMAIL_DOMAINS` (aucun domaine CMC n'est supposé).
- Rôles : `Administrateur`, `Conducteur`, `Passager`.
- CRUD essentiel des trajets, recherche/filtrage, gestion par conducteur.
- Réservation automatique et transaction SQL avec verrouillage (`lockForUpdate`) pour empêcher la sur-réservation.
- Annulation de réservation avec restitution des places.
- Avis autorisés uniquement après qu'un administrateur marque le trajet comme terminé.
- Tableau de bord et gestion des utilisateurs/trajets/réservations/avis côté administrateur.
- Mot de passe oublié/réinitialisation via le système Laravel.

## Installation Windows / XAMPP

Prérequis : PHP 8.2+, Composer, MySQL/MariaDB démarré dans XAMPP, extensions PHP `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `tokenizer`, `xml`, `ctype`, `json`.

1. Ouvrir ce dossier dans VS Code.
2. Copier `.env.example` vers `.env`.
3. Créer une base MySQL nommée `drive2cmc` dans phpMyAdmin.
4. Configurer `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` dans `.env`.
5. Demander à l'établissement son domaine exact, puis le placer dans `CMC_ALLOWED_EMAIL_DOMAINS`. Plusieurs domaines peuvent être séparés par des virgules.
6. Définir `ADMIN_EMAIL` et `ADMIN_PASSWORD` pour créer le compte administrateur initial. Ne jamais utiliser un mot de passe faible en production.
7. Configurer SMTP réel pour les codes OTP et les liens de réinitialisation. En développement, `MAIL_MAILER=log` écrit les messages dans `storage/logs/laravel.log`.
8. Dans le terminal :

```bash
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

API : `http://127.0.0.1:8000/api`.

## Connexion React

Dans le frontend Vite, définir `VITE_API_URL=http://127.0.0.1:8000/api`. Ajouter un client HTTP qui envoie `Accept: application/json`, `Content-Type: application/json` et `Authorization: Bearer <token>` pour les routes protégées. Le token est retourné par `POST /auth/login`.

Le frontend livré précédemment utilise encore son contexte `localStorage` de démonstration. Il faut remplacer progressivement les actions de démonstration par les appels API décrits ci-dessous pour activer la persistance serveur.

## Endpoints principaux

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Créer un compte Conducteur/Passager et envoyer OTP |
| POST | `/auth/verify-email` | Public | Vérifier `{email, code}` |
| POST | `/auth/resend-code` | Public | Renvoyer OTP |
| POST | `/auth/login` | Public | Connexion, retourne token + user |
| POST | `/auth/forgot-password` | Public | Envoyer lien de réinitialisation |
| POST | `/auth/reset-password` | Public | Réinitialiser le mot de passe |
| GET | `/auth/me` | Auth | Profil connecté |
| POST | `/auth/logout` | Auth | Révoquer le token courant |
| GET | `/trips` | Public | Rechercher trajets (`from`, `to`, `date`, `seats`) |
| GET | `/trips/{id}` | Public | Détail trajet |
| PUT | `/profile` | Auth | Modifier nom/téléphone |
| GET/POST | `/driver/trips` | Conducteur | Mes trajets / publier |
| PUT/PATCH | `/driver/trips/{id}` | Conducteur propriétaire | Modifier / annuler trajet |
| GET | `/driver/reservations` | Conducteur | Réservations reçues |
| POST | `/passenger/trips/{id}/reservations` | Passager | Réserver `{seats}` automatiquement |
| GET | `/passenger/reservations` | Passager | Mes réservations |
| PATCH | `/passenger/reservations/{id}/cancel` | Passager propriétaire | Annuler et libérer les places |
| GET/POST | `/passenger/reviews` | Passager | Mes avis / publier avis après trajet terminé |
| GET | `/admin/dashboard` | Admin | Statistiques |
| GET/PATCH | `/admin/users` | Admin | Liste / désactivation utilisateur |
| GET/PATCH | `/admin/trips` | Admin | Liste / annuler ou réactiver trajet |
| PATCH | `/admin/trips/{id}/complete` | Admin | Terminer trajet et rendre les avis possibles |
| GET | `/admin/reservations` | Admin | Liste réservations |
| GET/PATCH | `/admin/reviews` | Admin | Modération des avis |

## Format d'erreur

Les erreurs de validation Laravel sont renvoyées en JSON avec HTTP `422` et un objet `errors`. Une réservation refusée pour manque de places ne modifie aucune donnée.

## Notes

- Le backend n'inclut aucun paiement en ligne.
- Le domaine institutionnel est volontairement laissé à configurer par l'établissement.
- Le compte Administrateur n'est jamais créé par l'inscription publique.
- Les comptes de démonstration frontend ne sont pas des comptes backend. Un seed de test optionnel peut être activé avec `DB_SEED_DEMO=true` en environnement local uniquement.
- Avant production : HTTPS, SMTP, sauvegardes, politique de conservation, rate limits, audit sécurité, tests automatisés et configuration CORS stricte.
