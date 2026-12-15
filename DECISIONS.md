# DECISIONS — site Conex

Pourquoi chaque choix structurel, et ce qui a été écarté. Ajout uniquement.

Les choix faits avant le code (stack Next.js + Supabase + Cloudflare, `lib/data/` + routes REST, tests, accès) sont dans le suivi de Conex : `../../docs/brace/DECISIONS.md`, entrées du 20/11 au 04/12/2026. Ce fichier prend la suite pour les choix propres au code.

## 2026-12-04 — Le vrai Next.js, pas vinext

- **Contexte** : la commande de Cloudflare (`npm create cloudflare --framework=next`) génère maintenant vinext, une réimplémentation expérimentale de Next.js sur Vite.
- **Choix** : le vrai Next.js, créé avec `create-next-app`. L'adaptateur OpenNext s'ajoute à la mise en ligne (étape 7).
- **Écarté** : vinext, expérimental, alors que le cadrage prévoit Next.js avec OpenNext, plus mûr et documenté.
- **Inconvénient accepté** : le branchement sur Cloudflare se fait à la main plus tard, au lieu d'être prêt dès la création.

## 2026-12-04 — Pas de Tailwind, la feuille de style de la maquette

- **Contexte** : `create-next-app` propose Tailwind CSS. La maquette a déjà sa feuille de style, avec un système visuel complet (3 polices, 7 tailles, échelle d'espacement, grille de 12 colonnes).
- **Choix** (Manu, après comparaison) : pas de Tailwind. On reprend `style.css` de la maquette.
- **Écarté** : Tailwind, qui a du sens sur un gros projet, pas sur 3 à 5 pages.
- **Inconvénient accepté** : aucun pour l'instant. Tailwind pourra s'ajouter plus tard sans rien casser.

## 2026-12-04 — Cache Components désactivé

- **Contexte** : Next.js 16 propose un nouveau modèle de cache (Cache Components).
- **Choix** : désactivé.
- **Écarté** : l'activer dès le départ. Le modèle est plus subtil, et sa prise en charge par OpenNext (Cloudflare) n'est pas vérifiée.
- **Inconvénient accepté** : on s'en passe pour l'instant. Il s'active plus tard si besoin.

## 2026-12-04 — Identité des commits : l'adresse noreply GitHub

- **Contexte** : `create-next-app` a fait le premier commit avec l'identité git globale de Manu, qui porte son adresse perso.
- **Choix** : identité réglée pour ce dépôt seulement (Emmanuel Berté, adresse noreply GitHub), et premier commit corrigé avant tout envoi.
- **Écarté** : garder l'adresse perso, qui serait visible par tous dans l'historique d'un dépôt de l'asso.
- **Inconvénient accepté** : à refaire si le dépôt est recloné ailleurs (le réglage ne vaut que pour ce dossier).

## 2026-12-15 — Indentation à 4 espaces, fixée par `.editorconfig`

- **Contexte** : `create-next-app` génère du code indenté à 2 espaces ; WebStorm indentait à 4.
- **Choix** (Manu) : 4 espaces pour le code (TypeScript, CSS, JS, JSON), écrits dans `.editorconfig`, que WebStorm, VS Code et la plupart des éditeurs lisent seuls. Fichiers existants convertis.
- **Exceptions** : `package.json`, `package-lock.json` et les fichiers YAML restent à 2 espaces (npm et les outils YAML les écrivent ainsi).
- **Inconvénient accepté** : les exemples des docs de Next et des bibliothèques sont à 2 espaces ; on les réindente en les copiant (`⌥⌘L` dans WebStorm).

## 2026-12-15 — Tailles en `rem`, pas en `px`

- **Contexte** : la maquette écrivait les tailles de texte, l'échelle d'espacement et la hauteur des boutons en pixels. Les pixels ignorent le réglage « taille du texte » du navigateur, que changent les personnes qui voient mal.
- **Choix** (Manu) : `rem` (1rem = la taille de texte du visiteur, 16 px par défaut) pour le texte, les espacements et la hauteur des contrôles ; `em` pour l'espacement des lettres ; `vw` seulement dans les `clamp()` ; `px` seulement pour ce qui ne doit pas grossir (filets, contours, flou, petits décalages d'animation, largeur maximale de 1 680 px, points de rupture). Règles écrites en tête de `globals.css`.
- **Écarté** : `%` et `em` pour les tailles de texte (ils se multiplient d'un parent à l'autre).
- **Inconvénient accepté** : aucun à l'écran avec les réglages par défaut (valeurs identiques à 16 px) ; les points de rupture restent en `px`.

## 2026-12-15 — Pas d'apparition au défilement en v0

- **Contexte** : la maquette faisait apparaître les blocs en fondu au défilement, en CSS pur (`animation-timeline: view()`). Dans Safari, l'effet reste bloqué à moitié (titre gris) quand on revient sur une page par un lien.
- **Choix** (Manu) : on retire l'effet pour l'instant ; les blocs sont visibles d'emblée. Les animations au défilement seront reprises en v2 (BACKLOG : animations avancées).
- **Écarté** : un petit script (IntersectionObserver) qui aurait marché partout, jugé inutile avant le chantier animations de la v2.
- **Inconvénient accepté** : un peu moins de mouvement que la maquette. La montée du titre « Art connects people » reste.
