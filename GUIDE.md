# Guide du code — site Conex

*État au 16/12 : étapes 1 et 2 terminées. La v0 (version 0.1) est en ligne depuis le 15/12 sur l'adresse d'aperçu https://conex-site.assoconex.workers.dev (non indexée, formulaire inactif). Prochaine : la v1 du 06/01/2027 (étapes 3 à 7), plan `../../docs/superpowers/plans/2026-12-15-site-v1.md`.*

Ce fichier explique le code au fur et à mesure qu'il est écrit : à quoi sert chaque fichier, pourquoi il existe, dans quel ordre on construit, et comment suivre le travail. Il est mis à jour à chaque étape.

Les décisions de fond (pourquoi Next.js, Supabase, Cloudflare, quelles données, quelle sécurité) sont dans les docs de projet : `../projet/` (et les PDF du Drive). Les choix pris pendant le code sont dans `DECISIONS.md`. Ce guide-ci explique **le code**.

## Comment suivre le dev

- **Le code est dans ce dossier** (`site/app/`), avec son propre historique git. Chaque étape est un « commit » : une photo du code avec un message qui dit ce qui a changé. Pour voir l'historique : `git log --oneline` dans ce dossier.
- **En ligne sur GitHub** depuis le 16/12 : https://github.com/assoconex-org/site (dépôt public de l'organisation de l'asso).
- **Toute modification passe par une pull request** (depuis le 16/12, `main` est protégée : un `git push` direct sur `main` est refusé, propriétaires compris) :
  1. `git switch main && git pull` : partir de la dernière version ;
  2. `git switch -c fix/texte-accueil` : une branche par sujet, nommée comme les commits (`feat/`, `fix/`, `docs/`, `chore/`) ;
  3. modifier, vérifier en local, commiter ;
  4. **`npm run ship`** : envoie la branche, ouvre la pull request (titre et texte tirés des commits), **attend la CI** (moins d'une minute) puis fusionne ;
  5. au vert, la branche est fusionnée et effacée (pour un membre qui n'est pas responsable du site : fusion automatique dès qu'un responsable approuve) ; au rouge, rien n'entre dans `main`, on corrige et on relance. Ensuite, `git switch main && git pull`.
- **Pourquoi une pull request alors que personne ne relit** : elle sert de porte. La CI vérifie le code **avant** qu'il entre dans `main`, pas après. Ça comptera encore plus quand Cloudflare mettra en ligne automatiquement tout ce qui arrive sur `main` (plan v1).
- **`npm run ship` en détail** (`scripts/ship.sh`) : il refuse de tourner sur `main` ou s'il reste des modifications non commitées ; il n'ouvre la pull request que si la branche n'en a pas encore (après de nouveaux commits, relancer `npm run ship` les envoie dans la même pull request) ; il attend la CI et s'arrête si elle échoue ; au vert, il fusionne avec l'exception des responsables (`gh pr merge --admin`, qui ne contourne que l'approbation, jamais la CI), sinon il demande la fusion automatique, qui attendra l'approbation d'un responsable (la fusion automatique de GitHub, elle, attend toujours une approbation, même pour un responsable : testé le 18/12). Il faut l'outil GitHub en ligne de commande (`gh`), connecté avec **son propre compte** (`gh auth login`), pas celui de l'asso. Suivre la CI : `gh pr checks --watch`. Sans le script, la même chose à la main : `git push -u origin <branche>`, `gh pr create --fill`, `gh pr checks --watch`, puis `gh pr merge --merge --admin` (ou les boutons de GitHub).
- **Qui fusionne quoi** (deux règles sur `main`, depuis le 18/12) :
  - « Protect main », pour tout le monde sans exception : pull request et CI verte obligatoires, pas de suppression de `main`, pas de push forcé ;
  - « Review for non-maintainers » : une approbation obligatoire, **sauf pour l'équipe GitHub « Responsables du site »** (Manu, et plus tard les membres que l'asso nommera responsables du site). Un responsable fusionne seul dès que la CI est verte ; la pull request d'un autre membre (Jacques, par exemple) attend qu'un responsable l'approuve. Jacques peut relire les pull requests de Manu quand il a le temps, sans que ce soit obligatoire.
- **La CI** (`.github/workflows/ci.yml`) : à chaque pull request et à chaque arrivée sur `main`, GitHub installe le projet sur une machine neuve et lance le lint, le build et les tests. Une croix rouge = la pull request ne peut pas être fusionnée ; le détail de l'erreur est dans l'onglet « Checks ».
- **Lancer le site sur ton ordi** : `npm run dev`, puis ouvrir http://localhost:3000. Il se recharge tout seul à chaque modification.
- **Vérifier que tout compile** : `npm run build`.
- **Vérifier la qualité du code** : `npm run lint` (ESLint). Les types sont vérifiés par `npm run build` (ou `npx tsc --noEmit` après un `npm run dev`, qui génère les types de Next).
- **Lancer les tests** : `npm test`. Vitest reste ouvert et relance les tests à chaque modification ; `npm test -- --run` les lance une fois et s'arrête (c'est ce que fait la CI).
- **Voir le site comme en ligne** : `npm run preview`. Il construit le site pour Cloudflare (OpenNext) puis le fait tourner en local dans le même moteur que Cloudflare (workerd), sur http://localhost:8787. Plus lent que `npm run dev`, mais c'est le test fidèle avant une mise en ligne.
- **Mettre en ligne** : depuis `main` à jour (`git switch main && git pull`), `npm run deploy`. Même construction, puis envoi sur Cloudflare (Worker `conex-site`). Il faut être connecté au compte Cloudflare de l'asso (`npx wrangler login`, une fois). Le site change en quelques secondes ; Cloudflare garde les versions précédentes, on peut revenir en arrière depuis son tableau de bord.
- **En ligne depuis le 15/12** : https://conex-site.assoconex.workers.dev (adresse d'aperçu). Le domaine assoconex.fr est acheté mais pas encore branché (lot 0 de la v1).
- **Calendrier (revu le 15/12)** : une **v0 le 19/12** (étape 2 + une mise en ligne sur une adresse d'aperçu Cloudflare, formulaire inactif), puis la **v1 le 06/01/2027** (étapes 3 à 7).

## L'ordre de construction, et pourquoi

| Étape | Ce qu'on fait | Pourquoi à ce moment-là |
|---|---|---|
| **1. Le squelette** | Un projet Next.js vide qui compile | Tout le reste s'appuie dessus. On vérifie tout de suite que l'outillage marche. |
| **2. Les pages** | Reprendre la maquette (HTML et CSS) en composants Next.js : Accueil, Qui sommes-nous, Adhérer | Le design est déjà validé et le système visuel écrit : c'est surtout du transfert, rapide, et ça donne vite quelque chose à montrer. C'est la v0 du 19/12, mise en ligne en avance sur une adresse d'aperçu Cloudflare (le bout « Cloudflare » de l'étape 7). |
| **3. Les règles du formulaire** | Le « schéma » de ce qu'une demande d'adhésion a le droit de contenir, écrit test d'abord | C'est le cœur de la sécurité : ce qui entre dans la base. On l'écrit avant la base et avant le formulaire, pour que les deux s'appuient dessus. |
| **4. La base en local** | Supabase sur l'ordi (Docker), les tables du modèle de données, les règles d'accès, et leurs tests | Il faut savoir *où* ranger une demande avant de brancher le formulaire. Les tests prouvent que personne ne peut lire la base depuis un navigateur. |
| **5. La route d'envoi** | `POST /api/membership-requests` : reçoit le formulaire, vérifie, enregistre | Elle relie les étapes 3 et 4. C'est la seule porte d'entrée vers la base. |
| **6. Brancher le formulaire** | Le formulaire de la page Adhérer appelle la route, affiche les erreurs | Le dernier maillon, une fois que tout ce qu'il y a derrière est testé. |
| **7. En ligne** | GitHub de l'asso, Cloudflare (OpenNext), Supabase en ligne, mails Resend, domaine | Domaine et Cloudflare prêts depuis le 15/12 ; restent GitHub, Supabase en ligne et Resend. Tout le reste est prêt avant. |

## Les fichiers, un par un

### Étape 1 · le squelette (04/12)

Créé par Manu dans le terminal avec `npx create-next-app@16.5.0 app` (l'outil officiel de Next.js), en mode questions-réponses. L'assistant de WebStorm n'a pas servi : il ne proposait que la case TypeScript et aurait pris les réglages par défaut (Tailwind oui, ESLint non, pas de `src/`).

Réponses données :

| Question | Réponse | Pourquoi |
|---|---|---|
| TypeScript | Oui | Les types repèrent les erreurs avant l'exécution. |
| Linter | ESLint | Prévu dans le cadrage, lancé par la CI. |
| React Compiler | Non | Optimisation automatique, inutile pour 3 pages. |
| Tailwind CSS | Non | On reprend la feuille de style de la maquette (choix de Manu après comparaison : Tailwind a du sens sur un gros projet, pas ici, et il pourra s'ajouter plus tard sans rien casser). |
| Dossier `src/` | Oui | Sépare le code des fichiers de config. |
| Cache Components | Non | Nouveau modèle de cache de Next 16, plus subtil, et sa prise en charge par OpenNext (Cloudflare) n'est pas vérifiée. Activable plus tard. |
| Alias d'import | Non (on garde `@/*`) | `@/lib/data` veut dire `src/lib/data`. |
| AGENTS.md | Oui | Consignes de Next.js pour les assistants IA. |
| Feedback anonymisé | Non | Rien n'est envoyé à Vercel. |

Versions installées : Next.js 16.5.0, React 19.3.1, Node 24.21. Les trois `npm warn ERESOLVE` de l'installation sont sans gravité (une bibliothèque d'ESLint attend une version voisine d'une autre, npm s'arrange seul). 0 vulnérabilité.

**Config du projet**

| Fichier | À quoi il sert | Ce que tu peux en retenir |
|---|---|---|
| `package.json` | La carte d'identité du projet : les bibliothèques (`dependencies` pour le site, `devDependencies` pour les outils) et les commandes (`scripts` : `dev`, `build`, `start`, `lint`) | 3 dépendances pour le site (`next`, `react`, `react-dom`), 6 outils (TypeScript, ESLint, les types). |
| `package-lock.json` | Les versions exactes de tout l'arbre des dépendances (338 paquets) | Garantit que le site s'installe à l'identique ailleurs (Jacques, Cloudflare). On ne le modifie jamais à la main. |
| `node_modules/` | Les bibliothèques téléchargées | Énorme, ignoré par git, recréé avec `npm install`. |
| `tsconfig.json` | Les réglages de TypeScript | `strict: true` (le mode le plus exigeant) et l'alias `@/*` → `src/*`. |
| `next.config.ts` | Les réglages de Next.js | Vide pour l'instant. On y branchera OpenNext (Cloudflare) à l'étape 7. |
| `eslint.config.mjs` | Les règles de qualité du code | Lancé par `npm run lint` et par la CI. |
| `next-env.d.ts` | Fichier technique de Next.js pour TypeScript | Généré à chaque lancement, **ignoré par git** (il est dans `.gitignore`), on n'y touche pas. |
| `.gitignore` | Ce que git ne doit jamais enregistrer | `node_modules`, `.next` (les builds) et surtout **`.env*`, où iront les clés secrètes**. |
| `AGENTS.md` | Consignes de Next.js pour les assistants IA (« cette version a changé, lis la doc locale dans `node_modules/next/dist/docs/` ») | Next le réécrit lui-même à chaque `npm run dev`. On le commite tel quel. |
| `README.md` | La présentation du site : quoi, comment le lancer, où trouver quoi | Réécrit le 06/12 (remplace celui de Next.js). |
| `CHANGELOG.md`, `DECISIONS.md`, `ERRORS.md` | Le suivi du code : ce qui change à chaque étape, les choix techniques et pourquoi, les bugs résolus | Ajoutés le 06/12, tenus à jour à chaque étape. |
| `GUIDE.md` | Ce guide | Mis à jour à chaque étape. |
| `.github/workflows/ci.yml` | La CI (ajoutée le 16/12) | Lint, build, tests sur une machine neuve de GitHub, à chaque pull request et sur `main`. |
| `scripts/ship.sh` | Le script de `npm run ship` (ajouté le 16/12) | Envoie la branche, ouvre la pull request, demande la fusion automatique quand la CI est verte. |

**Le code** (`src/app/`)

| Fichier | À quoi il sert | Ce que tu peux en retenir |
|---|---|---|
| `layout.tsx` | Le cadre commun à toutes les pages (`<html>`, `<body>`, polices, titre de l'onglet) | `children`, c'est la page en cours qui se glisse dans le `<body>`. `metadata` donne le titre de l'onglet. `LayoutProps<"/">` est un type que Next génère à partir de tes pages (le « Generating route types » de l'installation). À l'étape 2 : `lang="fr"`, nos polices, la barre de navigation et le pied de page. |
| `page.tsx` | La page d'accueil (l'adresse `/`) : une fonction qui renvoie du TSX | Dans l'App Router, **un dossier = une adresse** : `src/app/adherer/page.tsx` sera la page `/adherer`. On écrit `className` et pas `class` (mot réservé en JavaScript). |
| `globals.css` | Le style appliqué à tout le site | Sera remplacé par le `style.css` de la maquette. |
| `page.module.css` | Un **CSS Module** : un style qui ne s'applique qu'au composant qui l'importe (`styles.page`) | Next renomme ses classes pour éviter les collisions entre composants. |
| `favicon.ico` | L'icône de l'onglet | Le simple fait de la placer là suffit. |
| `public/` | Les fichiers servis tels quels | Les 4 icônes SVG de la démo partiront, les photos et le logo CO arriveront ici. |

**Le premier commit** (`f75a71d`, « Initial commit from Create Next App ») : la photo de ce squelette, fait automatiquement par `create-next-app`. Il avait d'abord pris l'identité git globale (adresse perso) ; corrigé avant tout envoi avec `git commit --amend --reset-author`, après avoir réglé l'identité du dépôt : Emmanuel Berté, adresse noreply GitHub. Ce réglage ne vaut que pour ce dépôt.

### Étape 2 · les pages (15/12, la v0)

La maquette (HTML et CSS validés par le bureau) reprise en composants Next.js, puis mise en ligne sur Cloudflare. Neuf commits sur la branche `feature/v0-pages`, fusionnée dans `main` le 16/12 (tag `v0.1`).

**Comment une page est construite.** Next.js prend `layout.tsx` (le cadre : barre du haut, pied de page) et glisse dedans la page demandée (`page.tsx` du dossier qui correspond à l'adresse). Tout est rendu **à la construction** (`npm run build`) : chaque page devient un fichier HTML prêt à servir. Seuls deux morceaux tournent aussi dans le navigateur, parce qu'ils réagissent à ce que fait le visiteur : le menu mobile et le formulaire. On les reconnaît à leur première ligne, `"use client"`. Tout le reste est un **composant serveur** : il produit du HTML et n'envoie aucun JavaScript au navigateur.

**Les pages** (`src/app/`)

| Fichier | Adresse | Ce qu'il contient | Ce que tu peux en retenir |
|---|---|---|---|
| `layout.tsx` | toutes | Les 3 polices, la langue (`lang="fr"`), le titre et la description par défaut, le lien d'évitement, la barre du haut et le pied de page | Les polices passent par `next/font/google` : elles sont téléchargées à la construction et servies par le site lui-même, le visiteur n'envoie aucune requête à Google. Chaque police expose une variable CSS (`--font-outfit`…) reprise dans `globals.css`. `robots: { index: false }` interdit l'indexation tant qu'on est sur l'adresse d'aperçu : **à retirer à la mise en ligne de la v1**. Le titre de l'onglet suit le modèle `%s · Conex` (« Adhérer · Conex »). |
| `page.tsx` | `/` | L'Accueil : grand titre, manifeste, les trois activités, l'appel à adhérer | Les textes répétitifs (les activités) sont dans une constante en tête de fichier, et la page boucle dessus avec `.map()`. Changer un texte, c'est changer une ligne de données, pas le HTML. |
| `qui-sommes-nous/page.tsx` | `/qui-sommes-nous` | L'histoire, la vision, les valeurs, l'équipe | Même principe : `VISION` et `VALUES` en constantes. `metadata` donne son titre d'onglet à la page. |
| `adherer/page.tsx` | `/adherer` | Les deux types de membres, les raisons d'adhérer, les 3 étapes, puis le formulaire | La page reste un composant serveur ; seul le formulaire, qu'elle importe, tourne dans le navigateur. |
| `not-found.tsx` | toute adresse inconnue | La page 404, avec un lien vers l'Accueil | Nom réservé par Next.js : il l'affiche tout seul (avec le bon code HTTP 404). |
| `globals.css` | toutes | Le système visuel de la maquette : couleurs, 3 polices, 7 tailles, échelle d'espacement, grille de 12 colonnes, puis les styles par page et par largeur d'écran | Les règles sont écrites en tête du fichier. Les tailles sont en `rem` (elles suivent le réglage « taille du texte » du visiteur). Trois largeurs : ordinateur, tablette (600 à 999 px), téléphone (moins de 600 px). `prefers-reduced-motion` coupe les animations pour ceux qui l'ont demandé à leur système. |
| `icon.png`, `apple-icon.png` | — | L'icône de l'onglet et celle de l'écran d'accueil iPhone (le logo CO) | Noms réservés : Next.js les repère et ajoute les balises tout seul. Tirées d'un PNG de 240 px, à refaire avec le logo vectoriel. |

**Les composants** (`src/components/`) : les morceaux réutilisés par plusieurs pages.

| Fichier | Ce qu'il fait | Ce que tu peux en retenir |
|---|---|---|
| `SiteNav.tsx` | La barre du haut, collée en haut de l'écran : le logo CO (retour à l'Accueil) et la partie droite | Composant serveur. Le logo a un `alt=""` (image décorative) parce que le lien porte déjà son nom pour les lecteurs d'écran (`aria-label="Conex, accueil"`). |
| `NavLinks.tsx` | La partie droite de la barre : « Qui sommes-nous ? » et « Adhérer » ; sous 600 px, le bouton ☰ qui ouvre le menu de toutes les pages | Composant client : il lit l'adresse en cours (`usePathname`) pour marquer la page active (`aria-current="page"`) et retient si le menu est ouvert (`useState`). Le menu se ferme quand on change de page et avec Échap, qui rend le focus au bouton ☰. Le CSS décide quels éléments s'affichent à quelle largeur. |
| `SiteFooter.tsx` | Le pied de page : la marque, le contact, les 3 comptes réseaux, les liens du site, la ligne légale | Les liens vers les mentions légales arrivent avec la v1. |
| `JoinSection.tsx` | Le bloc « Et toi, tu viens ? » avec la photo de foule | Utilisé à la fin de l'Accueil et de Qui sommes-nous : un seul endroit à modifier. |
| `membership/MembershipForm.tsx` | Le formulaire d'adhésion, désactivé en v0 | Voir ci-dessous. |

**Le formulaire** (`MembershipForm.tsx`). C'est le seul gros composant client. Il retient dans des `useState` les quelques réponses qui font apparaître d'autres blocs : la date de naissance (bloc « mineur »), le profil (nom d'artiste), le statut (secteurs et disponibilités du membre actif), les cases « Autre » (champ « Précise… ») et le droit à l'image. Chaque bloc s'affiche avec `{condition && (…)}` : s'il n'est pas affiché, il n'existe pas dans la page.
- Le **`name` de chaque champ est le nom de la colonne** dans la base (`membership_requests`). En v1, le formulaire partira tel quel vers l'API, sans traduction.
- En bas du fichier, quatre petits composants évitent de répéter le même HTML : `TextField`, `TextAreaField`, `ChoiceList` (les choix en pastilles : une vraie case ou un vrai bouton radio, caché par le CSS mais toujours utilisable au clavier) et `StatusChoices` (les deux statuts en grandes cartes).
- Accessibilité : chaque champ a son `<label>`, les explications sont reliées au champ par `aria-describedby` (le lecteur d'écran les lit avec le champ), les groupes de choix sont dans des `<fieldset>`.
- En v0, `onSubmit` bloque tout envoi et le bouton est `disabled`, avec la phrase « Les adhésions ne sont pas encore ouvertes. ». La v1 le branche sur l'API (plan v1, tâche 8).

**Les règles et les données partagées** (`src/lib/`) : du TypeScript pur, sans affichage, que les pages et (en v1) le serveur utilisent.

| Fichier | Ce qu'il contient | Ce que tu peux en retenir |
|---|---|---|
| `routes.ts` | Les adresses des pages (`ROUTES`) et la liste du menu mobile (`NAV_ITEMS`) | Tous les liens passent par ces constantes : renommer une page, c'est une ligne. Les pages de la v1.1 s'ajouteront ici. |
| `contact.ts` | L'adresse e-mail publique de l'asso | Utilisée par le pied de page et le formulaire. |
| `membership/options.ts` | Les listes de choix du formulaire (profils, disciplines, statuts, secteurs, disponibilités, « comment tu nous as connus ») | Chaque choix a une `value` (en anglais, ce qui est enregistré, identique à la base) et un `label` (en français, ce que lit le visiteur). Le formulaire et, en v1, les règles du serveur lisent les mêmes listes. |
| `membership/age.ts` | `isMinor(dateDeNaissance, aujourdhui)` : la personne a-t-elle moins de 18 ans ? | Lit la date morceau par morceau : `new Date("2008-12-15")` la lirait en heure UTC et pourrait la décaler d'un jour. Rend `false` pour une date vide ou impossible (30 février) : c'est le champ obligatoire qui signale ça, pas cette règle. `aujourdhui` est un paramètre pour que les tests choisissent la date. |
| `membership/age.test.ts` | Les 8 tests de `isMinor` | Le jour des 18 ans, la veille, un adulte, un enfant, une date vide, du texte, un jour qui n'existe pas, un anniversaire le 29 février. |

**Les images** (`public/img/`) : les 4 photos de la maquette et le logo CO, servis tels quels (`/img/foule.jpg`). On utilise `<img>` et pas le composant `next/image` (voir `DECISIONS.md`). Chaque image a sa largeur et sa hauteur, pour que la page ne saute pas pendant le chargement ; celles du bas de page ont `loading="lazy"` (chargées seulement quand on s'en approche).

**Les tests** : `vitest.config.mts` dit à Vitest où trouver les tests (`src/**/*.test.ts`) et lui apprend les imports `@/…`. Les tests tournent dans Node, sans navigateur : ils vérifient des règles, pas l'affichage.

**La mise en ligne sur Cloudflare.** Next.js ne tourne pas tel quel sur Cloudflare : l'adaptateur **OpenNext** transforme le site construit en un **Worker** (un petit programme que Cloudflare exécute dans ses centres de données, au plus près du visiteur) et en fichiers statiques.

| Fichier | À quoi il sert | Ce que tu peux en retenir |
|---|---|---|
| `wrangler.jsonc` | La configuration du Worker pour Wrangler, l'outil en ligne de commande de Cloudflare : son nom (`conex-site`), le dossier des fichiers statiques, les options Node.js | `compatibility_date` fige le comportement de Cloudflare à une date : une mise à jour chez eux ne casse pas le site. |
| `open-next.config.ts` | La configuration d'OpenNext | Toutes les pages sont construites d'avance : elles sont lues directement dans les fichiers statiques, sans faire tourner Next.js (plus rapide, moins de calcul). |
| `next.config.ts` | Les réglages de Next.js | Il ajoute 4 en-têtes de sécurité à chaque page : interdire que le site soit affiché dans le cadre d'un autre site (`X-Frame-Options`), ne pas deviner le type des fichiers, limiter ce que le site envoie comme adresse d'origine, couper caméra, micro et position. La politique de sécurité des contenus (CSP) viendra en v1 avec Turnstile. La dernière ligne permet à `npm run dev` d'utiliser les services Cloudflare (base, secrets) à partir de la v1. |
| `public/_headers` | Les mêmes en-têtes pour les fichiers servis directement par Cloudflare (images, CSS, JavaScript), qui ne passent pas par le Worker | **À garder identique à `next.config.ts`**. Les fichiers de construction (`/_next/static/`) sont gardés en cache un an : leur nom change à chaque version, donc aucun risque d'ancienne version. |
| `.dev.vars` | Les variables et secrets en local, pour `npm run preview` | Ignoré par git. Les vrais secrets de la v1 iront dans Cloudflare, jamais dans le code. |
| `.open-next/`, `.wrangler/` | Ce que produisent la construction et Wrangler | Ignorés par git, recréés à chaque `npm run preview` ou `deploy`. |

**Les choix de cette étape** (détail et raisons dans `DECISIONS.md`) : la feuille de style de la maquette en un seul `globals.css` plutôt qu'en CSS Modules, des noms de classes en anglais, `<img>` plutôt que `next/image`, pas d'indexation, le formulaire visible mais désactivé, un menu mobile à bouton ☰/✕, les tailles en `rem`, 4 espaces, pas d'apparition au défilement.

### Étape 3 · les règles du formulaire (28/12)

Dans `src/lib/membership/`, à côté des listes de choix et de la règle d'âge. Les mêmes règles servent au navigateur (aider la personne) et au serveur (le vrai contrôle : on peut lui écrire sans passer par le formulaire).

| Fichier | Ce qu'il contient | Ce que tu peux en retenir |
|---|---|---|
| `schema.ts` | `parseMembershipRequest(demande)` : renvoie la demande nettoyée, ou toutes les erreurs, champ par champ | Le schéma Zod vérifie chaque champ seul et retire ceux qu'il ne connaît pas (`state`…). Les règles entre champs sont dans une fonction à part, `checkRulesBetweenFields` : le `superRefine` de Zod est sauté dès qu'un champ manque, et la personne découvrirait ses erreurs en plusieurs fois. |
| `schema.test.ts` | Les 76 tests de ces règles | Une demande valide minimale, et chaque test ne change que ce qu'il vérifie. |
| `options.ts` (modifié) | `as const satisfies` sur chaque liste | TypeScript connaît les valeurs exactes (`"artist"` ou `"motivated"`), pas seulement « du texte ». |

Dans `package.json`, `overrides` impose une version corrigée de `terser` (faille de sécurité), qu'un paquet d'OpenNext bloquait à une ancienne version. À retirer quand OpenNext se sera mis à jour.

### Étape 4 · la base en local (28/12)

Une copie de Supabase sur ton Mac, dans Docker, avec de fausses données. Trois bases ont la même structure : la locale (coder et tester), `conex-test` (les aperçus et la répétition avant la mise en ligne), `conex` (les vraies demandes).

| Commande (Docker Desktop ouvert) | Ce qu'elle fait |
|---|---|
| `npx supabase start` / `npx supabase stop` | Allume / éteint la base locale. Studio, pour voir les tables : http://127.0.0.1:54323 |
| `npx supabase db reset` | Efface la base locale et la recrée : migrations, puis fausses données |
| `npm run test:db` | Lance les tests de la base |
| `npm run db:types` | Régénère les types TypeScript, après chaque migration |

| Fichier | Ce qu'il contient | Ce que tu peux en retenir |
|---|---|---|
| `supabase/config.jsonc` | Les réglages de la base locale | Seuls la base, l'API et le Studio sont allumés. `auto_expose_new_tables: false`, comme en ligne : une table est fermée tant qu'une migration n'ouvre pas de droits. |
| `supabase/migrations/…_membership_requests.sql` | Les deux tables, leurs contraintes, les droits, et la fonction `submit_membership_request` | Les visiteurs n'ont aucun droit ; le serveur peut ajouter, lire et remplir `notified_at`, rien d'autre. La fonction enregistre la demande et le droit à l'image, ou rien. Une migration envoyée en ligne ne se modifie plus : on en ajoute une nouvelle. |
| `supabase/tests/membership_requests_test.sql` | 60 tests en SQL (pgTAP), annulés à la fin | Une contrainte qui tombe sur `null` laisse passer : d'où les `coalesce` de la migration, et les tests « details without any… ». |
| `supabase/seed.sql` | 3 fausses demandes : une artiste majeure, un mineur, une membre active | Seulement en local. Elles passent par la même fonction que le site. |
| `src/lib/data/database.types.ts` | Les tables et la fonction, en types TypeScript | Fichier généré, à ne jamais modifier à la main. |

La CI a un deuxième job, « Database tests » : elle crée une base vide, applique les migrations et lance les 60 tests.

## Petit lexique

- **Composant** : un morceau de page réutilisable (la barre de navigation, une carte), écrit en TSX (du HTML dans du TypeScript).
- **Composant serveur / composant client** : un composant serveur produit du HTML à la construction et n'envoie aucun JavaScript au navigateur. Un composant client (`"use client"` en première ligne) tourne aussi dans le navigateur, pour réagir au visiteur (ouvrir un menu, afficher un bloc).
- **Worker** : un petit programme que Cloudflare exécute dans ses centres de données, au plus près du visiteur. Notre site en est un, fabriqué par OpenNext.
- **Route / API** : une adresse du site qui ne renvoie pas une page mais une réponse à un programme (ici : « demande enregistrée » ou « erreur sur tel champ »).
- **Schéma (Zod)** : la description de ce qu'une donnée a le droit de contenir. Une demande qui ne respecte pas le schéma est refusée.
- **Migration** : un fichier SQL qui crée ou modifie la structure de la base. On ne touche jamais la base à la main : tout passe par des migrations, rangées dans le code.
- **TDD** (test d'abord) : on écrit le test qui décrit le comportement voulu, on vérifie qu'il échoue, puis on écrit le code qui le fait passer.
- **CI** : des vérifications automatiques lancées par GitHub à chaque modification (lint, build, tests). Si une seule échoue, la pull request ne peut pas être fusionnée.
- **Lint** : une relecture automatique du code qui repère les erreurs et mauvaises pratiques connues (variable inutilisée, hook mal placé, image sans texte alternatif). Ici ESLint, avec les règles de Next.js.
- **Build** : la construction du site comme pour une mise en ligne. Next compile, vérifie les types et affiche chaque page à l'avance : une page qui plante fait échouer le build.
- **Pull request** : une demande pour faire entrer une branche dans `main`. Elle montre les changements, lance la CI, et garde une trace de ce qui a été fait et pourquoi.
- **Commit** : une étape enregistrée dans l'historique git, avec un message (`feat:` nouvelle fonctionnalité, `fix:` correction, `chore:` entretien, `test:` tests).
