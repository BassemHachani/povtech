# POV Tech — site et panneau de contrôle

Site : https://bassemhachani.github.io/povtech/ · Panneau : https://bassemhachani.github.io/povtech/admin/

## Utiliser le panneau

1. Ouvrez **/admin/** et connectez-vous avec votre e-mail.
2. Choisissez une collection :
   - **Articles** : titre, résumé, texte, image, vidéo (YouTube, Vimeo ou MP4, en 16:9 ou 9:16), en français, anglais et arabe.
     Statut : *Publié* (page visible), *Bientôt* (carte d’annonce sans lien), *Brouillon* (caché).
   - **Épisodes** : titre, description, programme, lien vidéo, format 16:9 ou 9:16, miniature, durée.
   - **Pages** : nouvelles pages du site (texte, image, vidéo). Ajoutez-les ensuite au menu.
   - **Réglages → Menu** : ordre des éléments, liens, sous-menus (champ « Sous-menu »).
   - **Réglages → Contact et réseaux sociaux** : e-mail, téléphone, WhatsApp, liens des réseaux.
3. Cliquez sur **Publier**. Le site se met à jour tout seul en 1 à 2 minutes.

Les champs anglais et arabe sont facultatifs : vides, le texte français s’affiche.

## Ce qui reste fixe

Les pages conçues à la main (accueil, Médias, Studio, Galerie, mentions légales) se modifient dans `src/`.

## Structure

- `content/` : tout ce que le panneau modifie (fichiers JSON)
- `src/` : pages et fichiers fixes (CSS, images, script)
- `admin/` : le panneau (Sveltia CMS, compatible Decap) et sa configuration `config.yml`
- `build.mjs` : fabrique le site dans `_site/` (`npm run build`)
- `scripts/lang-sections.mjs` : pages par langue `/ar/`, `/fr/`, `/en/`, `/tr/`, recherche, page 404, flux RSS (`/ar/feed.xml`…)
- `scripts/check.mjs` : vérifie le contenu et les liens (`npm run check`) ; le site n'est pas publié si une erreur est trouvée
- `docs/AUDIT-PHASE-1.md` : audit technique et plan POV Tech 1.0

## Mise en service (une seule fois)

Le site est publié par GitHub Pages : à chaque enregistrement dans le panneau, GitHub Actions (`.github/workflows/pages.yml`) reconstruit et publie le site en 1 à 2 minutes. C'est gratuit et illimité (dépôt public).

Connexion au panneau : ouvrez `/admin/`, choisissez **Se connecter avec un jeton (token)** et collez un jeton GitHub.
Créer le jeton : GitHub → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens* → *Generate new token* ; *Repository access* : **povtech** seulement ; *Permissions* : **Contents : Read and write**. Le navigateur s'en souvient ; ne le partagez jamais.

Formulaire de contact : il ouvre WhatsApp avec le message déjà rempli.

Nom de domaine (option) : GitHub → povtech → *Settings* → *Pages* → *Custom domain*, puis changer `SITE_URL` dans `.github/workflows/pages.yml`.
