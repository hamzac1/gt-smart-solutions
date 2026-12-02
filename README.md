# GT Smart Solutions

Application web de GT Smart Solutions : catalogue public et espace d’administration pour les produits de vidéosurveillance, alarmes et pointage.

## Stack
- Next.js App Router + TypeScript
- Supabase (Postgres, Auth, Storage)
- CSS responsive
- GitHub pour le versionnement

## Démarrage local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir http://localhost:3000.

## Configuration Supabase
1. Créer un projet sur https://supabase.com/dashboard.
2. Dans Project Settings → API, copier l'URL et la clé anon/public dans `.env.local`.
3. Exécuter `supabase/schema.sql` dans le SQL Editor.
4. Configurer Supabase Auth avant d'autoriser l'accès à `/admin`.
5. Ajouter les politiques RLS d'administration et une fonction serveur sécurisée pour les commandes publiques avant mise en production.

## Pages incluses
- `/` : première page publique et présentation des services.
- `/admin` : aperçu du tableau de bord (données de démonstration / non connecté).

## À faire ensuite
- Authentification admin et protection serveur des routes.
- CRUD produits, catégories et fournisseurs.
- Commandes, clients et suivi des statuts.
- Décrémentation atomique du stock à la confirmation d'une commande.
- Notifications automatiques de stock faible et de rupture.
- Images produits via Supabase Storage.
- Formulaire de commande public et emails de notification.

## Sécurité
Ne jamais exposer `service_role` dans le navigateur. Ne pas activer d'écriture publique directe sur les tables sensibles. Configurer les politiques RLS et valider les commandes côté serveur avant déploiement.
