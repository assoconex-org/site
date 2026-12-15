# Guide du code — site Conex

*État au 04/12 : étape 1 terminée (squelette créé par Manu, il tourne en local). Prochaine : étape 2, la maquette en composants.*

Ce fichier explique le code au fur et à mesure qu'il est écrit : à quoi sert chaque fichier, pourquoi il existe, dans quel ordre on construit, et comment suivre le travail. Il est mis à jour à chaque étape.

Les décisions de fond (pourquoi Next.js, Supabase, Cloudflare, quelles données, quelle sécurité) sont dans les docs de projet : `../projet/` (et les PDF du Drive). Les choix pris pendant le code sont dans `DECISIONS.md`. Ce guide-ci explique **le code**.

## Comment suivre le dev

- **Le code est dans ce dossier** (`site/app/`), avec son propre historique git. Chaque étape est un « commit » : une photo du code avec un message qui dit ce qui a changé. Pour voir l'historique : `git log --oneline` dans ce dossier.
- **Lancer le site sur ton ordi** : `npm run dev`, puis ouvrir http://localhost:3000. Il se recharge tout seul à chaque modification.
- **Vérifier que tout compile** : `npm run build`.
- **Lancer les tests** (à partir de l'étape 3) : `npm test`.
- Rien n'est en ligne pour l'instant : tout tourne en local. Depuis le 15/12, le domaine (assoconex.fr, chez OVH) et le compte Cloudflare existent.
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
| Linter | ESLint | Prévu dans le cadrage et dans la future CI. |
| React Compiler | Non | Optimisation automatique, inutile pour 3 pages. |
| Tailwind CSS | Non | On reprend la feuille de style de la maquette (choix de Manu après comparaison : Tailwind a du sens sur un gros projet, pas ici, et il pourra s'ajouter plus tard sans rien casser). |
| Dossier `src/` | Oui | Sépare le code des fichiers de config. |
| Cache Components | Non | Nouveau modèle de cache de Next 16, plus subtil, et sa prise en charge par OpenNext (Cloudflare) n'est pas vérifiée. Activable plus tard. |
| Alias d'import | Non (on garde `@/*`) | `@/lib/data` veut dire `src/lib/data`. |
| AGENTS.md | Oui | Consignes de Next.js pour les assistants IA. |
| Feedback anonymisé | Non | Rien n'est envoyé à Vercel. |

Versions installées : Next.js 16.5.0, React 19.3.1, Node 24.21. Les trois `npm warn ERESOLVE` de l'installation sont sans gravité (une bibliothèque d'ESLint attend une version voisine d'une autre, npm s'arrange seul). 0 vulnérabilité.

**Config du projet**

| Fichier | À quoi il sert | En Spring | Ce que tu peux en retenir |
|---|---|---|---|
| `package.json` | La carte d'identité du projet : les bibliothèques (`dependencies` pour le site, `devDependencies` pour les outils) et les commandes (`scripts` : `dev`, `build`, `start`, `lint`) | `pom.xml` | 3 dépendances pour le site (`next`, `react`, `react-dom`), 6 outils (TypeScript, ESLint, les types). |
| `package-lock.json` | Les versions exactes de tout l'arbre des dépendances (338 paquets) | l'arbre de `mvn dependency:tree`, figé | Garantit que le site s'installe à l'identique ailleurs (Jacques, Cloudflare). On ne le modifie jamais à la main. |
| `node_modules/` | Les bibliothèques téléchargées | `~/.m2`, mais propre au projet | Énorme, ignoré par git, recréé avec `npm install`. |
| `tsconfig.json` | Les réglages de TypeScript | les options du compilateur | `strict: true` (le mode le plus exigeant) et l'alias `@/*` → `src/*`. |
| `next.config.ts` | Les réglages de Next.js | `application.properties` | Vide pour l'instant. On y branchera OpenNext (Cloudflare) à l'étape 7. |
| `eslint.config.mjs` | Les règles de qualité du code | Checkstyle, SonarLint | Lancé par `npm run lint`, plus tard par la CI. |
| `next-env.d.ts` | Fichier technique de Next.js pour TypeScript | — | Généré à chaque lancement, **ignoré par git** (il est dans `.gitignore`), on n'y touche pas. |
| `.gitignore` | Ce que git ne doit jamais enregistrer | idem | `node_modules`, `.next` (les builds) et surtout **`.env*`, où iront les clés secrètes**. |
| `AGENTS.md` | Consignes de Next.js pour les assistants IA (« cette version a changé, lis la doc locale dans `node_modules/next/dist/docs/` ») | — | Next le réécrit lui-même à chaque `npm run dev`. On le commite tel quel. |
| `README.md` | La présentation du site : quoi, comment le lancer, où trouver quoi | le README d'un projet Maven | Réécrit le 06/12 (remplace celui de Next.js). |
| `CHANGELOG.md`, `DECISIONS.md`, `ERRORS.md` | Le suivi du code : ce qui change à chaque étape, les choix techniques et pourquoi, les bugs résolus | — | Ajoutés le 06/12, tenus à jour à chaque étape. |
| `GUIDE.md` | Ce guide | — | Mis à jour à chaque étape. |

**Le code** (`src/app/`)

| Fichier | À quoi il sert | Ce que tu peux en retenir |
|---|---|---|
| `layout.tsx` | Le cadre commun à toutes les pages (`<html>`, `<body>`, polices, titre de l'onglet), comme un layout Thymeleaf | `children`, c'est la page en cours qui se glisse dans le `<body>`. `metadata` donne le titre de l'onglet. `LayoutProps<"/">` est un type que Next génère à partir de tes pages (le « Generating route types » de l'installation). À l'étape 2 : `lang="fr"`, nos polices, la barre de navigation et le pied de page. |
| `page.tsx` | La page d'accueil (l'adresse `/`) : une fonction qui renvoie du TSX | Dans l'App Router, **un dossier = une adresse** : `src/app/adherer/page.tsx` sera la page `/adherer`. On écrit `className` et pas `class` (mot réservé en JavaScript). |
| `globals.css` | Le style appliqué à tout le site | Sera remplacé par le `style.css` de la maquette. |
| `page.module.css` | Un **CSS Module** : un style qui ne s'applique qu'au composant qui l'importe (`styles.page`) | Next renomme ses classes pour éviter les collisions entre composants. |
| `favicon.ico` | L'icône de l'onglet | Le simple fait de la placer là suffit. |
| `public/` | Les fichiers servis tels quels | Les 4 icônes SVG de la démo partiront, les photos et le logo CO arriveront ici. |

**Le premier commit** (`f75a71d`, « Initial commit from Create Next App ») : la photo de ce squelette, fait automatiquement par `create-next-app`. Il avait d'abord pris l'identité git globale (adresse perso) ; corrigé avant tout envoi avec `git commit --amend --reset-author`, après avoir réglé l'identité du dépôt : Emmanuel Berté, adresse noreply GitHub. Ce réglage ne vaut que pour ce dépôt.

## Petit lexique

- **Composant** : un morceau de page réutilisable (la barre de navigation, une carte), écrit en TSX (du HTML dans du TypeScript).
- **Route / API** : une adresse du site qui ne renvoie pas une page mais une réponse à un programme (ici : « demande enregistrée » ou « erreur sur tel champ »).
- **Schéma (Zod)** : la description de ce qu'une donnée a le droit de contenir. Une demande qui ne respecte pas le schéma est refusée.
- **Migration** : un fichier SQL qui crée ou modifie la structure de la base. On ne touche jamais la base à la main : tout passe par des migrations, rangées dans le code.
- **TDD** (test d'abord) : on écrit le test qui décrit le comportement voulu, on vérifie qu'il échoue, puis on écrit le code qui le fait passer.
- **CI** : des vérifications automatiques lancées par GitHub à chaque modification (compilation, tests). Si une seule échoue, rien ne part en ligne.
- **Commit** : une étape enregistrée dans l'historique git, avec un message (`feat:` nouvelle fonctionnalité, `fix:` correction, `chore:` entretien, `test:` tests).
