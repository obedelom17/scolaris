# Scolaris — Plateforme de Gestion Scolaire

Application complète de gestion d'établissement scolaire développée avec **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS** et **Framer Motion**.

## Fonctionnalités principales

- **Tableau de bord analytique** : KPIs en temps réel, graphiques d'assiduité et de recouvrement, cours en direct et fil d'activité.
- **Gestion des élèves (`/eleves`)** : Annuaire complet, filtres multi-critères, export CSV, fiche détaillée en tiroir latéral et inscription.
- **Enseignants & Personnel (`/enseignants`)** : Répertoire, charge horaire hebdomadaire, matières et classes assignées.
- **Classes & Emploi du temps (`/classes`)** : Grille hebdomadaire interactive par classe, capacité d'accueil et ajout de créneaux.
- **Présences & Appel (`/presences`)** : Feuille d'appel quotidienne interactive avec statuts (Présent, Absent, Retard, Justifié) et calcul automatique des taux.
- **Notes & Bulletins (`/notes`)** : Carnet de notes éditable en ligne, calcul automatique des moyennes et génération de bulletin imprimable.
- **Finances & Scolarité (`/finances`)** : Suivi des paiements, relances, enregistrement de règlements et reçus imprimables.
- **Bibliothèque (`/bibliotheque`)** : Catalogue des ouvrages, gestion des emprunts et retours.
- **Communications (`/communications`)** : Tableau d'annonces officielles et messagerie interne.
- **Paramètres (`/parametres`)** : Configuration de l'établissement, devise, année scolaire et réinitialisation des données.
- **Palette de commandes (`⌘K` / `Ctrl+K`)** : Navigation et recherche instantanée dans toute l'application.

## Démarrage rapide

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## Déploiement sur Vercel

1. Poussez ce dépôt sur GitHub, GitLab ou Bitbucket.
2. Importez le projet sur [vercel.com/new](https://vercel.com/new).
3. Vercel détecte automatiquement Next.js et déploie l'application sans configuration supplémentaire.
# scolaris
