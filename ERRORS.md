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
