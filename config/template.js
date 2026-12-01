const ROLES = [
  // Rôles communautaires
  { key: 'ROLE_VERIFIE', name: 'Membre vérifié' },
  { key: 'ROLE_VALORANT', name: 'VALORANT' },
  { key: 'ROLE_CINEMA', name: 'Septième Art' },
  { key: 'ROLE_BONS_PLANS', name: 'Bons plans' },
  { key: 'ROLE_SURVEILLANCE', name: 'Surveillance' },

  // VALORANT PP
  { key: 'ROLE_JOUEUR_PP', name: 'Joueur PP' },
  { key: 'ROLE_NOTIF_PP', name: 'Notifications PP' },
  { key: 'ORGANIZER_ROLE_ID', name: 'Organisateur' },
  { key: 'WINNER_ROLE_ID', name: 'Vainqueur' },

  // Distinctions communautaires
  { key: 'OG_ROLE_ID', name: 'OG' },
  { key: 'SERVER_TAG_ROLE_ID', name: 'Tag serveur' }
];

const RANK_TIERS = [
  { name: 'Iron', color: 0x777777 },
  { name: 'Bronze', color: 0xA66D42 },
  { name: 'Silver', color: 0xB9C4CC },
  { name: 'Gold', color: 0xE5B849 },
  { name: 'Platinum', color: 0x46B8B8 },
  { name: 'Diamond', color: 0xB58AF0 },
  { name: 'Ascendant', color: 0x36C98A },
  { name: 'Immortal', color: 0xD94268 }
];

const RANK_ROLES = [
  ...RANK_TIERS.flatMap(tier =>
    [1, 2, 3].map(level => ({
      key: `${tier.name}${level}`,
      name: `${tier.name} ${level}`,
      color: tier.color
    }))
  ),

  {
    key: 'Radiant',
    name: 'Radiant',
    color: 0xFFF0A3
  }
];

const { ChannelType } = require('discord.js');

const CATEGORIES = [
  {
    key: 'COMMUNITY_CATEGORY_ID',
    name: 'ESPACE COMMUNAUTAIRE',
    access: 'ROLE_VERIFIE',

    channels: [
      {
        key: 'GENERAL_CHANNEL_ID',
        name: '┃général',
        type: ChannelType.GuildText
      },
      {
        key: 'NEWS_CHANNEL_ID',
        name: '┃actualités',
        type: ChannelType.GuildAnnouncement,
        readOnly: true
      },
      {
        key: 'WELCOME_CHANNEL_ID',
        name: '┃système',
        type: ChannelType.GuildAnnouncement,
        readOnly: true
      },
      {
        key: 'AUTO_CREATE_VC_ID',
        name: 'créer mon salon',
        type: ChannelType.GuildVoice
      },
      {
        key: 'AFK_CHANNEL_ID',
        name: 'AFK',
        type: ChannelType.GuildVoice
      }
    ]
  },

  {
    key: 'VALORANT_CATEGORY_ID',
    name: 'LOBBY VALORANT PP',
    access: 'ROLE_VALORANT',

    channels: [
      {
        key: 'GUIDE_CHANNEL_ID',
        name: '┃guide',
        type: ChannelType.GuildText,
        readOnly: true
      },
      {
        key: 'VALORANT_ACTIVITIES_CHANNEL_ID',
        name: '┃jouer',
        type: ChannelType.GuildAnnouncement,
        readOnly: true
      },
      {
        key: 'LEADERBOARD_CHANNEL_ID',
        name: '┃classement',
        type: ChannelType.GuildText,
        readOnly: true
      },
      {
        key: 'CLIPFARMING_CHANNEL_ID',
        name: '┃clipfarming',
        type: ChannelType.GuildText
      },
      {
        key: 'WAITING_ROOM_ID',
        name: '┃file d’attente',
        type: ChannelType.GuildVoice
      }
    ]
  },

  {
    key: 'CINEMA_CATEGORY_ID',
    name: 'ESPACE SEPTIÈME ART',
    access: 'ROLE_CINEMA',

    channels: [
      {
        key: 'CINEMA_PANEL_CHANNEL_ID',
        name: '┃cinéroulette',
        type: ChannelType.GuildText,
        readOnly: true
      },
      {
        key: 'CINEMA_HISTORY_CHANNEL_ID',
        name: '┃post-séance',
        type: ChannelType.GuildText
      }
    ]
  },

  {
    key: 'WATCH_CATEGORY_ID',
    name: 'BOT DE SURVEILLANCE',
    access: 'ROLE_SURVEILLANCE',

    channels: [
      {
        key: 'WATCH_PANEL_CHANNEL_ID',
        name: '┃panneau-de-contrôle',
        type: ChannelType.GuildText,
        readOnly: true
      }
    ]
  },

  {
    key: 'REFERRALS_CATEGORY_ID',
    name: 'BONS PLANS ET PARRAINAGES',
    access: 'ROLE_BONS_PLANS',

    channels: [
      'boursobank',
      'fortuneo',
      'revolut',
      'trade-republic',
      'trading212',
      'finary',
      'coinbase',
      'swissborg',
      'igraal',
      'joko',
      'winamax',
      'betclic',
      'unibet',
      'pmu',
      'betsson'
].map(name => ({
  key: `REFERRAL_${name}`,
  name: `┃${name}`,
  type: ChannelType.GuildText,
  readOnly: true
}))
  },

  {
    key: 'AIDS_CATEGORY_ID',
    name: 'AIDES ET DROITS',
    access: 'ROLE_BONS_PLANS',

    channels: [
      'pass-culture',
      'prime-activité',
      'contrat-engagement-jeune',
      'rsa-jeune-actif',
      'aides-logement',
      'aides-étudiantes',
      'aide-mobili-jeune',
      'fonds-aide-jeunes',
      'service-civique',
      'aides-mobilité',
      'aides-permis',
      'autres-aides'
].map(name => ({
  key: `AID_${name}`,
  name: `┃${name}`,
  type: ChannelType.GuildText,
  readOnly: true
}))
  },

  {
    key: 'TICKET_CATEGORY_ID',
    name: 'TICKETS EN COURS',
    access: null,
    channels: []
  }
];

const ROOT_CHANNELS = [
  {
    key: 'ONBOARDING_CHANNEL_ID',
    name: '┃onboarding',
    type: ChannelType.GuildText,
    public: true,
    readOnly: true
  }
];

module.exports = {
  ROLES,
  RANK_ROLES,
  CATEGORIES,
  ROOT_CHANNELS
};