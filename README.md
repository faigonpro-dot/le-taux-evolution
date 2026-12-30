# Le taux d'évolution — Application pédagogique interactive

Application web interactive conçue pour les élèves de **Bac Pro MCV & Tertiaire** afin d'apprendre à calculer, comprendre et analyser le taux d'évolution dans des situations professionnelles variées.

## Fonctionnalités

- **Présentation et cours** : choix de la notation de formule (*N et N-1*, *Après et Avant*, *Récent et Ancien*), exemples chiffrés et vocabulaire professionnel.
- **Simulateur interactif** : calcul guidé en direct avec interprétation automatique.
- **Exercices d'entraînement** : tableaux de ventes et mises en situation professionnelles aléatoires.
- **Étude de cas guidée** : 5 entreprises réelles et données aléatoires, progression en 4 étapes, diagnostic pas à pas et export du dossier corrigé en PDF.
- **Évaluation des compétences** : 5 étapes verrouillées sans aide, tirage aléatoire anti-répétition, bilan par niveaux de maîtrise en couleur, corrigé détaillé et export PDF.

## Publication directe sur GitHub Pages (sans GitHub Actions)

Le dossier **`docs/`** contient déjà la version HTML compilée et prête à l'emploi (compatible avec n'importe quel nom de dépôt grâce aux chemins relatifs).

1. Envoyez le projet sur GitHub (branche `main`).
2. Sur GitHub, ouvrez **Settings** (Paramètres) → **Pages**.
3. Dans **Build and deployment → Source**, laissez **Deploy from a branch**.
4. Sélectionnez la branche **`main`** puis le dossier **`/docs`**, et cliquez sur **Save**.
5. Après quelques secondes, GitHub affiche votre lien public prêt à partager avec vos élèves :
   `https://<votre-identifiant>.github.io/<nom-du-depot>/`

## Développement local

```bash
npm install
npm run dev
```

Pour recompiler l'application (met automatiquement à jour `dist/` et `docs/`) :

```bash
npm run build
```
