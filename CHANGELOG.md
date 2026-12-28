# Changelog — site Conex

Format basé sur Keep a Changelog.

Versions : chaque mise en ligne prend un numéro. **0.1** = la v0 (les pages, formulaire inactif, adresse d'aperçu), en ligne le 15/12, en avance sur le 19/12 prévu, **1.0** = la v1 du 06/01/2027 (Accueil, Qui sommes-nous, Adhérer), **1.1** = Nos actions et Partenaires. Un chiffre de plus après le second point (1.0.1) = une correction sans nouvelle page. Avant la première mise en ligne, tout s'accumule dans « Non publié ».

## [Non publié]

### Ajouté
- Dépôt public sur GitHub (16/12) : https://github.com/assoconex-org/site.
- CI (`.github/workflows/ci.yml`) : lint, build et tests à chaque pull request et sur `main`.
- `npm run ship` (`scripts/ship.sh`) : envoie la branche, ouvre la pull request, attend la CI, puis fusionne (ou attend l'approbation d'un responsable du site).
- `GUIDE.md` : travailler en pull requests, la CI, les règles sur `main`, l'équipe « Responsables du site ».
- Règles du formulaire d'adhésion (`lib/membership/schema.ts`, Zod), avec 76 tests (28/12).
- Base de données en local (Supabase, Docker) : tables `membership_requests` et `image_consents`, droits d'accès, fonction d'enregistrement, 60 tests pgTAP lancés par la CI (28/12). Pas encore envoyée en ligne.
- Le formulaire d'adhésion envoie les demandes : `POST /api/membership-requests`, anti-robot Turnstile, 5 envois par minute et par personne au plus, messages sous les champs dès qu'on les quitte (28/12).
- Mail au bureau à chaque demande (Resend), renvoyé dans l'heure s'il n'est pas parti (28/12).
- Pages « Mentions légales » et « Données personnelles », liées depuis le pied de page et le formulaire (28/12). Textes à relire par le bureau ; le téléphone de l'asso manque.
- Image affichée quand on partage un lien, `robots.txt` et plan du site (28/12).
- Politique de sécurité du contenu (CSP) (28/12).
- Tests dans de vrais navigateurs, ordinateur et iPhone, avec contrôle d'accessibilité, lancés par la CI (28/12).

### Modifié
- L'indexation dépend de l'adresse : seul assoconex.fr peut sortir dans les moteurs de recherche (28/12).

### Corrigé
- Faille de gravité moyenne dans `terser` (dépendance indirecte) : version corrigée imposée par `overrides` (28/12).
- Trouvé par la revue de code, avant la mise en ligne (28/12) : réponses perdues en ouvrant « Données personnelles », envoi impossible après une coupure de réseau, demande enregistrée deux fois si la réponse se perd, erreur sans message sur un champ caché, jour des 18 ans calculé à l'heure du serveur.
- L'icône du calendrier et la case à cocher du formulaire étaient dessinées pour un fond sombre (28/12).
- Avec un texte agrandi à 200 % sur téléphone, les titres et les étapes débordaient de l'écran (28/12).
- Liens du pied de page plus faciles à toucher sur téléphone (28/12).

## [0.1] — 2026-12-15

Première mise en ligne, sur l'adresse d'aperçu https://conex-site.assoconex.workers.dev (non indexée).

### Ajouté
- Les pages de la maquette : Accueil (`/`), Qui sommes-nous (`/qui-sommes-nous`), Adhérer (`/adherer`) et une page 404.
- Cadre commun : barre du haut collée en haut de l'écran, menu mobile ☰/✕ sous 600 px (fermé par Échap ou au changement de page), pied de page avec contact et réseaux, lien d'évitement « Aller au contenu ».
- Formulaire d'adhésion complet mais inactif : blocs qui apparaissent selon les réponses (mineur, nom d'artiste, « Autre », secteurs du membre actif), bouton désactivé avec « Les adhésions ne sont pas encore ouvertes. ». Les noms des champs sont ceux des colonnes de la base.
- Listes de choix du formulaire (`lib/membership/options.ts`) et règle d'âge `isMinor`, avec 8 tests (Vitest).
- Les 3 polices servies par le site (aucune requête à Google), icône CO pour l'onglet et l'écran d'accueil iPhone.
- Mise en ligne sur Cloudflare Workers avec OpenNext : commandes `npm run preview` et `npm run deploy`, pages construites d'avance et servies depuis les fichiers statiques.
- En-têtes de sécurité sur les pages et sur les fichiers (`next.config.ts`, `public/_headers`).
- Pages non indexées par les moteurs de recherche tant qu'on est sur l'adresse d'aperçu.
- `.editorconfig` : 4 espaces pour le code.
- Squelette du site créé le 04/12/2026 avec `create-next-app` (Next.js 16.5, React 19.3) : TypeScript, ESLint, dossier `src/`, App Router, sans Tailwind. Il tourne en local (étape 1 de `GUIDE.md`).
- `GUIDE.md` : le code expliqué fichier par fichier.
- Suivi du code : `README.md` (remplace celui de Next.js), `CHANGELOG.md`, `DECISIONS.md`, `ERRORS.md`.

### Modifié (par rapport à la maquette)
- Tailles en `rem` au lieu de `px`, noms des classes CSS en anglais.
- Statuts de membre : l'explication est affichée directement sous chaque statut, plus de bulle « i ».
- L'exemple sous « Parle-nous un peu de toi » est un texte d'aide sous le champ, toujours visible, au lieu d'un texte qui disparaît à la saisie.
- Colonnes du pied de page élargies (les noms des comptes réseaux étaient coupés en deux).
- Pas d'apparition des blocs au défilement (reprise en v2).

### Corrigé
- Safari coupait le S de « CONNECTS » dans le grand titre de l'Accueil, et les dernières lettres des zones de texte du formulaire.
