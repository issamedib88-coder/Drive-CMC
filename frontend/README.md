# Drive2CMC — Front-end React

Front-end React + Vite connecté à l’API REST Laravel 12 de Drive2CMC.

## Configuration et démarrage

1. Copier `.env.example` vers `.env` si la valeur par défaut de l’API doit être changée.
2. Vérifier `VITE_API_URL` (par défaut `http://127.0.0.1:8000/api`).
3. Installer les dépendances et démarrer Vite :

```bash
npm install
npm run dev
```

Le backend doit autoriser l’origine Vite dans `FRONTEND_URL` (par défaut `http://localhost:5173`). L’API doit être démarrée et sa base de données configurée côté Laravel.

## API et authentification

Les requêtes passent par Axios. Le jeton Sanctum reçu de `POST /auth/login` est envoyé comme Bearer token. Il est conservé séparément des préférences d’interface et est révoqué côté API à la déconnexion. Les mots de passe et codes OTP ne sont pas persistés dans le navigateur.

Les données des trajets et réservations sont chargées depuis Laravel; les recherches utilisent les filtres serveur `from`, `to`, `date` et `seats`. Les rôles affichés dans l’interface ne remplacent jamais les vérifications d’autorisation de l’API.

## Fonctionnalités

- Inscription, vérification OTP et connexion/déconnexion
- Profil utilisateur
- Recherche, détail et publication de trajets
- Réservation et annulation de places
- Historique passager et réservations reçues par le conducteur
- Espaces d’administration et avis connectés aux routes existantes

Pour compiler le front-end : `npm run build`.
