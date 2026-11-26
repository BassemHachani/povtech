# POV Tech — site et panneau de contrôle

Site : https://povtech.netlify.app · Panneau : https://povtech.netlify.app/admin/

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
- `admin/` : le panneau (Decap CMS) et sa configuration `config.yml`
- `build.mjs` : fabrique le site dans `_site/` (`npm run build`)

## Mise en service (une seule fois)

1. Netlify → povtech → *Project configuration* → *Build & deploy* → lier ce dépôt GitHub (branche `main`).
2. Netlify → *Identity* → activer ; *Registration* : **Invite only** ; *Services* → **Git Gateway** : activer.
3. Identity → **Invite users** → votre e-mail. Ouvrez l’e-mail reçu, choisissez un mot de passe : vous arrivez dans le panneau.
4. Netlify → *Forms* → activer la détection des formulaires (messages du formulaire de contact).
