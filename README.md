# Client Boost Agency : carte de visite digitale NFC (Popcard)

Carte de visite NFC de **Younes Idrissi, General Manager & Head of Production, Client Boost Agency, Rabat**.
Site statique d'une seule page (React · TypeScript · Vite · Tailwind CSS 4 · Framer Motion · Three.js), sans backend, prêt pour Vercel.

## Développement

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # vérification des types + build dans dist/
npm run preview        # sert dist/ en local
npm run render:assets  # régénère logo.png, og-image.jpg et l'icône (utilise Chrome)
```

Node ≥ 22.6 requis.

## Personnalisation

Toutes les données client sont dans `src/config/business.ts` (schéma documenté dans `types.ts`).

## Données client

- **Confirmés par le client** : Instagram, Facebook, fiche Google (position, immeuble 22, 10025 Rabat) et services (shooting, filmmaking, production publicitaire, création de contenu).
- **WhatsApp, à confirmer** : supposé identique au mobile de la carte (06 61 14 20 90).
- **Site web, à vérifier** : le 28/12/2026, www.clientboostagency.com répondait par une page vide.
- **Fixe** : la fiche Google affiche 08 08 64 79 22, absent de la carte. À ajouter dans `contact.phone2` si le client le souhaite.

## Animations

- `HangingLogo.tsx` : le fil tombe et dessine le logo (SVG + CSS), puis `lib/logoScene.ts` le remplace par sa version 3D, suspendue, à faire tourner au doigt. En pause hors écran. Sans WebGL ou avec « réduire les animations », le SVG reste affiché.
- `CinemaSection.tsx` et `lib/cinemaScene.ts` : au défilement, une caméra de cinéma 3D s'assemble, ouvre son diaphragme, et la page traverse l'objectif. Modélisée en code (3 ko), préparée au premier défilement, en pause hors écran.
- `lib/sceneKit.ts` : lumière et formes communes aux deux scènes 3D.
- `BriefSection.tsx` : le clap se remplit selon les choix, et devient le message WhatsApp.
- `LocationSection.tsx` : bande dorée de la carte imprimée, plan suspendu au même fil.

Le logo a été redessiné d'après la photo de la carte (`ui/logoParts.ts`, `public/brand/logo.svg`). Si le client a le fichier source, le remplacer.

`npm run build` écrit le contenu de la page dans `index.html` (`src/prerender.tsx`) : un composant ne doit pas utiliser `window` pendant son rendu.

## Mise en ligne et carte NFC

1. Déployer sur Vercel (`vercel.json` est prêt), puis renseigner `share.canonicalUrl` si un domaine est ajouté.
2. Avec **NFC Tools**, écrire l'URL finale (`https://…`) sur une puce NTAG213/215/216.
3. Tester sur iPhone et Android avant de verrouiller la puce (irréversible).
