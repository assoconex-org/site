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

## 2026-12-15 — Une seule feuille de style globale, pas de CSS Modules

- **Contexte** : Next.js propose les CSS Modules (un fichier de style par composant, dont les classes sont renommées pour ne pas se mélanger). La maquette a une seule feuille de style, construite comme un système (variables, 7 tailles, grille, règles par largeur d'écran).
- **Choix** : `style.css` de la maquette repris tel quel dans `src/app/globals.css`, chargé une fois par `layout.tsx`.
- **Écarté** : découper en CSS Modules. Pour 3 pages, ça éparpille un système pensé d'un bloc, et ça éloigne le code de la maquette validée.
- **Inconvénient accepté** : toutes les classes sont globales, donc deux composants peuvent se gêner avec le même nom. À surveiller quand le site grandit (v1.1) ; un composant précis pourra passer en CSS Module sans toucher au reste.

## 2026-12-15 — Noms des classes CSS en anglais

- **Contexte** : la maquette mélangeait des classes en français et en anglais.
- **Choix** (Manu) : tout en anglais, comme le reste du code (variables, fonctions, commentaires). Les textes affichés restent en français.
- **Écarté** : garder les noms de la maquette, pour faciliter la comparaison.
- **Inconvénient accepté** : on ne peut plus copier une règle de la maquette sans la renommer.

## 2026-12-15 — `<img>` plutôt que `next/image`

- **Contexte** : `next/image` redimensionne et convertit les images à la volée. Sur Cloudflare, il lui faut le service d'images de Cloudflare (une liaison de plus, et payant au-delà d'un quota).
- **Choix** : de simples balises `<img>`, avec largeur, hauteur et `loading="lazy"` hors du haut de page. La règle ESLint qui l'interdit est coupée dans `eslint.config.mjs`.
- **Écarté** : `next/image` dès la v0, alors que les photos de la maquette pèsent déjà moins de 70 Ko chacune.
- **Inconvénient accepté** : pas de taille adaptée à chaque écran. **À revoir à l'arrivée des photos HD de Micael** (les réduire avant de les poser, ou brancher le service d'images).

## 2026-12-15 — Pas d'indexation en v0

- **Contexte** : la v0 est sur une adresse d'aperçu (`workers.dev`), avec un formulaire inactif. Le vrai site sera sur assoconex.fr.
- **Choix** : `robots: { index: false, follow: false }` dans `layout.tsx` : les moteurs de recherche ne listent pas l'adresse d'aperçu.
- **Écarté** : laisser indexer, au risque que Google retienne l'adresse provisoire plutôt que assoconex.fr.
- **Inconvénient accepté** : **à retirer à la mise en ligne de la v1** sur assoconex.fr (avec un `robots.txt` et un plan du site).

## 2026-12-15 — Formulaire visible mais désactivé en v0

- **Contexte** : la base, les règles du serveur et les mails arrivent avec la v1. La v0 sert à montrer le site au bureau.
- **Choix** : le formulaire est complet et se remplit (on peut tester les blocs qui apparaissent), mais le bouton est désactivé et rien n'est envoyé, avec la phrase « Les adhésions ne sont pas encore ouvertes. ».
- **Écarté** : cacher le formulaire (le bureau n'aurait rien pu relire), ou un formulaire qui fait semblant d'envoyer (trompeur pour un vrai visiteur).
- **Inconvénient accepté** : quelqu'un peut remplir tout le formulaire avant de voir qu'il ne part pas. La phrase est juste sous le bouton.

## 2026-12-15 — Menu mobile à bouton ☰/✕

- **Contexte** : sous 600 px, la barre du haut n'a pas la place pour tous ses liens, et la v1.1 ajoutera deux pages.
- **Choix** (Manu) : « Adhérer » reste visible, et un bouton ☰ ouvre la liste de toutes les pages (il devient ✕ quand le menu est ouvert). Le menu se ferme par Échap ou au changement de page.
- **Écarté** : la barre de la maquette sur téléphone (les liens se serraient, et ne tiendront plus avec 5 pages).
- **Inconvénient accepté** : un peu de JavaScript dans le navigateur (`NavLinks.tsx` est un composant client).

## 2026-12-16 — Dépôt GitHub public

- **Contexte** : le plan v1 prévoyait un dépôt privé avec `main` protégée (pull request et CI obligatoires). Une organisation GitHub gratuite ne peut pas protéger les branches d'un dépôt privé (doc GitHub, vérifiée le 16/12) : il faut GitHub Team.
- **Choix** (Manu) : dépôt **public**, `main` protégée. En parallèle, demande du plan Team gratuit de GitHub for Nonprofits (Conex semble remplir les critères, GitHub vérifie à la main, jusqu'à une semaine).
- **Écarté** : un dépôt privé sans protection (rien n'empêche de pousser sur `main`) ; payer GitHub Team.
- **Inconvénient accepté** : tout le monde peut lire le code. Aucun secret n'y entre jamais (règle du plan v1 : `.dev.vars` en local, secrets Cloudflare en ligne) ; historique vérifié le 16/12 : une seule identité, l'adresse noreply GitHub, aucun secret. Si le plan Team est accordé, le dépôt peut repasser en privé.

## 2026-12-16 — CI : le build plutôt que `tsc --noEmit`

- **Contexte** : le plan v1 prévoyait `tsc --noEmit` dans la CI. Sur un clone neuf, il échoue : les types de routes de Next (`LayoutProps`) ne sont générés qu'au lancement de Next, et ne sont pas dans le dépôt.
- **Choix** : la CI lance `npm run build`. Next y génère les types, vérifie TypeScript, puis affiche chaque page (toutes construites d'avance) : une page qui plante est repérée.
- **Écarté** : `next typegen` puis `tsc --noEmit` (marche, mais vérifie moins).
- **Inconvénient accepté** : une CI un peu plus longue (38 s au total le 16/12), gratuite pour un dépôt public.

## 2026-12-16 — `main` protégée, sans relecture obligatoire

- **Contexte** : le dépôt est public et Jacques va y être invité. Manu doit pouvoir mettre le site à jour à tout moment ; Jacques est bénévole et a son travail à côté.
- **Choix** (Manu) : règle « Protect main » : pull request et CI verte obligatoires, pas de suppression de `main` ni de push forcé, sans exception (propriétaires compris). **Aucune relecture obligatoire, définitivement** : celui qui code fusionne seul dès que la CI est verte ; Jacques relit quand il peut, après coup si besoin.
- **Écarté** : une relecture obligatoire par une autre personne, qui bloquerait une mise à jour urgente faute de relecteur disponible.
- **Inconvénient accepté** : une erreur peut passer si la CI ne la voit pas ; les tests (v1 : base, route, Playwright) sont là pour réduire ce risque.

## 2026-12-16 — Fusion automatique et `npm run ship`

- **Contexte** : avec la protection de `main`, chaque modification demande une branche, une pull request, l'attente de la CI puis la fusion. Manu doit pouvoir mettre le site à jour vite, sans surveiller la CI.
- **Choix** (Manu) : fusion automatique activée sur le dépôt (GitHub fusionne dès que la CI est verte) et suppression automatique des branches fusionnées. Le script `npm run ship` (`scripts/ship.sh`) enchaîne l'envoi de la branche, l'ouverture de la pull request et la demande de fusion automatique.
- **Écarté** : autoriser l'envoi direct sur `main` avec la CI après coup (le code cassé serait déjà dans `main`, puis en ligne quand le déploiement deviendra automatique).
- **Inconvénient accepté** : il faut l'outil `gh`, connecté avec son propre compte.

## 2026-12-18 — Équipe « Responsables du site » : seuls les responsables fusionnent sans approbation

- **Contexte** : Jacques va rejoindre le dépôt. Manu veut fusionner lui-même les pull requests de Jacques, et l'asso nommera sans doute plus tard d'autres responsables du site.
- **Choix** (Manu) : une équipe GitHub « Responsables du site » (droits admin sur le dépôt `site` seulement), et une seconde règle « Review for non-maintainers » qui exige une approbation, avec une exception pour cette équipe (par pull request seulement). La règle « Protect main » (pull request et CI verte) reste sans exception, responsables compris.
- **Écarté** : rendre les futurs responsables propriétaires (Owner) de l'organisation, rôle qui donne tous les pouvoirs sur l'organisation entière ; une simple règle orale « Jacques ouvre, Manu fusionne », non imposée par GitHub.
- **Inconvénient accepté** : deux règles à comprendre au lieu d'une ; ajouter un responsable se fait dans l'équipe, pas dans les règles.

## 2026-12-28 — La logique de l'API reçoit ses outils en paramètre

- **Contexte** : l'API parle à la base, à Turnstile et à Resend. La tester avec les vrais services serait lent et fragile.
- **Choix** : `handler.ts` contient toute la logique et reçoit ses outils en paramètre ; `route.ts` y branche les vrais. Même principe pour la tâche de chaque heure (`run-outbox.ts`, `custom-worker.ts`).
- **Écarté** : remplacer des modules entiers dans les tests (`vi.mock`), qui lie les tests aux chemins des fichiers.
- **Inconvénient accepté** : un petit fichier de branchement en plus à chaque fois.

## 2026-12-28 — Le mail part après la réponse, et une tâche rattrape les échecs

- **Contexte** : si Resend est lent ou en panne, la personne ne doit ni attendre ni perdre sa demande.
- **Choix** : la demande est enregistrée, la réponse part, puis le mail (`waitUntil`). `notified_at` reste vide tant qu'il n'est pas parti ; la tâche de chaque heure renvoie ceux qui manquent. La clé d'idempotence de Resend évite les doublons.
- **Écarté** : une file d'attente Cloudflare (Queues), de trop pour quelques demandes par semaine.
- **Inconvénient accepté** : en cas de panne, le bureau est prévenu avec une heure de retard au plus après le retour du service.

## 2026-12-28 — `EMAIL_TRANSPORT` : `log` ou `resend`

- **Contexte** : les essais ne doivent pas écrire au bureau.
- **Choix** : un réglage par environnement. `log` écrit le mail dans la console (ordinateur, aperçus), `resend` l'envoie. Un réglage absent ou incomplet est une erreur, pas un silence.
- **Écarté** : deviner d'après la présence de la clé Resend : une clé oubliée en production passerait inaperçue.
- **Inconvénient accepté** : une variable de plus à renseigner.

## 2026-12-28 — CSP sans nonce, avec `'unsafe-inline'` pour les scripts

- **Contexte** : Next.js écrit de petits scripts dans chaque page. Pour les autoriser un par un, il faut un code unique par visite (nonce), donc reconstruire chaque page à chaque visite (doc de Next, « Content Security Policy »).
- **Choix** : autoriser les scripts écrits dans la page et garder des pages construites d'avance. Tout le reste est fermé : aucun script d'un autre site, sauf l'anti-robot de Cloudflare.
- **Écarté** : le nonce, qui rend le site plus lent pour un risque faible : aucune page n'affiche ce que les visiteurs écrivent.
- **Inconvénient accepté** : si une faille permettait d'écrire dans une page, la CSP ne bloquerait pas un script écrit sur place. À revoir avec l'espace membre.

## 2026-12-28 — L'indexation dépend de l'adresse

- **Contexte** : le même code tourne sur l'adresse de test, les aperçus et assoconex.fr. Le plan prévoyait de retirer l'interdiction d'indexer au lancement.
- **Choix** : `X-Robots-Tag: noindex` partout sauf sur assoconex.fr (`next.config.ts`).
- **Écarté** : un réglage à changer à la main le jour du lancement, facile à oublier dans un sens comme dans l'autre.
- **Inconvénient accepté** : l'adresse officielle est écrite dans `next.config.ts`.

## 2026-12-28 — L'identifiant de la demande est choisi par le navigateur

- **Contexte** : si la connexion coupe juste après l'enregistrement, la personne voit « Réessaie » et sa demande serait enregistrée deux fois.
- **Choix** : le navigateur donne un identifiant à ses réponses. Les mêmes réponses renvoyées gardent le même, et la base n'enregistre rien si elle le connaît déjà. Des réponses corrigées en reçoivent un nouveau.
- **Écarté** : repérer les doublons par e-mail : une famille peut partager une adresse, et la personne qui se corrige serait bloquée.
- **Inconvénient accepté** : quelqu'un qui corrige puis renvoie après une coupure peut apparaître deux fois ; le bureau garde la dernière.
