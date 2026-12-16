# Site Conex

Le code du site de Conex, association culturelle lilloise : Accueil, Qui sommes-nous ?, Adhérer (v1), puis Nos actions et Partenaires (v1.1). Le formulaire d'adhésion enregistre les demandes, que le CA étudie.

Next.js 16 (App Router, TypeScript), Supabase pour la base, Cloudflare pour l'hébergement (via OpenNext). La v0 (pages, formulaire inactif) est en ligne depuis le 15/12 sur l'adresse d'aperçu https://conex-site.assoconex.workers.dev.

## Lancer le site

```bash
npm install     # la première fois
npm run dev     # puis http://localhost:3000
npm run build   # vérifier que tout compile
npm run lint    # vérifier la qualité du code
npm test        # les tests (Vitest)
npm run preview # le site comme sur Cloudflare, sur http://localhost:8787
npm run deploy  # mettre en ligne (compte Cloudflare de l'asso)
```

## Où trouver quoi

- **`GUIDE.md`** : le code expliqué fichier par fichier, l'ordre de construction (7 étapes) et un petit lexique. C'est la porte d'entrée.
- **Les docs de projet** (`../projet/`) : accès techniques, sécurité et RGPD, modèle de données, plan de dev, plan de tests, retroplanning.
- **La maquette** (`../maquette/`) : le design validé, repris en composants à l'étape 2.
- **Le suivi** : `CHANGELOG.md` (ce qui change), `DECISIONS.md` (les choix techniques), `ERRORS.md` (les bugs résolus). Le suivi global de l'asso est dans `../../docs/brace/`.

## Dépôt

Dépôt git propre à ce dossier (le dossier Conex, lui, n'est pas versionné). Les commits utilisent l'adresse noreply GitHub. En ligne depuis le 16/12/2026 : https://github.com/assoconex-org/site (dépôt public de l'organisation GitHub de l'asso ; pourquoi public : `DECISIONS.md`). Aucun secret n'y entre jamais.
