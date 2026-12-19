# AZURA GARDENS — site vitrine

Site du jardinier paysagiste **AZURA GARDENS** (Côte d’Azur).
HTML5 + CSS moderne + JavaScript natif, sans dépendance. Hébergé sur **GitHub Pages**.

## Structure

```
src/site.json        ← coordonnées, réseaux sociaux, URL, formulaire (à modifier ici)
src/partials/        ← gabarit commun (en-tête, pied de page, bloc d’appel)
src/pages/           ← une page = un fichier
public/assets/       ← CSS, JS, polices, images (WebP optimisées)
build.mjs            ← assemble les pages dans dist/
```

## Travailler en local

```bash
npm run build      # génère dist/
npm run preview    # génère et sert le site sur http://localhost:4173
```

## Mise en ligne

Site en ligne : **https://azuragardens.github.io** (dépôt `AzuraGardens/azuragardens.github.io`).

```bash
npm run deploy     # génère le site et le publie sur la branche gh-pages
```

Le dépôt utilise le compte GitHub actif de `gh`. Si plusieurs comptes sont connectés sur la machine :
`gh auth switch --user AzuraGardens` avant de publier.

GitHub Pages sert la branche `gh-pages` (Settings → Pages → Source : *Deploy from a branch* → `gh-pages` / root).
Pour une publication automatique à chaque `git push`, voir `outils/github-actions-deploy.yml`
(à placer dans `.github/workflows/` ; nécessite un jeton GitHub avec la permission « workflow »).

### Nom de domaine `azura-gardens.com`

1. Acheter le domaine (OVH, Gandi, Namecheap…).
2. Chez le registrar, créer les enregistrements DNS :
   - `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` `www` → `<compte>.github.io`
3. Dans `src/site.json`, mettre `"url": "https://azura-gardens.com"` et `"customDomain": "azura-gardens.com"`, puis `npm run deploy`.
4. GitHub → Settings → Pages → Custom domain : `azura-gardens.com`, cocher **Enforce HTTPS**.

### Formulaire de devis

Sans configuration, le formulaire prépare le message et l’envoie par **WhatsApp ou SMS** au 07 83 11 43 17.
Pour recevoir les demandes **par e-mail avec les photos** : renseigner
`"formEndpoint": "https://formsubmit.co/VOTRE-EMAIL"` dans `src/site.json`
(valider l’e-mail de confirmation que FormSubmit envoie à la première demande).

## À compléter avant la mise en ligne

- Mentions légales : forme juridique, nom du responsable, adresse, SIRET (`src/pages/mentions-legales.html`).
- Lien exact de la page Facebook (`src/site.json`).
- Communes desservies (`src/pages/a-propos.html`) et horaires (`src/site.json`).
- Crédit d’impôt : confirmer que l’entreprise est déclarée « services à la personne ».
