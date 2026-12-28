import type { BusinessConfig } from './types'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CLIENT BOOST AGENCY — Digital marketing & advertising, Rabat
 *  All client data for this card lives here. See README.md › Personnalisation.
 *
 *  Sources : carte de visite imprimée (source-photos/) et profil Instagram
 *  @clientboostagency, services et liens communiqués par le client, fiche Google.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const business: BusinessConfig = {
  company: {
    name: 'Client Boost Agency',
    activity: 'Digital Marketing Advertising',
    slogan: 'Shooting photo et vidéo, filmmaking, production publicitaire et création de contenu à Rabat.',
    eyebrow: 'Rabat, Maroc',
  },

  logo: {
    // Emblème redessiné en vectoriel d’après la carte imprimée.
    // logo.png (rendu du SVG) sert à la carte PDF et à l’image de partage.
    src: '/brand/logo.svg',
    width: 825,
    height: 630,
    alt: 'Client Boost Agency',
    wordmark: { primary: 'CLIENT BOOST AGENCY', secondary: 'DIGITAL MARKETING ADVERTISING' },
  },

  profile: {
    firstName: 'Younes',
    lastName: 'Idrissi',
    role: 'General Manager',
    qualification: 'Head of Production',
  },

  contact: {
    phone: '+212661142090',
    phoneDisplay: '06 61 14 20 90',
    // WhatsApp : même numéro que le mobile de la carte. À CONFIRMER avec le client.
    whatsapp: '212661142090',
    email: 'yidrissi@clientboostagency.com',
    website: 'https://www.clientboostagency.com',
    websiteDisplay: 'www.clientboostagency.com',
    address: {
      // Adresse de la fiche Google de l’agence.
      street: 'Avenue Moulay Rachid, Hassan',
      details: '1er étage, imm. 22, app. 3',
      city: 'Rabat',
      postalCode: '10025',
      country: 'Maroc',
    },
    // Fiche Google « CLIENT BOOST AGENCY », communiquée par le client (https://share.google/x8ADoj9eajTvrYZwC).
    geo: { lat: 34.0202774, lng: -6.831001 },
    mapsCid: '1397066588235946660',
  },

  // Couleurs de la carte : anthracite, jaune d’or, et cuivre (logo du verso).
  theme: {
    background: '#262832',
    soft: '#31343F',
    primary: '#F2B632',
    primaryDark: '#E3A01F',
    rose: '#B07F4C',
    ink: '#F7F4EC',
    surface: '#2D303B',
    onPrimary: '#22242D',
    muted: '#B9BAC4',
    line: '#444857',
    gold: '#F2B632',
    scheme: 'dark',
  },

  cinema: {
    title: 'De l’idée à l’écran.',
    // Services communiqués par le client.
    lines: ['Shooting photo & vidéo', 'Filmmaking', 'Production publicitaire', 'Création de contenu'],
    cue: 'Moteur…',
  },

  brief: {
    title: 'Votre projet ? Action !',
    subtitle: 'Remplissez le clap, il devient votre message WhatsApp.',
    needsLabel: 'Que voulez-vous tourner, créer ou lancer ?',
    // Les quatre premiers : texte du client. Branding et Événements : profil Instagram.
    needs: [
      { id: 'shooting', title: 'Shooting photo & vidéo', icon: 'shooting' },
      { id: 'film', title: 'Filmmaking', icon: 'film' },
      { id: 'ads', title: 'Production publicitaire', icon: 'ads' },
      { id: 'content', title: 'Création de contenu', icon: 'content' },
      { id: 'branding', title: 'Branding', icon: 'branding' },
      { id: 'events', title: 'Événements', icon: 'events' },
    ],
    timingLabel: 'Pour quand ?',
    timings: ['Dès que possible', 'Ce mois-ci', 'Plus tard'],
    cta: 'Envoyer le brief',
    greeting: 'Bonjour Younes, voici mon projet pour Client Boost Agency.',
  },

  quote: {
    cta: 'Écrire',
    whatsappMessage: 'Bonjour Younes, je souhaite parler d’un projet avec Client Boost Agency.',
  },

  share: {
    // Final production URL (custom domain or *.vercel.app).
    // Leave empty to always use the URL the page is opened from.
    canonicalUrl: '',
    title: 'Younes Idrissi, Client Boost Agency',
    text: 'Carte de visite digitale de Younes Idrissi, General Manager de Client Boost Agency à Rabat.',
  },

  // Liens communiqués par le client.
  social: [
    { label: 'Instagram', url: 'https://www.instagram.com/clientboostagency/', icon: 'instagram', handle: '@clientboostagency' },
    { label: 'Facebook', url: 'https://www.facebook.com/clientboostagencycba/', icon: 'facebook' },
  ],

  seo: {
    title: 'Younes Idrissi | Client Boost Agency, Rabat',
    description: 'Client Boost Agency, Rabat : shooting photo et vidéo, filmmaking, production publicitaire, création de contenu. Contact : Younes Idrissi, General Manager et Head of Production, 06 61 14 20 90.',
  },

  popcard: {
    showBranding: false,
    url: '',
  },
}

export default business
