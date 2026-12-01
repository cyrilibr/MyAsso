// Public names and descriptions adapted from https://www.devinci.fr/vie-etudiante/associations-etudiantes/.
// Recruitment accounts and dates remain fictional. Stable demo slugs preserve database references.
export const catalog = [
  {
    slug: 'robotique',
    oldName: 'Atelier Robotique',
    name: 'DaVinciBot',
    category: 'Technologie',
    shortDescription: 'Construction et programmation de robots pour des compétitions.',
    activities: [
      'Robotique',
      'Compétitions'
    ],
    logoPath: '/logos/robotique.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2025/07/1ytsrys-150x150.png'
  },
  {
    slug: 'solidarite',
    oldName: 'Campus Solidaire',
    name: 'LéoLearning',
    category: 'Éducation',
    shortDescription: 'Tutorat et entraide entre étudiants des écoles du Pôle.',
    activities: [
      'Tutorat',
      'Accompagnement scolaire'
    ],
    logoPath: '/logos/solidarite.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/leolearning-150x150.png'
  },
  {
    slug: 'creatif',
    oldName: 'Studio Créatif',
    name: 'De Vinci FabLab',
    category: 'Technologie',
    shortDescription: 'Ateliers de fabrication numérique, de prototypage et d\'impression 3D.',
    activities: [
      'Impression 3D',
      'Ateliers'
    ],
    logoPath: '/logos/creatif.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/fablab-150x150.png'
  },
  {
    slug: 'terre',
    oldName: 'Terre & Avenir',
    name: 'Devinci Durable',
    category: 'Environnement',
    shortDescription: 'Sensibilisation étudiante au développement durable.',
    activities: [
      'Ateliers',
      'Conférences'
    ],
    logoPath: '/logos/terre.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/devdurable-150x150.png'
  },
  {
    slug: 'finance',
    oldName: 'Cercle Finance',
    name: 'Vinci Investments',
    category: 'Finance',
    shortDescription: 'Initiation à la finance et formation complémentaire des étudiants.',
    activities: [
      'Finance',
      'Formation'
    ],
    logoPath: '/logos/finance.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/VinciInvestment-150x150.png'
  },
  {
    slug: 'outdoor',
    oldName: 'Club Outdoor',
    name: 'Vinci Eco Drive',
    category: 'Technologie',
    shortDescription: 'Conception de prototypes automobiles électriques économes en énergie.',
    activities: [
      'Automobile électrique',
      'Compétitions'
    ],
    logoPath: '/logos/outdoor.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/VED-150x150.png'
  },
  {
    slug: 'scene',
    oldName: 'Scène Étudiante',
    name: 'Veni, Vidi, De Vinci (3V)',
    category: 'Vie étudiante',
    shortDescription: 'Intégration et accompagnement des étudiants ingénieurs de l\'ESILV.',
    activities: [
      'Intégration',
      'Entraide'
    ],
    logoPath: '/logos/scene.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/3V-150x150.png'
  },
  {
    slug: 'data',
    oldName: 'Data Explorers',
    name: 'Vinc’IA',
    category: 'Technologie',
    shortDescription: 'Apprentissage pratique de l\'intelligence artificielle à travers des projets.',
    activities: [
      'Intelligence artificielle',
      'Projets'
    ],
    logoPath: '/logos/data.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2025/07/LogoVincIA_FondBlanc-150x150.png'
  },
  {
    slug: 'voix',
    oldName: 'Voix du Campus',
    name: 'DaVinciCode',
    category: 'Technologie',
    shortDescription: 'Découverte de la cybersécurité et participation à des compétitions CTF.',
    activities: [
      'Cybersécurité',
      'CTF'
    ],
    logoPath: '/logos/voix.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/davincicode-150x150.png'
  },
  {
    slug: 'horizon',
    oldName: 'Projet Horizon',
    name: 'ESN DeVinci',
    category: 'International',
    shortDescription: 'Accueil des étudiants internationaux et découverte de la culture française.',
    activities: [
      'Événements',
      'Échanges culturels'
    ],
    logoPath: '/logos/horizon.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/esn_devinci-150x150.png'
  },
  {
    slug: 'jeux',
    oldName: 'Campus Jeux',
    name: 'Devinci Junior',
    category: 'Entrepreneuriat',
    shortDescription: 'Réalisation de missions pour des entreprises et des particuliers.',
    activities: [
      'Études',
      'Conseil'
    ],
    logoPath: '/logos/jeux.png',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2021/07/devinci-junior-150x150.png'
  },
  {
    slug: 'sport',
    oldName: 'Sport Collectif',
    name: 'DaVinciHive',
    category: 'Technologie',
    shortDescription: 'Exploration des drones, des systèmes embarqués et de la vision par ordinateur.',
    activities: [
      'Drones',
      'Systèmes embarqués'
    ],
    logoPath: '/logos/sport.jpg',
    logoSource: 'https://www.devinci.fr/wordpress/wp-content/uploads/2025/07/DaVinciHive_Logo-_Fond_Gris-1-150x150.jpg'
  }
]

export const demoNotice = 'Projet étudiant non officiel. Recrutement, candidatures, dates et entretiens simulés.'

export function catalogFields (entry) {
  return {
    name: entry.name,
    category: entry.category,
    shortDescription: entry.shortDescription,
    description: entry.shortDescription,
    mission: entry.shortDescription,
    activities: entry.activities,
    logoPath: entry.logoPath,
    contactLinks: ['https://www.devinci.fr/vie-etudiante/associations-etudiantes/'],
    published: true,
    recruitmentInfo: demoNotice
  }
}
