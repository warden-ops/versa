# Formulaires de demande

Inventaire du site, sans changement de comportement. Ce dossier n’est pas une entrée Vite et n’est pas copié dans `dist`. Il n’est pas publié sur GitHub Pages.

Aucune demande réelle n’a été envoyée pour rédiger cette note.

## Compte

30 formulaires peuvent transmettre une demande : 28 demandes de financement et 2 candidatures.

Les boutons « Discuter de mon financement » et « Discuss my financing » n’envoient rien. Ils descendent vers le formulaire de la même page (`#contact`) ou ouvrent `/soumission/` (anglais `/en/quote/`), où se trouve déjà l’un des 28 formulaires.

Les liens `mailto:` du pied de page ouvrent le logiciel de courriel sans les champs du formulaire. Ce n’est pas un envoi du formulaire.

## Demande de financement (28 pages)

Même formulaire, même script (`src/demande.js`), français et anglais.

Avec JavaScript, le visiteur confirme, puis :

- si `VITE_DEMANDE_ENDPOINT` est vide au build (cas du workflow GitHub Pages, qui ne définit pas cette variable) : le navigateur ouvre un `mailto:info@versacapital.ca`. Le sujet est « Demande de financement » en français et « Financing request » en anglais. Le corps reprend les champs remplis. Rien n’est posté vers un serveur ;
- si la variable est une URL `https` (ou `http` sur localhost) : `POST` JSON vers cette URL.

Sans JavaScript, l’attribut du formulaire reste `action="mailto:info@versacapital.ca"` `method="post"` `enctype="text/plain"`.

Le bouton d’envoi est « Envoyer ma demande » (anglais « Send my request »).

| Page | Boutons qui mènent au formulaire, sans l’envoyer |
| --- | --- |
| `/` | « Discuter de mon financement » vers `#contact` (en-tête, hero, bandeau de chiffres) |
| `/financement-equipements/` | vers `#contact` |
| `/financement-equipements-agricoles/` | vers `#contact` |
| `/financement-machinerie-lourde/` | vers `#contact` |
| `/financement-camions-remorques/` | vers `#contact` |
| `/refinancement-equipements/` | vers `#contact` |
| `/fonds-de-roulement/` | vers `#contact` |
| `/credit-bail/` | vers `#contact` |
| `/pret-a-terme/` | vers `#contact` |
| `/affacturage/` | vers `#contact` |
| `/financement-corporatif-strategique/` | vers `#contact` |
| `/soumission/` | vers `#contact` |
| `/contact/` | vers `#contact` |
| `/vincent-lacasse/` | vers `#contact` |
| `/en/` | « Discuss my financing » vers `#contact` |
| `/en/equipment-financing/` | vers `#contact` |
| `/en/agricultural-equipment-financing/` | vers `#contact` |
| `/en/heavy-machinery-financing/` | vers `#contact` |
| `/en/trucks-trailers-financing/` | vers `#contact` |
| `/en/equipment-refinancing/` | vers `#contact` |
| `/en/working-capital/` | vers `#contact` |
| `/en/leasing/` | vers `#contact` |
| `/en/term-loan/` | vers `#contact` |
| `/en/factoring/` | vers `#contact` |
| `/en/corporate-strategic-financing/` | vers `#contact` |
| `/en/quote/` | vers `#contact` |
| `/en/contact/` | vers `#contact` |
| `/en/vincent-lacasse/` | vers `#contact` |

## Pages sans formulaire, bouton vers la soumission (10)

Ces boutons ouvrent une page qui a déjà le formulaire ci-dessus. Ils n’ajoutent pas une destination.

| Page | Bouton | Cible |
| --- | --- | --- |
| `/a-propos/` | Discuter de mon financement | `/soumission/` |
| `/experience-client/` | Discuter de mon financement | `/soumission/` |
| `/faq/` | Discuter de mon financement | `/soumission/` |
| `/temoignages/` | Discuter de mon financement | `/soumission/` |
| `/politique-de-confidentialite/` | Discuter de mon financement | `/soumission/` |
| `/en/about/` | Discuss my financing | `/en/quote/` |
| `/en/client-experience/` | Discuss my financing | `/en/quote/` |
| `/en/faq/` | Discuss my financing | `/en/quote/` |
| `/en/testimonials/` | Discuss my financing | `/en/quote/` |
| `/en/privacy-policy/` | Discuss my financing | `/en/quote/` |

`/carrieres/` a aussi un bouton « Discuter de mon financement » vers `/#contact` (formulaire de l’accueil). `/en/careers/` a l’équivalent vers `/en/#contact`.

## Candidatures (2 pages)

`/carrieres/` et `/en/careers/`. Script `src/recrutement.js`. Bouton « Déposer une candidature » / « Submit an application », ancre `#candidature`.

- Si `VITE_RECRUTEMENT_FORM_URL` est vide au build : le formulaire valide les champs, puis affiche « Le formulaire en ligne n’est pas ouvert. Envoyez votre CV à jlavoie@groupeversa.ca. » (anglais : « The online form is not open. Email your resume to jlavoie@groupeversa.ca. »). Aucun `POST`.
- Si la variable est `https://forms.zohopublic.ca/...` : le navigateur envoie le formulaire en `POST` `multipart/form-data` directement à Zoho Forms (centre Canada). Le workflow `.github/workflows/pages.yml` passe `vars.VITE_RECRUTEMENT_FORM_URL`. Tant que cette variable de dépôt est vide, la publication n’envoie rien à Zoho. La variable n’est pas renseignée par ce dépôt.

Sur ces deux pages, l’adresse affichée pour une question sur une candidature, le lien `mailto:` à côté du formulaire, le message de repli et la phrase de consentement (accès, rectification ou retrait des renseignements de la candidature) pointent vers `jlavoie@groupeversa.ca`. Le pied de page « Nous joindre » reste `info@versacapital.ca`, comme sur les autres pages : c’est le contact général, pas la destination d’une candidature.

Le courriel `fparent@versacapital.ca` (pages contact et politique de confidentialité) sert aux demandes d’accès, de rectification ou de suppression prévues par la politique. Ce n’est pas le formulaire de financement ni celui des candidatures.
