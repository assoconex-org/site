# ERRORS — site Conex

Bug puis cause puis correctif, cherchable. Ajout uniquement.


## 2026-12-15 — Safari coupe la dernière lettre du grand titre de l'Accueil

- **Symptôme** : dans Safari, le S de « CONNECTS » était coupé sur l'Accueil.
- **Cause** : le titre était dans un bloc `overflow: hidden` (pour l'animation où les lignes montent). Le mot, un peu plus large que sa colonne, débordait et le débordement était coupé.
- **Correctif** : le titre passe sur 7 colonnes, et le bloc ne coupe plus que verticalement (`overflow-y: clip`), ce dont l'animation a besoin. Commit `691af4c`.
- **À retenir** : pour masquer un mouvement vertical, ne couper que l'axe vertical.

## 2026-12-15 — Safari coupe les dernières lettres des zones de texte

- **Symptôme** : sur téléphone, dans Safari, les dernières lettres des lignes du champ « Parle-nous un peu de toi » étaient coupées, et l'exemple (en texte indicatif) était illisible.
- **Cause** : Safari ne réserve pas de marge à droite pour le texte d'un `<textarea>`. Et un texte indicatif long ne tient pas sur un petit écran.
- **Correctif** : une petite marge intérieure à droite, une zone qui grandit avec son texte (là où le navigateur le permet), et l'exemple déplacé sous le champ en texte d'aide toujours visible. Commit `074d8ac`.

## 2026-12-28 — `npm run db:types` remplace les types de la base par un message d'erreur

- **Symptôme** : le build échoue sur `database.types.ts`, qui contient un message de la CLI Supabase.
- **Cause** : Docker était arrêté. La redirection `>` vide le fichier avant même que la commande échoue.
- **Correctif** : la commande écrit dans un fichier temporaire, renommé seulement si elle réussit.

## 2026-12-28 — La console signale un `eval` bloqué par la CSP

- **Symptôme** : sur `/adherer`, Lighthouse relève une violation de `script-src` (`eval`).
- **Cause** : Zod essaie de fabriquer du code pour aller plus vite. La CSP l'interdit ; Zod s'en passe, mais le navigateur le signale.
- **Correctif** : `z.config({ jitless: true })` dans `schema.ts`.
- **À retenir** : invisible avec `npm run dev`, où `eval` est autorisé pour React. La CSP se vérifie sur `npm run preview`.
