# Drive2CMC — Plateforme de covoiturage

**Drive2CMC** est une plateforme web de covoiturage destinée aux étudiants et au personnel d'un même établissement. Elle facilite le partage des trajets, la mise en relation entre conducteurs et passagers ainsi que la réservation des places disponibles.

## Présentation

Le projet a pour objectif de proposer une solution de mobilité collaborative, pratique et sécurisée au sein de la communauté CMC.

La plateforme permet aux utilisateurs de créer un compte, publier des trajets, rechercher des déplacements disponibles et gérer leurs réservations.

## Fonctionnalités principales

- **Authentification :** inscription, connexion et vérification par code OTP.
- **Gestion des profils :** gestion des informations personnelles et des rôles.
- **Gestion des trajets :** publication, consultation et annulation des trajets.
- **Réservations :** réservation de places et gestion des annulations.
- **Avis et évaluations :** possibilité de partager une expérience après un trajet.
- **Administration :** interface dédiée à la gestion de la plateforme.
- **Accès institutionnel :** vérification des domaines e-mail autorisés.

## Technologies utilisées

| Partie | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | PHP, Laravel |
| Base de données | MySQL |
| API | REST API |
| Authentification API | Laravel Sanctum |
| Outils | Git, GitHub, Postman |

## Architecture du projet

```text
Drive2CMC/
│
├── frontend/          # Application React
│
├── backend/           # API Laravel
│
├── postman/           # Ressources Postman
│
├── liverable/         # Documentation du projet
│
├── .gitignore
└── README.md
```

## Installation et configuration

### 1. Cloner le dépôt

```bash
git clone https://github.com/issamedib88-coder/Drive-CMC.git
cd Drive-CMC
```

### 2. Configuration du Backend

```bash
cd backend
composer install
```

Créer le fichier `.env` à partir de `.env.example` :

```bash
copy .env.example .env
```

Générer la clé de l'application :

```bash
php artisan key:generate
```

Configurer la connexion MySQL dans `.env`, puis exécuter :

```bash
php artisan migrate --seed
php artisan serve
```

### 3. Configuration du Frontend

Dans un autre terminal :

```bash
cd frontend
npm install
```

Créer le fichier `.env` à partir de `.env.example` et configurer l'URL de l'API :

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Lancer le frontend :

```bash
npm run dev
```

## Documentation

Le dossier `liverable/` contient les documents de conception et de réalisation du projet :

- Cahier des charges.
- Architecture technique.
- Diagramme de classes.
- Diagrammes de cas d'utilisation.
- Diagrammes de séquence.
- Modèles de données MCD et MLD.
- Dictionnaire de données.
- Rapport de tests.

## Auteur

**Issam Edib**

Stagiaire en Développement Digital — Web Full Stack  
CMC Tamesna

## Dépôt GitHub

[https://github.com/issamedib88-coder/Drive-CMC](https://github.com/issamedib88-coder/Drive-CMC)
