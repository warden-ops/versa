# Versa Capital

Site statique de Versa Capital, cabinet-conseil en financement. Le projet est une application Vite (HTML, CSS, JavaScript) avec GSAP, ScrollTrigger, Lenis et split-type.

## Développement

```bash
npm ci
npm run dev
```

Le serveur de développement écoute sur [http://localhost:5180](http://localhost:5180).

## Build

```bash
npm run build
npm run preview
```

`npm run build` écrit le site dans `dist`. `npm run preview` sert ce dossier.

## GitHub Pages

Le domaine personnalisé `versa.roymarketing.ca` sert le site à la racine. `vite.config.js` fixe donc `base` à `/`. Les images dans `index.html` passent par `%BASE_URL%`, pour que les chemins suivent cette base.

Le workflow `.github/workflows/pages.yml` installe les dépendances, lance `npm run build`, puis publie le dossier `dist` sur la branche `gh-pages` à chaque push sur `main`. Une pull request ne déploie pas. La page Carrières (`/carrieres/`) lit `VITE_RECRUTEMENT_FORM_URL` au build. L’adresse `/recrutement/` redirige vers `/carrieres/`. Tant que cette variable est vide, le formulaire ne transmet rien. Voir `docs/recrutement-zoho.md`.

`public/CNAME` contient `versa.roymarketing.ca`. Ce fichier était sur la branche `gh-pages` du dépôt précédent. Il est recopié dans `dist` au build pour que le domaine personnalisé reste attaché au site.

## Témoins (Loi 25)

La bannière est branchée dans `src/temoins.js` pour toutes les pages qui chargent `src/main.js`. Le français et l’anglais suivent `lang` sur `<html>`. Le texte visible est « Ce site utilise des témoins. » ou « This site uses cookies. », suivi du lien vers la politique, puis Refuser et Accepter. Aucun service externe. Le choix (accepté ou refusé) est enregistré dans `localStorage` sous la clé `versa.temoins`, avec `version`, `choice`, `categories` et `timestamp`. Les catégories non essentielles partent désactivées. Augmenter `VERSION` repose la question.

Un script de mesure ou un pixel ne doit pas être un script exécutable. Il ne se charge qu’après un accord :

```html
<script type="text/plain" data-consent="analytics" src="/mesure.js"></script>
```

`analytics` est la seule catégorie activée par Accepter. Une autre valeur de `data-consent` reste inerte tant qu’elle n’est pas ajoutée à `CATEGORIES` dans `src/temoins.js`, avec une nouvelle `VERSION`. Depuis du code déjà présent dans la page : `window.versaTemoins.lorsque('analytics', fn)`. Le lien « Gestion des témoins » ou « Cookie settings » dans le pied de page rouvre la bannière.
