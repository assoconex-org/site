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
