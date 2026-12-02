# GT Smart Solutions

Application web Next.js pour la gestion commerciale de GT Smart Solutions : produits, stock, fournisseurs, commandes et clients.

## Technologies

- Next.js 15 / React 19 / TypeScript
- Supabase (Postgres + Auth)
- Interface d'administration responsive

## Configuration locale

1. Installer les dépendances : `npm install`
2. Copier `.env.example` vers `.env.local`
3. Renseigner les variables Supabase :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé publishable / anon, jamais la clé secret ou service_role)
4. Démarrer : `npm run dev`

## Préparer l'accès administrateur Supabase

Le projet utilise le schéma bigint déjà créé dans la base (et non l'ancien modèle UUID). Ne lancez pas un ancien script de création de tables sur cette base.

1. Dans Supabase → Authentication → Users, créez l'utilisateur administrateur avec son e-mail et un mot de passe fort.
2. Ouvrez l'utilisateur créé et copiez son UUID.
3. Dans Supabase → SQL Editor, exécutez le fichier `supabase/migrations/20261202_admin_access.sql`.
4. Après l'exécution de la migration, ajoutez l'UUID de l'utilisateur dans la table `public.admin_users` avec cette requête en remplaçant la valeur :

   ```sql
   insert into public.admin_users (user_id)
   values ('UUID_DE_L_UTILISATEUR_AUTH');
   ```

5. Désactivez l'inscription publique dans Authentication → Settings / Sign In providers (les administrateurs doivent être créés manuellement). Ne partagez jamais de clé `service_role` ou `sb_secret_`.

La connexion à `/admin` utilise l'e-mail et le mot de passe Supabase. Les politiques RLS n'autorisent les opérations de gestion qu'aux UUID présents dans `admin_users`.

## Fonctions de l'administration

- Tableau de bord et indicateurs.
- Ajout, modification et suppression des produits.
- Suivi des seuils minimum et ruptures de stock.
- Entrées et sorties de stock avec historique dans `stock_movements`.
- Gestion des fournisseurs.
- Consultation des commandes et clients.

Les commandes et les clients sont actuellement en consultation. La création de commandes avec décrémentation atomique du stock devra être ajoutée avec une fonction SQL transactionnelle avant une mise en production.

## Déploiement

Dans Vercel → Project Settings → Environment Variables, ajoutez les deux variables Supabase ci-dessus pour les environnements utilisés, puis redéployez.
