require('dotenv').config();
const sharp = require('sharp');
const fs = require('fs');
const path = require('path'); // ← mettre path avant son utilisation
const cheerio = require('cheerio/slim');
const { PRIVATE_TASTE_USER, extractRssTaste } = require('./letterboxd-taste');
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const Points = require('./models/Points');
const RiotUser = require('./models/RiotUser');
const Moderation = require('./models/Moderation');
const Config = require('./models/Config');
const Game = require('./models/Game');
const Clip = require('./models/Clip');
const maps = require('./config/maps');
const SERVER = require('./config/server');
const EMOJIS = SERVER.EMOJIS;
const PP_TEAM_EMOJIS = {
  ATTACK: '<:attack:1544390412246974605>',
  DEFENSE: '<:defense:1544390421113995274>',
  SPECTATOR: '<:eye:1466971941490528430>',
  VS: '<:vs:1493359717001724044>',
  INVISIBLE: '<:invisible:1465704930160410847>'
};
const SYSTEM_EMOJIS = {
  JOIN: '<:member_join:1579538913356419282>',
  LEAVE: '<:member_leave:1579538929315741706>',
  TIMEOUT: '<:member_timeout:1579538949569781811>',
  BAN: '<:member_ban:1579538963431952436>',
  RESTRICTED: '<:member_restricted:1579538975805153450>'
};
const mongoose = require('mongoose');

const {
  connectDatabase
} = require('./config/database');

async function initMongo() {
  await connectDatabase();
}
const http = require('http');
const { createDotWidgetService, createDiscordMembershipObserver } = require('./dot-widgets');
const dotWidgetService = createDotWidgetService({
  Config,
  findProfile: async (guildId, username) => {
    const rows = await LetterboxdProfile.find({ guildId, username }).limit(2).lean();
    return rows.length === 1 ? rows[0] : null;
  },
  findTracking: key => LetterboxdWatchlistTracking.findOne(key).lean(),
  getWatched: (username, options) => {
    if (letterboxdWatchedPending.has(username)) throw new Error('Synchronisation déjà en cours');
    return getLetterboxdWatchedFilms(username, options);
  },
  getWatchlist: getLetterboxdWatchlist,
  getTop500: getLetterboxdTop500,
  getDetails: film => getLetterboxdMovieDetails(film, { strictIdentity: true }),
  getDiscordLive: guildId => {
    if (!client.isReady()) return null;
    const guild = client.guilds.cache.get(guildId);
    if (!guild || !guild.available || guild.id !== guildId) return null;
    return {
      members: guild.memberCount,
      voiceUsers: guild.voiceStates.cache.filter(state => Boolean(state.channelId)).size,
      botActive: true
    };
  },
  syncTracking: syncLetterboxdWatchlistTracking
});
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('OK');
  }

  if (req.url === '/dot-widgets/finances' || req.url === '/dot-widgets' || req.url === '/dot-widgets/letterboxd-preferences' || req.url === '/dot-widgets/film' || req.url.startsWith('/dot-widgets/film?')) {
    void dotWidgetService.handle(req, res).catch(() => {
      if (!res.headersSent) {
        res.writeHead(503, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
        res.end('Unavailable');
      } else {
        res.destroy();
      }
    });
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Bot is running');
}).listen(PORT, () => {
  console.log(`Health server running on port ${PORT}`);
});
const TEST_MODE = false;
const { 
  Client,
  GatewayIntentBits,
  ChannelType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  REST,
  Routes,
  PermissionFlagsBits,
  PermissionsBitField,
    StringSelectMenuBuilder,
UserSelectMenuBuilder,
  escapeMarkdown,
  ContainerBuilder,
  TextDisplayBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  MessageFlags,
  SectionBuilder,
  ThumbnailBuilder,
    AttachmentBuilder,

  Events,
  Partials,
} = require('discord.js');
const rankEmojis = SERVER.RANK_EMOJIS;
const RANK_ROLES = SERVER.RANK_ROLES;
    const RANK_UP_ORDER = [
  'Iron1',
  'Iron2',
  'Iron3',
  'Bronze1',
  'Bronze2',
  'Bronze3',
  'Silver1',
  'Silver2',
  'Silver3',
  'Gold1',
  'Gold2',
  'Gold3',
  'Platinum1',
  'Platinum2',
  'Platinum3',
  'Diamond1',
  'Diamond2',
  'Diamond3',
  'Ascendant1',
  'Ascendant2',
  'Ascendant3',
  'Immortal1',
  'Immortal2',
  'Immortal3',
  'Radiant'
];
const RANK_LABELS = {
  Iron1: 'Iron 1',
  Iron2: 'Iron 2',
  Iron3: 'Iron 3',
  Bronze1: 'Bronze 1',
  Bronze2: 'Bronze 2',
  Bronze3: 'Bronze 3',
  Silver1: 'Silver 1',
  Silver2: 'Silver 2',
  Silver3: 'Silver 3',
  Gold1: 'Gold 1',
  Gold2: 'Gold 2',
  Gold3: 'Gold 3',
  Platinum1: 'Platinum 1',
  Platinum2: 'Platinum 2',
  Platinum3: 'Platinum 3',
  Diamond1: 'Diamond 1',
  Diamond2: 'Diamond 2',
  Diamond3: 'Diamond 3',
  Ascendant1: 'Ascendant 1',
  Ascendant2: 'Ascendant 2',
  Ascendant3: 'Ascendant 3',
  Immortal1: 'Immortal 1',
  Immortal2: 'Immortal 2',
  Immortal3: 'Immortal 3',
  Radiant: 'Radiant'
};
function getMemberRankKey(member) {
  return Object.entries(RANK_ROLES).find(
    ([, roleId]) => member.roles.cache.has(roleId)
  )?.[0] || null;
}
const RANK_ORDER = {
  'Radiant': 1, 
  'Immortal 3': 2, 'Immortal 2': 3, 'Immortal 1': 4,
  'Ascendant 3': 5, 'Ascendant 2': 6, 'Ascendant 1': 7,
  'Diamond 3': 8, 'Diamond 2': 9, 'Diamond 1': 10,
  'Platinum 3': 11, 'Platinum 2': 12, 'Platinum 1': 13,
  'Gold 3': 14, 'Gold 2': 15, 'Gold 1': 16,
  'Silver 3': 17, 'Silver 2': 18, 'Silver 1': 19,
  'Bronze 3': 20, 'Bronze 2': 21, 'Bronze 1': 22,
  'Iron 3': 23, 'Iron 2': 24, 'Iron 1': 25};
function getRankEmojiFromMember(member) {
  if (!member) return rankEmojis.Unranked || '';
  const rankKey = Object.entries(RANK_ROLES).find(
    ([, roleId]) => member.roles.cache.has(roleId)
  )?.[0];
  if (!rankKey) {
    return rankEmojis.Unranked || '';
  }
  const emojiKey = rankKey.replace(/([A-Za-z]+)(\d)$/, '$1 $2');
  return rankEmojis[emojiKey] || '';
}
const MIN_ACCOUNT_AGE_DAYS = 3;
function formatAccountAge(createdAt) {
  const diffMs = Date.now() - createdAt.getTime();

  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (minutes < 60) {
    return `${Math.max(1, minutes)} minute${minutes > 1 ? 's' : ''}`;
  }

  if (hours < 24) {
    return `${hours} heure${hours > 1 ? 's' : ''}`;
  }

  return `${days} jour${days > 1 ? 's' : ''}`;
}

const CLIPFARMING_CHANNEL_ID = SERVER.CLIPFARMING_CHANNEL_ID;
const VALORANT_LOBBY_CATEGORY_ID = '1462477754208616750';
const spamMap = new Map();
const spamStrikeMap = new Map();
const SPAM_INTERVAL = 5000; // 5 secondes
const STRIKE_WINDOW_MS = 24 * 60 * 60 * 1000; // 24h
const SERVER_TAG_ROLE_ID = SERVER.SERVER_TAG_ROLE_ID;
const SERVER_TAG_GUILD_ID = process.env.GUILD_ID;
const saveTimeouts = new Map();
const gamePersistenceQueues = new Map();
const deletedGameIds = new Set();
function getActiveStrike(strikeMap, userId, now = Date.now()) {
  const data = strikeMap.get(userId);

  if (!data) {
    return 0;
  }

  if ((now - data.lastStrikeAt) > STRIKE_WINDOW_MS) {
    strikeMap.delete(userId);
    return 0;
  }

  return data.count;
}
function addStrike(strikeMap, userId, now = Date.now()) {
  const current = getActiveStrike(strikeMap, userId, now);

  strikeMap.set(userId, {
    count: current + 1,
    lastStrikeAt: now
  });
}
function getSpamPenalty(strike) {
  if (strike >= 2) {
    return {
      limit: 4,
      durationMs: 60 * 60 * 1000,
      label: '1 heure'
    };
  }

  if (strike === 1) {
    return {
      limit: 5,
      durationMs: 5 * 60 * 1000,
      label: '5 minutes'
    };
  }

  return {
    limit: 7,
    durationMs: 60 * 1000,
    label: '1 minute'
  };
}
function saveGameDebounced(game) {
  if (!game?.id || deletedGameIds.has(game.id)) return;

  const existingTimeout = saveTimeouts.get(game.id);

  if (existingTimeout) {
    clearTimeout(existingTimeout);
  }

  const timeout = setTimeout(async () => {
    try {
      if (!deletedGameIds.has(game.id)) {
        await saveGame(game);
      }
    } catch (err) {
      console.error(
        `❌ Sauvegarde échouée pour la partie ${game.id} :`,
        err
      );

      setTimeout(() => {
        if (
          !deletedGameIds.has(game.id) &&
          !saveTimeouts.has(game.id)
        ) {
          saveGameDebounced(game);
        }
      }, 5000);

    } finally {
      if (saveTimeouts.get(game.id) === timeout) {
        saveTimeouts.delete(game.id);
      }
    }
  }, 300);

  saveTimeouts.set(game.id, timeout);
}

function extractUrls(content = '') {
  return content.match(/https?:\/\/[^\s]+/gi) || [];
}
function isGifUrl(url = '') {
  const u = url.toLowerCase();

  return (
    // Fichier GIF direct
    u.endsWith('.gif') ||
    u.includes('.gif?') ||
    u.includes('.gif#') ||

    // Tenor
    u.includes('tenor.com') ||
    u.includes('media.tenor.com') ||

    // Giphy
    u.includes('giphy.com') ||
    u.includes('media.giphy.com') ||

    // Klipy
    u.includes('klipy.com/gif/') ||
    u.includes('klipy.com/gifs/') ||

    // Autres URLs explicitement orientées GIF
    u.includes('/gif/') ||
    u.includes('/gifs/')
  );
}


function messageContainsBlockedGif(message) {

  const urls = extractUrls(message.content);
  const attachments = [...message.attachments.values()];

  const gifInText = urls.some(url => isGifUrl(url));

  const gifInAttachments = attachments.some(att => {
    const name = (att.name || '').toLowerCase();
    const contentType = (att.contentType || '').toLowerCase();
    const url = (att.url || '').toLowerCase();

    return (
      name.endsWith('.gif') ||
      contentType.includes('gif') ||
      isGifUrl(url)
    );
  });

  return gifInText || gifInAttachments;
}

function containsRealText(content = '') {
  const cleaned = content
    // Emojis Discord custom
    .replace(/<a?:\w+:\d+>/g, '')

    // Emojis Unicode
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/[\uFE0F\u200D]/g, '')

    // Espaces
    .trim();

  return cleaned.length > 0;
}




const registrationUpdateTimeouts = new Map();
const registrationUpdateQueues = new Map();

function scheduleRegistrationUpdate(guild, game) {
  if (!game?.id) return;

  const existing = registrationUpdateTimeouts.get(game.id);
  if (existing) clearTimeout(existing);

  const timeout = setTimeout(async () => {
    try {
      // Sérialiser les modifications du même message pour éviter les mises à jour concurrentes.
      const previous = registrationUpdateQueues.get(game.id) || Promise.resolve();
      const current = previous.catch(() => {}).then(() => updateRegistrationEmbed(guild, game));
      registrationUpdateQueues.set(game.id, current);
      try {
        await current;
      } finally {
        if (registrationUpdateQueues.get(game.id) === current) {
          registrationUpdateQueues.delete(game.id);
        }
      }
    } catch (err) {
      console.error('Erreur debounce update registration:', err);
    } finally {
      if (
        registrationUpdateTimeouts.get(game.id) === timeout
      ) {
        registrationUpdateTimeouts.delete(game.id);
      }
    }
  }, 200);

  registrationUpdateTimeouts.set(game.id, timeout);
}




// ===== BUILD PLAYER LIST =====
async function buildPlayerList(guild, playerIds, game) {
  if (!playerIds.length) return '-# ᴀᴜᴄᴜɴ';

  let annotations = new Map();

  try {
annotations = await getPPPlayerAnnotations(
  guild,
  playerIds,
  game
);
  } catch (error) {
    console.error(
      'Erreur annotations préparation PP :',
      error
    );
  }

  const list = await Promise.all(playerIds.map(async id => {
    const member = guild.members.cache.get(id) ||
      await guild.members.fetch(id).catch(() => null);

    let rankEmoji = rankEmojis.Unranked;
    let rankValue = 1000;

    if (member) {
      const rankRole = member.roles.cache
        .filter(role => RANK_ORDER[role.name] !== undefined)
        .sort((a, b) => RANK_ORDER[a.name] - RANK_ORDER[b.name])
        .first();

      if (rankRole) {
        rankEmoji = rankEmojis[rankRole.name] || rankEmojis.Unranked;
        rankValue = RANK_ORDER[rankRole.name];
      }
    }

    return {
      id,
      mention: `<@${id}>`,
      emoji: rankEmoji,
      rankValue,
      communityBadge: getPPCommunityBadge(member),
annotation: annotations.get(id) || ''
    };
  }));

  list.sort((a, b) => a.rankValue - b.rankValue);

return list.map(p =>
  `-# ${p.emoji} ${p.mention}${p.communityBadge || ''}` +
  (p.annotation ? ` *${p.annotation}*` : '')
).join('\n');
}

// ===== UPDATE REGISTRATION EMBED =====
async function updateRegistrationEmbed(guild, game) {
  try {
    const registrationChannel = guild.channels.cache.get(game.channelId);
    if (!registrationChannel?.isTextBased()) return;

    let registrationMsg;
    try { registrationMsg = await registrationChannel.messages.fetch(game.messageId || game.id); } 
    catch { registrationMsg = null; }

    if (!registrationMsg) return;

    // Rename only a waiting PP voice using the former exact naming convention.
    const groupCode = String(game.valorantCode || '').toUpperCase();
    const waitingVoice = guild.channels.cache.get(game.waitingVC);
    if (/^[A-Z0-9]{6}$/.test(groupCode) && waitingVoice?.name === `┃préparation┃${groupCode}`) {
      try { await waitingVoice.setName(`┃préparation ${groupCode}`); }
      catch (error) { console.warn('Renommage vocal préparation PP :', error.message); }
    }

    const playersText = await buildPlayerList(
  guild,
  game.players,
  game
);
    const spectatorCount = game.spectators ? Object.keys(game.spectators).length : 0;
    const remaining = Math.max(0, 10 - (game.players.length + spectatorCount));

    const votes = game.changeMapVotes?.length || 0;
    const needed = 6;

    const creatorMember = guild.members.cache.get(game.creatorId);
    const creatorDisplayName = creatorMember?.displayName || game.creatorName || 'Inconnu';

    const container = buildAnnounceContainer({
  waitingVCId: game.waitingVC,
  mode: '5v5',
  code: game.valorantCode,
  organisateur: creatorDisplayName,
  remaining,
  votes,
  needed,
  playersText,
  mapName: game.mapName,
  mapImage: game.mapImage,
  footerIcon:
    game.creatorAvatar ||
    guild.iconURL({ dynamic: true, size: 32 })
});

const row = new ActionRowBuilder().addComponents(

  new ButtonBuilder()
    .setCustomId('change_map')
    .setLabel('Voter pour changer la map')
    .setStyle(ButtonStyle.Secondary),

  new ButtonBuilder()
    .setCustomId('start')
    .setLabel('Lancer l\'équilibrage IA')
    .setStyle(ButtonStyle.Secondary),

  new ButtonBuilder()
    .setCustomId('pp_reping')
    .setLabel('Reping')
    .setStyle(ButtonStyle.Secondary),

  new ButtonBuilder()
    .setCustomId('cancel_registration')
    .setLabel('Annuler la partie')
    .setStyle(ButtonStyle.Secondary)
);

container.addActionRowComponents(row);

const hasCurrentMapAttachment = registrationMsg.attachments.some(
  attachment => attachment.name === game.mapImage
);

const editPayload = {
  components: [container]
};

if (!hasCurrentMapAttachment) {
  editPayload.files = [{
    attachment: `./assets/maps/${game.mapImage}`,
    name: game.mapImage
  }];
}

await registrationMsg.edit(editPayload);

  } catch (err) {
    if (err.code !== 10008) console.error('Erreur update embed PARTIE CRÉÉE:', err);
  }
}


const {
  ROLE_VERIFIE,
  ROLE_VALORANT
} = SERVER;

const MUSIC_CONFIG = {
  categoryId: '1579544636337295362',
  panelChannelId: '1579544904630141083',
  jamChannelId: '1579544942668152883',
  playlistsChannelId: '1579544968614125658',
  roleId: '1579545077620023558',
  emoji: '<:music:1579546466362597497>',
panelEmoji: '<:music:1493618464571789554>'
};

const PROMO_CONFIG = {
  channelId: '1579544167087087688',
  roleId: SERVER.ROLE_BONS_PLANS,
  emoji: '<:promocode:1577386635992236234>',
  cacheDuration: 30 * 60 * 1000,
  maxResults: 5
};

const PERSONALIZATION_CONFIG = {
  channelId: SERVER.ONBOARDING_CHANNEL_ID,

  interests: [
    {
      roleId: ROLE_VALORANT,
      label: 'VALORANT PP',
      emoji: EMOJIS.VALORANT,
      description: "Parties 5v5 équilibrées avec l'IA, classement, clips"
    },
    {
      roleId: SERVER.ROLE_CINEMA,
      label: 'Septième Art',
      emoji: '<:cinema:1577272813331415111>',
      description: 'Cinéroulette, suivi Letterboxd, watchparties'
    },
    {
      roleId: SERVER.ROLE_SURVEILLANCE,
      label: 'Radar',
      emoji: '<:surveillance:1579964817400397914>',
      description: "Bots d'alertes Vinted, Leboncoin et eBay"
    },
    {
      roleId: SERVER.ROLE_BONS_PLANS,
      label: 'Opportunités',
      emoji: EMOJIS.BONS_PLANS,
      description: 'Parrainages, promotions, réductions'
    }
  ],

  upcoming: [
    {
      label: 'Studio',
      emoji: '<:studio:1493618464571789554>',
      description: 'Partage de playlists Spotify et de sessions Jam (en développement)'
    },
    {
      label: 'Agenda culturel',
      emoji: '<:agenda:1583090067843584133>',
      description: 'Concerts, festivals, expositions (à venir)'
    },
    {
      label: 'Alertes transports',
      emoji: '<:transports:1583090091579150408>',
      description: 'Trains, bus, vols, covoiturages (à venir)'
    },
    {
      label: 'Marketplace',
      emoji: '<:marketplace:1583090046217752697>',
      description: 'Achète, vends et échange au sein du serveur (à venir)'
    }
  ],

  socialAid: {
    label: 'Aides sociales',
    emoji: '<:aides:1570470156302553128>',
    description: 'Prestations, éligibilité et démarches guidées'
  }
};

const personalizationLocks = new Set();
const personalizationSessions = new Map();

const PERSONALIZATION_SESSION_DURATION =
  15 * 60 * 1000;
  setInterval(() => {
  const now = Date.now();

  for (const [key, session] of personalizationSessions) {
    if (
      session.expiresAt <= now &&
      !personalizationLocks.has(key)
    ) {
      personalizationSessions.delete(key);
    }
  }
}, 60 * 1000).unref();
const {
  AUTO_CREATE_VC_ID,
  WELCOME_CHANNEL_ID,
  VALORANT_ACTIVITIES_CHANNEL_ID
} = SERVER;

const ACTIVITIES_CHANNEL_ID = WELCOME_CHANNEL_ID;

function getPreviousMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    throw new Error(`Mois invalide : ${monthKey}`);
  }

  const previous = new Date(Date.UTC(year, month - 2, 1));

  return (
    `${previous.getUTCFullYear()}-` +
    `${String(previous.getUTCMonth() + 1).padStart(2, '0')}`
  );
}

function getParisMonthKey(date = new Date()) {
  const parts =
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Paris',
      year: 'numeric',
      month: '2-digit'
    })
      .formatToParts(date)
      .reduce((acc, part) => {
        if (part.type !== 'literal') {
          acc[part.type] = part.value;
        }

        return acc;
      }, {});

  return `${parts.year}-${parts.month}`;
}

function toSmallCaps(text) {
  const map = {
    A: 'ᴀ', B: 'ʙ', C: 'ᴄ', D: 'ᴅ',
    E: 'ᴇ', F: 'ꜰ', G: 'ɢ', H: 'ʜ',
    I: 'ɪ', J: 'ᴊ', K: 'ᴋ', L: 'ʟ',
    M: 'ᴍ', N: 'ɴ', O: 'ᴏ', P: 'ᴘ',
    Q: 'ǫ', R: 'ʀ', S: 'ꜱ', T: 'ᴛ',
    U: 'ᴜ', V: 'ᴠ', W: 'ᴡ', X: 'x',
    Y: 'ʏ', Z: 'ᴢ',
    É: 'ᴇ', È: 'ᴇ', Ê: 'ᴇ',
    À: 'ᴀ', Ù: 'ᴜ', Ç: 'ᴄ'
  };

  return text
    .toUpperCase()
    .split('')
    .map(char => map[char] || char)
    .join('');
}

const LEADERBOARD_MONTHS = [
  'ᴊᴀɴᴠɪᴇʀ',
  'ꜰᴇᴠʀɪᴇʀ',
  'ᴍᴀʀꜱ',
  'ᴀᴠʀɪʟ',
  'ᴍᴀɪ',
  'ᴊᴜɪɴ',
  'ᴊᴜɪʟʟᴇᴛ',
  'ᴀᴏᴜᴛ',
  'ꜱᴇᴘᴛᴇᴍʙʀᴇ',
  'ᴏᴄᴛᴏʙʀᴇ',
  'ɴᴏᴠᴇᴍʙʀᴇ',
  'ᴅᴇᴄᴇᴍʙʀᴇ'
];

function getLeaderboardMonthLabel(date = new Date()) {
  const month = Number(getParisMonthKey(date).split('-')[1]);
  return LEADERBOARD_MONTHS[month - 1];
}

function getParisMonthLabel(date = new Date()) {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    month: 'long'
  })
    .format(date)
    .toUpperCase();
}

function buildClipLikeContainer(clip) {
  const likes = clip.likes?.length || 0;

  const clipUrl =
    `https://discord.com/channels/` +
    `${clip.guildId}/` +
    `${clip.channelId}/` +
    `${clip.messageId}`;

    const isImage =
  clip.mediaType?.startsWith('image/');

const mediaTitle =
  isImage
    ? 'MÉDIA'
    : 'CLIP';

  const container =
    new ContainerBuilder()
      .setAccentColor(EMBED_COLOR)

      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `-# **${EMOJIS.CLIP} ${mediaTitle} DE <@${clip.authorId}>**\n`
        )
      )

.addActionRowComponents(
  new ActionRowBuilder().addComponents(

    new ButtonBuilder()
      .setCustomId(
        `clip_like_${clip._id}`
      )
      .setEmoji(EMOJIS.LIKE_ID)
      .setLabel(
        `${likes} like${likes > 1 ? 's' : ''}`
      )
      .setStyle(
        ButtonStyle.Secondary
      ),

    new ButtonBuilder()
      .setCustomId(
        'leaderboard_clips'
      )
      .setLabel(
        'Voir le classement mensuel'
      )
      .setStyle(
        ButtonStyle.Secondary
      )

  )
);
  return container;
}


async function getPermanentAvatar(user) {
  try {
    const avatarUrl = user.displayAvatarURL({
      extension: 'png',
      size: 256
    });

    const response = await fetch(avatarUrl);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const buffer = Buffer.from(
      await response.arrayBuffer()
    );

    const fileName = `avatar-${user.id}.png`;

    return {
      url: `attachment://${fileName}`,
      file: {
        attachment: buffer,
        name: fileName
      }
    };

  } catch (err) {
    console.error(
      `❌ Impossible de récupérer l'avatar de ${user.tag}:`,
      err
    );

    return {
      url: user.displayAvatarURL({
        size: 256
      }),
      file: null
    };
  }
}

async function sendActivityMessage(
  guild,
  payload,
  channelId = ACTIVITIES_CHANNEL_ID
) {
  const channel =
    guild.channels.cache.get(channelId) ||
    await guild.channels.fetch(channelId).catch(() => null);

    

  if (!channel) return null;
  return channel.send(payload).catch(err => {
  console.error('❌ Erreur envoi activité système :', err);
  return null;
});
}
async function sendValorantActivityMessage(guild, payload) {
  return sendActivityMessage(
    guild,
    payload,
    VALORANT_ACTIVITIES_CHANNEL_ID
  );
}

function getModeratorName(guild, moderator) {
  if (!moderator) {
    return '**Administrateur inconnu**';
  }

  const member = guild.members.cache.get(moderator.id);

  return `**${member?.displayName || moderator.globalName || moderator.username}**`;
}

// ✅ Salons vocaux à ne jamais supprimer automatiquement
const EXEMPT_VC_IDS = [
  AUTO_CREATE_VC_ID,
  SERVER.WAITING_ROOM_ID,
  ...SERVER.PROTECTED_VC_IDS
];


const invitesCache = new Map();

const vanityCache = new Map();

async function fetchVanityUses(guild) {
  try {
    const data = await guild.fetchVanityData();

    if (!data?.code) {
      return null;
    }

    return Number.isInteger(data.uses) ? data.uses : null;
  } catch (err) {
    console.warn(
      `⚠️ Compteur du lien public indisponible pour ${guild.id} :`,
      err.message
    );
    return null;
  }
}


const memberJoinQueues = new Map();

const processedMemberJoins = new Set();

function queueMemberJoin(member, handler) {
  const guildId = member.guild.id;
  const previous = memberJoinQueues.get(guildId) || Promise.resolve();

  const current = previous
    .catch(() => {})
    .then(() => handler(member));

  memberJoinQueues.set(guildId, current);

  current.finally(() => {
    if (memberJoinQueues.get(guildId) === current) {
      memberJoinQueues.delete(guildId);
    }
  }).catch(() => {});

  return current;
}

const autoCreateLocks = new Map();
const bpmVoiceCreatingIds = new Set();

const bpmVoiceIds = new Set();
const bpmVoiceQueues = new Map();

function bpmVoiceKey(channel) {
  return `temporaryVoiceControl_${channel.guild.id}_${channel.id}`;
}

function bpmVoiceTask(id, fn) {
  const previous = bpmVoiceQueues.get(id) || Promise.resolve();
  const next = previous.catch(() => {}).then(fn);

  bpmVoiceQueues.set(id, next);

  return next.finally(() => {
    if (bpmVoiceQueues.get(id) === next) {
      bpmVoiceQueues.delete(id);
    }
  });
}

function bpmVoiceOverwrites(guild, data) {
  const P = PermissionFlagsBits;

  const access = [
    P.ViewChannel,
    P.Connect,
    P.Speak,
    P.SendMessages,
    P.ReadMessageHistory
  ];

  const manage = [
    P.ManageChannels,
    P.ManageRoles
  ];

  return [
    {
      id: guild.id,
      type: 0,
      deny: [P.ViewChannel, P.Connect]
    },
    {
      id: ROLE_VERIFIE,
      type: 0,
      allow: [
        ...(!data.hidden ? [P.ViewChannel] : []),
        ...(!data.locked && !data.hidden ? [P.Connect] : []),
        P.Speak,
        P.SendMessages,
        P.ReadMessageHistory
      ],
      deny: [
        ...manage,
        ...(data.hidden ? [P.ViewChannel] : []),
        ...(data.locked || data.hidden ? [P.Connect] : [])
      ]
    },
    {
      id: data.ownerId,
      type: 1,
      // Keep native member moves; channel management is handled by the
      // owner-checked Boombot panel, without granting an MFA-gated permission.
      allow: [
        ...access,
        P.MoveMembers
      ],
      deny: manage
    },
    {
      id: client.user.id,
      type: 1,
      allow: [
        ...access,
        ...manage,
        P.MoveMembers
      ]
    },
    ...data.invited
      .filter(id =>
        id !== data.ownerId &&
        !data.blocked.includes(id)
      )
      .map(id => ({
        id,
        type: 1,
        allow: access,
        deny: manage
      })),
    ...data.blocked
      .filter(id => id !== data.ownerId)
      .map(id => ({
        id,
        type: 1,
        deny: [P.Connect, ...manage]
      }))
  ];
}

function bpmVoiceButtonId(action, channel, data) {
  return `bpm_vc:${action}:${channel.id}:${data.ownerId}`;
}

function buildBpmVoicePanel(channel, data) {
  const button = (action, label) =>
    new ButtonBuilder()
      .setCustomId(
        bpmVoiceButtonId(action, channel, data)
      )
      .setLabel(label)
      .setStyle(ButtonStyle.Secondary);

  const name = escapeMarkdown(
    channel.name.replace(/[\r\n]/g, ' ')
  );

  const size = channel.members.size;
  const capacity = channel.userLimit || '∞';

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        '-# **Gestion du salon vocal**\n' +
        `-# Propriétaire : <@${data.ownerId}>\n` +
        `-# Nom : ${name}\n` +
        `-# Capacité : ${size} / ${capacity}\n` +
        `-# ${data.locked ? '<a:status_red:1579535958875836496> Verrouillé' : '<a:status_active:1577264308415504465> Ouvert'} · ${data.hidden ? '<a:status_red:1579535958875836496> Masqué' : '<a:status_active:1577264308415504465> Visible'}`
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        button('rename', 'Renommer'),
button('capacity', 'Limiter'),
        button(
          'lock',
          data.locked ? 'Déverouiller' : 'Verouiller'
        ),
        button(
          'hide',
          data.hidden ? 'Afficher' : 'Masquer'
        )
      )
    );
}

async function publishBpmVoicePanel(channel, data) {
  const payload = {
    components: [buildBpmVoicePanel(channel, data)],
    allowedMentions: { parse: [] }
  };

  let message = null;

  if (data.messageId) {
    try {
      message = await channel.messages.fetch(
        data.messageId
      );
    } catch (error) {
      if (Number(error.code) !== 10008) {
        throw error;
      }
    }
  }

  if (message) {
    await message.edit(payload);
  } else {
    message = await channel.send({
      ...payload,
      allowedMentions: {
        parse: [],
        users: data.messageId ? [] : [data.ownerId]
      },
      flags: MessageFlags.IsComponentsV2
    });

    data.messageId = message.id;

    await setConfigValue(
      bpmVoiceKey(channel),
      data
    );
  }
}

async function forgetBpmVoice(channel) {
  await Config.updateOne(
    {
      key: `temporaryVoiceChannels_${channel.guild.id}`
    },
    {
      $pull: { value: channel.id }
    }
  );

  await Config.deleteOne({
    key: bpmVoiceKey(channel)
  });

  bpmVoiceIds.delete(channel.id);
}

async function changeBpmVoicePermissions(
  channel,
  current,
  next
) {
  await channel.permissionOverwrites.set(
    bpmVoiceOverwrites(channel.guild, next)
  );

  try {
    await setConfigValue(
      bpmVoiceKey(channel),
      next
    );
  } catch (error) {
    await channel.permissionOverwrites.set(
      bpmVoiceOverwrites(channel.guild, current)
    ).catch(console.error);

    throw error;
  }
}

async function syncBpmVoice(channel) {
  if (
    !channel ||
    channel.type !== ChannelType.GuildVoice ||
    !bpmVoiceIds.has(channel.id) ||
    bpmVoiceCreatingIds.has(channel.id)
  ) return;

  return bpmVoiceTask(channel.id, async () => {
    const current = channel.guild.channels.cache.get(
      channel.id
    );

    if (!current || bpmVoiceCreatingIds.has(current.id)) return;

    let data = await getConfigValue(
      bpmVoiceKey(current),
      null
    );

    if (!data) return;

    // Suppression automatique du vocal vide.
    if (!current.members.size) {
      await current.delete();
      await forgetBpmVoice(current);
      return;
    }

    // Transfert automatique si le propriétaire part.
    if (!current.members.has(data.ownerId)) {
      const successor = current.members.find(member =>
        !member.user.bot &&
        member.roles.cache.has(ROLE_VERIFIE) &&
        !data.blocked.includes(member.id)
      );

      if (successor) {
        const next = {
          ...data,
          ownerId: successor.id,
          invited: data.invited.filter(
            id => id !== successor.id
          )
        };

        await changeBpmVoicePermissions(
          current,
          data,
          next
        );

        data = next;
      }
    }

    await publishBpmVoicePanel(current, data);
  });
}

async function restoreBpmVoicePanels(guild) {
  const channels = await guild.channels.fetch();

  const ids = await getConfigValue(
    `temporaryVoiceChannels_${guild.id}`,
    []
  );

  if (!Array.isArray(ids)) return;

  for (const id of ids) {
    try {
      const channel = channels.get(id);

      if (!channel) {
        await Config.updateOne(
          { key: `temporaryVoiceChannels_${guild.id}` },
          { $pull: { value: id } }
        );

        await Config.deleteOne({
          key: `temporaryVoiceControl_${guild.id}_${id}`
        });

        bpmVoiceIds.delete(id);

      } else if (
        channel.type === ChannelType.GuildVoice
      ) {
        const data = await getConfigValue(
          bpmVoiceKey(channel),
          null
        );

        if (!data) continue;

        bpmVoiceIds.add(id);

        await channel.permissionOverwrites.set(
          bpmVoiceOverwrites(guild, data)
        );

        await syncBpmVoice(channel);
      }
    } catch (error) {
      console.error(
        '[VOCAUX] Restauration :',
        id,
        error
      );
    }
  }
}

async function handleBpmVoiceInteraction(interaction) {
  const [, action, channelId, ownerId] =
    interaction.customId.split(':');

  const channel = interaction.channel;

  const fail = content => interaction.reply({
    content,
    flags: MessageFlags.Ephemeral
  });

  if (
    !['rename', 'capacity', 'lock', 'hide'].includes(action)
  ) {
    return fail('Cette fonctionnalité n’est plus disponible.');
  }

  if (
    !interaction.inCachedGuild() ||
    !bpmVoiceIds.has(channelId) ||
    channel?.type !== ChannelType.GuildVoice ||
    channel.id !== channelId ||
    interaction.user.id !== ownerId ||
    !interaction.member.roles.cache.has(ROLE_VERIFIE) ||
    interaction.member.voice.channelId !== channelId
  ) {
    return fail(
      'Seul le propriétaire présent dans ce vocal peut le gérer.'
    );
  }

  if (
    interaction.isButton() &&
    ['rename', 'capacity'].includes(action)
  ) {
    const rename = action === 'rename';

    const input = new TextInputBuilder()
      .setCustomId('value')
      .setLabel(
        rename
          ? 'Nom du salon'
          : 'Capacité (0 = illimité)'
      )
      .setStyle(TextInputStyle.Short)
      .setValue(
        rename
          ? channel.name
          : String(channel.userLimit)
      )
      .setMaxLength(rename ? 100 : 2)
      .setRequired(true);

    return interaction.showModal(
      new ModalBuilder()
        .setCustomId(interaction.customId)
        .setTitle(
          rename
            ? 'Renommer le vocal'
            : 'Modifier la capacité'
        )
        .addComponents(
          new ActionRowBuilder().addComponents(input)
        )
    );
  }

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  return bpmVoiceTask(channelId, async () => {
    const data = await getConfigValue(
      bpmVoiceKey(channel),
      null
    );

    if (
      !data ||
      data.ownerId !== interaction.user.id ||
      !channel.guild.channels.cache.has(channelId) ||
      interaction.member.voice.channelId !== channelId ||
      !interaction.member.roles.cache.has(ROLE_VERIFIE)
    ) {
      return interaction.editReply(
        'Tu ne peux plus gérer ce vocal.'
      );
    }

    let current = channel.guild.channels.cache.get(
      channelId
    );

    const next = { ...data };
    let answer;

    try {

      // RENOMMER

      if (
        action === 'rename' &&
        interaction.isModalSubmit()
      ) {
        const name = interaction.fields
          .getTextInputValue('value')
          .trim();

        if (!name) {
          return interaction.editReply(
            'Le nom ne peut pas être vide.'
          );
        }

        if (name !== current.name) {
          current = await current.setName(name);
        }

        answer = 'Nom modifié.';

      // CAPACITÉ

      } else if (
        action === 'capacity' &&
        interaction.isModalSubmit()
      ) {
        const value = interaction.fields
          .getTextInputValue('value')
          .trim();

        if (!/^\d{1,2}$/.test(value)) {
          return interaction.editReply(
            'Saisis un nombre entre 0 et 99.'
          );
        }

        const limit = Number(value);

        if (limit !== current.userLimit) {
          current = await current.setUserLimit(limit);
        }

        answer = 'Capacité modifiée.';

      // ACCÈS ET VISIBILITÉ

      } else if (
        interaction.isButton() &&
        ['lock', 'hide'].includes(action)
      ) {
        const key =
          action === 'lock' ? 'locked' : 'hidden';

        next[key] = !data[key];

        await changeBpmVoicePermissions(
          current,
          data,
          next
        );

        answer = action === 'lock'
          ? (
              next.locked
                ? 'Vocal fermé.'
                : 'Vocal ouvert.'
            )
          : (
              next.hidden
                ? 'Vocal masqué.'
                : 'Vocal visible.'
            );

      } else {
        return interaction.editReply(
          'Action inconnue.'
        );
      }

      try {
        await publishBpmVoicePanel(current, next);
      } catch (error) {
        console.error(
          '[VOCAUX] Actualisation du panneau :',
          error
        );

        answer +=
          ' Le panneau n’a pas pu être actualisé.';
      }

      return interaction.editReply(answer);

    } catch (error) {
      console.error(
        '[VOCAUX] Gestion du vocal :',
        error
      );

      return interaction.editReply(
        'Impossible de terminer cette action.'
      ).catch(() => {});
    }
  }).catch(error => {
    console.error(
      '[VOCAUX] Interaction :',
      error
    );

    return interaction.editReply(
      'Impossible de gérer ce vocal pour le moment.'
    ).catch(() => {});
  });
}
async function sortValorantVoiceChannels(guild) {
  await guild.channels.fetch();

  const games = [...gamesData.games].sort((a, b) => {
    const first = BigInt(a.id);
    const second = BigInt(b.id);

    return first < second ? -1 : first > second ? 1 : 0;
  });

  const orderedChannels = [];

  for (const game of games) {
    for (const id of [
      game.waitingVC,
      game.attVC,
      game.defVC
    ]) {
      if (!id) continue;

      const channel = guild.channels.cache.get(id);

      if (
        channel &&
        channel.parentId === VALORANT_LOBBY_CATEGORY_ID
      ) {
        orderedChannels.push(channel);
      }
    }
  }

  const positions = orderedChannels
    .map(channel => channel.rawPosition)
    .sort((a, b) => a - b);

  if (orderedChannels.length < 2) return;

  await guild.channels.setPositions(
    orderedChannels.map((channel, index) => ({
      channel: channel.id,
      position: positions[index]
    }))
  );
}
const ppCreationLocks = new Set();

const PP_REPING_COOLDOWN = 5 * 60 * 1000;
const ppRepingCooldowns = new Map();

async function cleanupPPReping(
  guild,
  game,
  newMessageId = null
) {
  const key =
    `ppRepingMessages_${guild.id}_${game.id}`;

  const stored = await getConfigValue(key, []);

  const ids = [...new Set([
    ...(Array.isArray(stored) ? stored : []),
    ...(newMessageId ? [newMessageId] : [])
  ])];

  if (!ids.length) return;

  await setConfigValue(key, ids);

  const channel =
    guild.channels.cache.get(game.channelId) ||
    await guild.channels.fetch(game.channelId);

  if (!channel?.isTextBased()) return;

  const pending = [];

  for (const id of ids) {
    if (id === newMessageId) {
      pending.push(id);
      continue;
    }

    try {
      const message = await channel.messages.fetch(id);

      if (
        message.author.id === client.user.id &&
        message.reference?.messageId ===
          (game.messageId || game.id) &&
        message.content.startsWith(
          `-# <@&${ROLE_NOTIF_PP}>`
        )
      ) {
        await message.delete();
      }

    } catch (error) {
      if (Number(error.code) !== 10008) {
        pending.push(id);

        console.error(
          '[PP] Nettoyage Reping :',
          error
        );
      }
    }
  }

  if (pending.length) {
    await setConfigValue(key, pending);
  } else {
    await Config.deleteOne({ key });
  }
}

const ppWaitingQueues = new Map();
const ppDispatchLocks = new Map();
const ppWaitingEvents = new Map();
const ppReadyGuilds = new Set();
const ppPendingTransfers = new Map();
const ppPriorityQueues = new Map();
const ppReturningSpectators = new Set();

async function getPPPriorityQueue(guild) {
  if (!ppPriorityQueues.has(guild.id)) {
    const stored = await getConfigValue(
      `ppPriorityQueue_${guild.id}`,
      []
    );

    if (!ppPriorityQueues.has(guild.id)) {
      ppPriorityQueues.set(
        guild.id,
        Array.isArray(stored) ? stored : []
      );
    }
  }

  return ppPriorityQueues.get(guild.id);
}

function getPPTransferKey(guild, userId) {
  return `${guild.id}:${userId}`;
}


function recordPPWaitingEvent(guild, userId, joined) {
  const events = ppWaitingEvents.get(guild.id) || [];

  events.push({ userId, joined });

  ppWaitingEvents.set(guild.id, events);
}

function isEligiblePPMember(member) {
  return (
    member &&
    !member.user.bot &&
    member.roles.cache.has(ROLE_VERIFIE) &&
    member.roles.cache.has(ROLE_VALORANT) &&
    Boolean(getMemberRankKey(member))
  );
}

function isMemberInPP(userId) {
  return gamesData.games.some(game =>
    game.players?.includes(userId) ||
    game.attackers?.some(p => p.id === userId) ||
    game.defenders?.some(p => p.id === userId) ||
    Object.prototype.hasOwnProperty.call(
      game.spectators || {},
      userId
    )
  );
}

async function dispatchPPWaitingQueue(guild) {
  if (!ppReadyGuilds.has(guild.id)) return;

  const previous =
    ppDispatchLocks.get(guild.id) || Promise.resolve();

  const operation = previous.catch(() => {}).then(async () => {
    const lobby = guild.channels.cache.get(
      SERVER.WAITING_ROOM_ID
    );

    if (!lobby) return;

    const key = `ppWaitingQueue_${guild.id}`;

    let queue = ppWaitingQueues.get(guild.id);

    if (!queue) {
      const stored = await getConfigValue(key, []);
      queue = Array.isArray(stored) ? stored : [];
    }
const priorityQueue = await getPPPriorityQueue(guild);
    function refreshQueue() {
      const events = ppWaitingEvents.get(guild.id) || [];

      ppWaitingEvents.set(guild.id, []);

      for (const event of events) {
        queue = queue.filter(id => id !== event.userId);

        if (event.joined) {
          queue.push(event.userId);
        }
      }

      queue = [...new Set(queue)].filter(id =>
        lobby.members.has(id)
      );

      for (const member of lobby.members.values()) {
        if (
          isEligiblePPMember(member) &&
          !queue.includes(member.id)
        ) {
          queue.push(member.id);
        }
      }

      for (let i = priorityQueue.length - 1; i >= 0; i--) {
  const id = priorityQueue[i];

  if (
    !lobby.members.has(id) &&
    !ppReturningSpectators.has(getPPTransferKey(guild, id))
  ) {
    priorityQueue.splice(i, 1);
  }
}

queue = [
  ...priorityQueue.filter(id => queue.includes(id)),
  ...queue.filter(id => !priorityQueue.includes(id))
];

ppWaitingQueues.set(guild.id, queue);
    }

    refreshQueue();

    await setConfigValue(key, [...queue]);
    await setConfigValue(
  `ppPriorityQueue_${guild.id}`,
  [...priorityQueue]
);

    const preparations = gamesData.games
      .filter(game =>
        !game.attackers?.length &&
        !game.defenders?.length &&
        !gameLocks[game.id]
      )
      .sort((a, b) =>
        BigInt(a.id) < BigInt(b.id) ? -1 : 1
      );

    for (const game of preparations) {
      const prep = guild.channels.cache.get(game.waitingVC);

      if (!prep) continue;

      let occupied = Math.max(
        prep.members.size,
        game.players.length
      );

      while (occupied < 10) {
        refreshQueue();

        if (
          gameLocks[game.id] ||
          !gamesData.games.includes(game) ||
          game.attackers?.length ||
          game.defenders?.length
        ) break;

        const id = queue.find(userId => {
          const member = lobby.members.get(userId);
console.log('[FIFO DIAGNOSTIC]', {
  joueur: member?.user?.username,
  approuve: member?.roles.cache.has(ROLE_VERIFIE),
  valorant: member?.roles.cache.has(ROLE_VALORANT),
  rang: member ? getMemberRankKey(member) : null,
  dejaInscrit: isMemberInPP(userId),
  transfertEnCours: ppPendingTransfers.has(
    getPPTransferKey(guild, userId)
  ),
  parties: gamesData.games.filter(g =>
    g.players?.includes(userId) ||
    g.attackers?.some(p => p.id === userId) ||
    g.defenders?.some(p => p.id === userId) ||
    Object.prototype.hasOwnProperty.call(g.spectators || {}, userId)
  ).map(g => g.id)
});
          return (
            isEligiblePPMember(member) &&
            !isMemberInPP(userId) &&
            member.voice.channelId === lobby.id &&
            !ppPendingTransfers.has(
              getPPTransferKey(guild, userId)
            )
          );
        });

        if (!id) break;

        const member = lobby.members.get(id);
        const transferKey = getPPTransferKey(guild, id);

        ppPendingTransfers.set(transferKey, game.id);

        try {
          await member.voice.setChannel(
            prep,
            'Distribution FIFO PP'
          );

          // Attendre la confirmation de l'état vocal Discord.
          for (let attempt = 0; attempt < 30; attempt++) {
            if (member.voice.channelId === prep.id) break;

            await new Promise(resolve =>
              setTimeout(resolve, 100)
            );
          }

          if (member.voice.channelId !== prep.id) {
            throw new Error('Transfert vocal non confirmé');
          }

          if (!game.players.includes(id)) {
            game.players.push(id);
          }

          queue = queue.filter(userId => userId !== id);

          occupied = Math.max(
            prep.members.size,
            game.players.length
          );

          await saveGame(game);

          scheduleRegistrationUpdate(guild, game);

          refreshQueue();

          await setConfigValue(key, [...queue]);
          await setConfigValue(
  `ppPriorityQueue_${guild.id}`,
  [...priorityQueue]
);

        } catch (error) {
          console.error(
            `❌ Transfert FIFO impossible : ${id}`,
            error
          );

          break;

        } finally {
          ppPendingTransfers.delete(transferKey);
        }
      }
    }

    refreshQueue();

    await setConfigValue(key, [...queue]);
    await setConfigValue(
  `ppPriorityQueue_${guild.id}`,
  [...priorityQueue]
);
  });

  ppDispatchLocks.set(guild.id, operation);

  try {
    await operation;

  } finally {
    if (ppDispatchLocks.get(guild.id) === operation) {
      ppDispatchLocks.delete(guild.id);
    }
  }
}

async function returnPPMembersToQueue(guild, game) {
  const lobby = guild.channels.cache.get(
    SERVER.WAITING_ROOM_ID
  );

  if (!lobby) {
    console.error('❌ File d’attente introuvable.');
    return;
  }

  const channelIds = [
    game.attVC,
    game.defVC,
    game.waitingVC
  ].filter(Boolean);

  const members = new Map();

  for (const channelId of channelIds) {
    const channel = guild.channels.cache.get(channelId);

    if (!channel || channel.id === lobby.id) continue;

    for (const member of channel.members.values()) {
      if (!member.user.bot) {
        members.set(member.id, member);
      }
    }
  }

  // Spectateurs dans leur ordre d'arrivée.
  const spectatorIds = Object.keys(game.spectators || {})
    .filter(id => members.has(id));

  const spectatorSet = new Set(spectatorIds);

  const playerIds = [...members.keys()]
    .filter(id => !spectatorSet.has(id));

  const priorityQueue = await getPPPriorityQueue(guild);

  // Réserver leur priorité avant tout déplacement.
  for (const id of spectatorIds) {
    ppReturningSpectators.add(
      getPPTransferKey(guild, id)
    );

    if (!priorityQueue.includes(id)) {
      priorityQueue.push(id);
    }
  }

  try {
    for (const id of [...spectatorIds, ...playerIds]) {
      const member = members.get(id);

      if (!member) continue;

      try {
        if (spectatorSet.has(id)) {
          await restoreSpectatorNickname(member);
        }

        if (!channelIds.includes(member.voice.channelId)) {
          continue;
        }

        await member.voice.setChannel(lobby);

        for (let attempt = 0; attempt < 30; attempt++) {
          if (member.voice.channelId === lobby.id) break;

          await new Promise(resolve =>
            setTimeout(resolve, 100)
          );
        }

      } catch (error) {
        console.error(
          `❌ Retour en file impossible : ${id}`,
          error
        );
      }
    }
  } finally {
    for (const id of spectatorIds) {
      ppReturningSpectators.delete(
        getPPTransferKey(guild, id)
      );

      if (!lobby.members.has(id)) {
        const index = priorityQueue.indexOf(id);

        if (index !== -1) {
          priorityQueue.splice(index, 1);
        }
      }
    }

    await setConfigValue(
      `ppPriorityQueue_${guild.id}`,
      [...priorityQueue]
    );
  }
}
const gameLocks = {};
const spectatorOriginalNicknames = new Map();

const ppSpectatorUpdateQueues = new Map();

async function updatePPSpectators(guild, game) {
  if (!game?.manageMessageId) return;

  const previous =
    ppSpectatorUpdateQueues.get(game.id) ||
    Promise.resolve();

  const operation = previous.catch(() => {}).then(async () => {
    if (
      gameLocks[game.id] ||
      !gamesData.games.includes(game)
    ) return;

    const channel = guild.channels.cache.get(game.channelId);

    if (!channel?.isTextBased()) return;

    const message = await channel.messages
      .fetch(game.manageMessageId)
      .catch(() => null);

    if (!message) return;

    const container = message.components[0]?.toJSON();

    if (!container?.components) return;

    const components = container.components;

    // Retirer l'ancienne section des spectateurs.
    const oldIndex = components.findIndex(component =>
      component.type === 10 &&
      component.content?.startsWith(
        `-# ${PP_TEAM_EMOJIS.SPECTATOR}`
      )
    );

    if (oldIndex !== -1) {
      components.splice(oldIndex, 2);
    }

    const spectators = Object.keys(game.spectators || {})
      .map(id => guild.members.cache.get(id))
      .filter(member =>
        member &&
        (
          member.voice.channelId === game.attVC ||
          member.voice.channelId === game.defVC
        )
      );

    if (spectators.length) {
      const spectatorsText = spectators.map(member =>
        `-# ${PP_TEAM_EMOJIS.SPECTATOR} ` +
        `${getRankEmojiFromMember(member)} ` +
        `<@${member.id}> *Observe la rencontre*`
      ).join('\n');

      const buttonsIndex = components.findIndex(
        component => component.type === 1
      );

      if (buttonsIndex === -1) return;

      components.splice(
        buttonsIndex,
        0,
        new TextDisplayBuilder()
          .setContent(spectatorsText)
          .toJSON(),
        new SeparatorBuilder()
          .setSpacing(SeparatorSpacingSize.Small)
          .toJSON()
      );
    }

    if (
      gameLocks[game.id] ||
      !gamesData.games.includes(game)
    ) return;

    await message.edit({
      components: [container],
      allowedMentions: { parse: [] }
    });
  });

  ppSpectatorUpdateQueues.set(game.id, operation);

  try {
    await operation;
  } catch (error) {
    console.error('Erreur actualisation spectateurs PP :', error);
  } finally {
    if (ppSpectatorUpdateQueues.get(game.id) === operation) {
      ppSpectatorUpdateQueues.delete(game.id);
    }
  }
}

function canRegisterMovedPPSpectator({
  game, member, fromChannelId, permissions,
  isAttacker, isDefender, isSpectator
}) {
  return Boolean(
    fromChannelId &&
    game.attVC && game.defVC && game.manageMessageId &&
    game.attackers?.length && game.defenders?.length &&
    gamesData.games.includes(game) && !gameLocks[game.id] &&
    !isAttacker && !isDefender && !isSpectator &&
    isEligiblePPMember(member) && !isMemberInPP(member.id) &&
    permissions && !permissions.has(PermissionFlagsBits.Connect)
  );
}

const ppSpectatorNicknameQueues = new Map();

function queuePPSpectatorNickname(member, task) {
  const key = `${member.guild.id}:${member.id}`;
  const previous = ppSpectatorNicknameQueues.get(key) || Promise.resolve();
  const next = previous.catch(() => {}).then(() => task(key));
  ppSpectatorNicknameQueues.set(key, next);
  return next.finally(() => {
    if (ppSpectatorNicknameQueues.get(key) === next) {
      ppSpectatorNicknameQueues.delete(key);
    }
  });
}

async function markAsSpectator(member) {
  return queuePPSpectatorNickname(member, async key => {
    if (!spectatorOriginalNicknames.has(key)) {
      spectatorOriginalNicknames.set(key, member.nickname);
    }

    const currentName = member.displayName.replace(/^👁\s*/, '');
    // Discord limits server nicknames to 32 characters.
    const shortName = Array.from(currentName).slice(0, 29).join('');
    const nickname = `👁 ${shortName}`;

    if (member.nickname !== nickname) {
      await member.setNickname(nickname).catch(() => {});
    }
  });
}

async function restoreSpectatorNickname(member) {
  if (!member) return;
  return queuePPSpectatorNickname(member, async key => {
    if (spectatorOriginalNicknames.has(key)) {
      const originalNickname = spectatorOriginalNicknames.get(key);
      spectatorOriginalNicknames.delete(key);
      await member.setNickname(originalNickname).catch(() => {});
      return;
    }

    // Sécurité si le bot a redémarré entre-temps.
    if (member.nickname?.startsWith('👁')) {
      const restored = member.nickname.replace(/^👁\s*/, '');
      await member.setNickname(restored || null).catch(() => {});
    }
  });
}


const organizerApplicationGrants = new Map();

const organizerApplicationLocks = new Set();

function isPendingOrganizerApplication(message, userId) {
  if (!message || message.author?.id !== client.user.id) {
    return false;
  }

  const targetId = `organizer_accept_${userId}`;

  function containsButton(components) {
    return (components || []).some(component =>
      component.customId === targetId ||
      containsButton(component.components)
    );
  }

  return containsButton(message.components);
}

async function findPendingOrganizerApplication(
  channel,
  key,
  userId
) {
  const saved = await getConfigValue(key, null);

  if (saved?.status === 'pending' && saved.messageId) {
    try {
      const message = await channel.messages.fetch({
        message: saved.messageId,
        force: true
      });

      if (isPendingOrganizerApplication(message, userId)) {
        return message;
      }

    } catch (error) {
      if (Number(error.code) !== 10008) {
        throw error;
      }
    }
  }

  const recent = await channel.messages.fetch({
    limit: 100
  });

  const pending = recent.find(message =>
    isPendingOrganizerApplication(message, userId)
  ) || null;

  if (pending) {
    await setConfigValue(key, {
      messageId: pending.id,
      status: 'pending'
    });
  }

  return pending;
}

const BADGES = {
  TOP1: EMOJIS.TOP1,
  OG: EMOJIS.OG,
  ORGANIZER: EMOJIS.ORGANIZER,
  WINNER: EMOJIS.WINNER,
  SERVER_TAG: EMOJIS.SERVER_TAG,
  BOOSTER: EMOJIS.BOOSTER
};


const {
  ROLE_NOTIF_PP,
  BOT_OWNER_ID,
  ORGANIZER_ROLE_ID,
  OG_ROLE_ID,
  WINNER_ROLE_ID
} = SERVER;

const RR_VALUES = {
  WIN: 30,
  WIN_TAG: 33,
  WIN_BOOSTER: 36,
  LOSS: -15,
};

const PARALLELOGRAM_FULL = EMOJIS.PARALLELOGRAM_FULL;
const PARALLELOGRAM_EMPTY = EMOJIS.PARALLELOGRAM_EMPTY;

const RR_EMOJIS = {
  WIN_30: EMOJIS.WIN_30,
  RR_GREEN: EMOJIS.RR_GREEN,

  WIN_33: EMOJIS.WIN_33,
  RR_GOLD: EMOJIS.RR_GOLD,

  WIN_36: EMOJIS.WIN_36,
  RR_ROSE: EMOJIS.RR_ROSE,

  LOSS_15: EMOJIS.LOSS_15,
  RR_RED: EMOJIS.RR_RED
};

function getPlayerRRDelta(member, isWinner) {
  if (!isWinner) return RR_VALUES.LOSS;

  const isBooster = Boolean(member?.premiumSince);
  if (isBooster) return RR_VALUES.WIN_BOOSTER;

  const hasServerTag = member?.roles?.cache?.has(SERVER_TAG_ROLE_ID);
  if (hasServerTag) return RR_VALUES.WIN_TAG;

  return RR_VALUES.WIN;
}

function formatRRDeltaEmoji(delta) {
if (delta === RR_VALUES.WIN_BOOSTER) {
  return ` ${RR_EMOJIS.WIN_36}${RR_EMOJIS.RR_ROSE}`;
}

if (delta === RR_VALUES.WIN_TAG) {
  return ` ${RR_EMOJIS.WIN_33}${RR_EMOJIS.RR_GOLD}`;
}

  if (delta === RR_VALUES.WIN) {
    return ` ${RR_EMOJIS.WIN_30}${RR_EMOJIS.RR_GREEN}`;
  }

  if (delta === RR_VALUES.LOSS) {
    return ` ${RR_EMOJIS.LOSS_15}${RR_EMOJIS.RR_RED}`;
  }

  return ` ${delta > 0 ? `+${delta}` : delta}ʀʀ`;
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.GuildBans,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],

  partials: [
    Partials.Message,
    Partials.Channel
  ]
});

// Observe membership dispatches before discord.js can discard an uncached departing member.
const observeWidgetMembership = createDiscordMembershipObserver({
  guildId: process.env.DOT_WIDGET_GUILD_ID,
  isReady: () => client.isReady(),
  canRecordDuringGap: timestamp => dotWidgetService.canRecordDiscordDuringGap(timestamp),
  record: (guildId, kind, timestamp) => dotWidgetService.recordDiscordEvent(guildId, kind, timestamp),
  onError: () => dotWidgetService.noteDiscordGap()
});
client.on(Events.Raw, observeWidgetMembership);

// A disconnection/unavailable guild breaks certainty of today's event coverage.
client.on('shardDisconnect', () => dotWidgetService.noteDiscordGap());
client.on('shardReconnecting', () => dotWidgetService.noteDiscordGap());
client.on('shardResume', () => dotWidgetService.noteDiscordReady());
client.on('shardReady', () => dotWidgetService.noteDiscordReady());
client.on('guildUnavailable', guild => {
  if (guild.id === process.env.DOT_WIDGET_GUILD_ID) dotWidgetService.noteDiscordGap();
});
client.on('guildAvailable', guild => {
  if (guild.id === process.env.DOT_WIDGET_GUILD_ID) dotWidgetService.noteDiscordReady();
});

client.on('inviteCreate', invite => {
  const guild = invite.guild;
  if (!guild) return;

  const cache = invitesCache.get(guild.id);
  if (!cache) return;

  cache.set(invite.code, {
    code: invite.code,
    inviter: invite.inviter || null,
    uses: invite.uses ?? 0,
    maxAge: invite.maxAge,
    temporary: invite.temporary
  });

  console.log(
    `🔗 Invitation créée : ${invite.code}`
  );
});

client.on('inviteDelete', invite => {
  const guild = invite.guild;
  if (!guild) return;

  const cache = invitesCache.get(guild.id);
  if (!cache) return;

  cache.delete(invite.code);

  console.log(
    `🗑️ Invitation supprimée : ${invite.code}`
  );
});






// ✅ Variables globales en mémoire
let gamesData = { games: [] };









let pointsOperationQueue = Promise.resolve();

async function withPointsLock(operation) {
  const previous = pointsOperationQueue;

  let release;
  pointsOperationQueue = new Promise(resolve => {
    release = resolve;
  });

  await previous;

  try {
    return await operation();
  } finally {
    release();
  }
}



async function getPlayerPoints(userId) {
  let doc = await Points.findOne({ userId });

  if (!doc) {
    doc = await Points.findOneAndUpdate(
      { userId },
      {
        $setOnInsert: {
          userId,
          rr: 0,
          games: 0,
          wins: 0,
          timeouts: 0
        }
      },
      {
        upsert: true,
        returnDocument: 'after'
      }
    );
  }

  return {
    userId: doc.userId,
    rr: doc.rr ?? 0,
    games: doc.games ?? 0,
    wins: doc.wins ?? 0,
    timeouts: doc.timeouts ?? 0
  };
}


async function setPlayerPoints(userId, data) {
  return withPointsLock(async () => {
    await Points.updateOne(
      { userId },
      {
        $set: {
          rr: data.rr ?? 0,
          games: data.games ?? 0,
          wins: data.wins ?? 0,
          timeouts: data.timeouts ?? 0
        }
      },
      { upsert: true }
    );
  });
}



async function incrementPlayerTimeouts(userId) {
  return withPointsLock(async () => {
    await Points.updateOne(
      { userId },
      { $inc: { timeouts: 1 } },
      { upsert: true }
    );
  });
}






async function applyMatchPoints(gameId, updates) {
  if (!gameId) {
    throw new Error('Identifiant de partie manquant');
  }

  if (!Array.isArray(updates) || updates.length === 0) {
    throw new Error('Aucune statistique à attribuer');
  }

  const ids = updates.map(u => u.userId);

  if (new Set(ids).size !== ids.length) {
    throw new Error('Joueur présent plusieurs fois');
  }

  for (const update of updates) {
    if (!update.userId || !Number.isFinite(update.delta)) {
      throw new Error('Attribution RR invalide');
    }
  }

  

  return withPointsLock(async () => {
    const key = `matchPointsApplied_${gameId}`;

    // Une partie déjà comptabilisée ne doit pas être
    // bloquée simplement parce que le mois a changé.
    if (await Config.exists({ key })) return false;

    // Empêcher l'attribution de RR sur l'ancien mois.
    const leaderboardData = await getConfigValue(
      'leaderboardData',
      null
    );

    const currentMonth = getParisMonthKey();

    if (leaderboardData?.monthKey !== currentMonth) {
      throw new Error(
        `RR non attribués pour ${gameId} : classement ` +
        `${leaderboardData?.monthKey || 'non initialisé'}, ` +
        `mois actuel ${currentMonth}. Rotation nécessaire.`
      );
    }

    const session = await mongoose.startSession();
    let alreadyApplied = false;
    let rankingBefore = {};
let rankingAfter = {};



    try {
      await session.withTransaction(async () => {
        alreadyApplied = false;

        const existing = await Config.findOne({ key })
          .session(session);

        if (existing) {
          alreadyApplied = true;
          return;
        }

        const beforeDocs = await Points.find({})
  .session(session)
  .lean();

rankingBefore = Object.fromEntries(
  sortLeaderboardPlayers(
    Object.fromEntries(
      beforeDocs.map(doc => [doc.userId, doc])
    )
  ).map(([id], index) => [id, index + 1])
);

        for (const { userId, delta, isWinner } of updates) {
          await Points.updateOne(
            { userId },
            {
              $inc: {
                rr: delta,
                games: 1,
                wins: isWinner ? 1 : 0
              }
            },
            { upsert: true, session }
          );

          await Points.updateOne(
            { userId, rr: { $lt: 0 } },
            { $set: { rr: 0 } },
            { session }
          );
        }

const afterDocs = await Points.find({})
  .session(session)
  .lean();

rankingAfter = Object.fromEntries(
  sortLeaderboardPlayers(
    Object.fromEntries(
      afterDocs.map(doc => [doc.userId, doc])
    )
  ).map(([id], index) => [id, index + 1])
);

        await Config.create(
          [{
            key,
 value: {
  gameId,
  appliedAt: new Date().toISOString(),
  players: ids,
rankingBefore,
rankingAfter,

pointsAfter: Object.fromEntries(
  afterDocs.map(doc => [
    doc.userId,
    {
      rr: doc.rr || 0,
      games: doc.games || 0,
      wins: doc.wins || 0,
      timeouts: doc.timeouts || 0
    }
  ])
),

  results: updates.map(update => ({
    userId: update.userId,
    isWinner: update.isWinner,
    delta: update.delta
  }))
}
          }],
          { session }
        );
      });

      return !alreadyApplied;
    } finally {
      await session.endSession();
    }
  });
}




async function getAllPoints() {
  const docs = await Points.find({}).lean();
  const result = {};

  for (const doc of docs) {
    result[doc.userId] = {
      rr: doc.rr,
      games: doc.games,
      wins: doc.wins,
      timeouts: doc.timeouts || 0
    };
  }

  return result;
}



async function setRiotUser(userId, data) {
  await RiotUser.updateOne(
    { userId },
    {
      $set: {
        pseudo: data.pseudo ?? ''
      }
    },
    { upsert: true }
  );
}




async function getConfigValue(key, fallback = null) {
  const doc = await Config.findOne({ key });
  return doc ? doc.value : fallback;
}

async function setConfigValue(key, value) {
  await Config.updateOne(
    { key },
    { $set: { value } },
    { upsert: true }
  );
}

async function getSeasonChampions() {
  return await getConfigValue('seasonChampions', []);
}

async function saveSeasonChampion({
  seasonKey,
  seasonLabel,
  userId
}) {
  const champions = await getSeasonChampions();

  // Une seule entrée par saison.
  // Si on corrige le gagnant, l'ancienne entrée est remplacée.
  const filtered = champions.filter(
    champion => champion.seasonKey !== seasonKey
  );

  filtered.push({
    seasonKey,
    seasonLabel,
    userId
  });

  filtered.sort((a, b) =>
    a.seasonKey.localeCompare(b.seasonKey)
  );

  await setConfigValue(
    'seasonChampions',
    filtered
  );

  return filtered;
}


async function getAllGames() {
  return await Game.find({}).lean();
}


function queueGamePersistence(gameId, operation) {
  const previous =
    gamePersistenceQueues.get(gameId) || Promise.resolve();

  const current = previous
    .catch(() => {})
    .then(operation);

  gamePersistenceQueues.set(gameId, current);

  current.finally(() => {
    if (gamePersistenceQueues.get(gameId) === current) {
      gamePersistenceQueues.delete(gameId);
    }
  }).catch(() => {});

  return current;
}

async function saveGame(gameData) {
  const gameId = gameData.id;

  if (deletedGameIds.has(gameId)) return;

  return queueGamePersistence(gameId, async () => {
    if (deletedGameIds.has(gameId)) return;

    await Game.updateOne(
      { id: gameId },
      { $set: gameData },
      { upsert: true }
    );
  });
}

async function deleteGame(gameId) {
  deletedGameIds.add(gameId);

  const pendingTimeout = saveTimeouts.get(gameId);

  if (pendingTimeout) {
    clearTimeout(pendingTimeout);
    saveTimeouts.delete(gameId);
  }

  return queueGamePersistence(gameId, async () => {
    await Game.deleteOne({ id: gameId });
  });
}






// ============================================================
// ===== STYLE COMMUN DES EMBEDS (inspiré du style "Clutch") ====
// ============================================================

const EMBED_COLOR = 0x242429;


function buildSimpleContainer(content, accentColor = EMBED_COLOR) {
  return new ContainerBuilder()
    .setAccentColor(accentColor)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(content)
    );
}



// ============================================================
// PERSONNALISATION DU SERVEUR
// ============================================================

async function syncPersonalWatchAccess(member) {
const hasAccess =
    member.roles.cache.has(ROLE_VERIFIE) &&
    member.roles.cache.has(SERVER.ROLE_SURVEILLANCE);

  const searches = await WatchSearch.find({
    guildId: member.guild.id,
    userId: member.id
  }).lean();

  for (const search of searches) {
    try {
      const channel = await member.guild.channels
        .fetch(search.channelId);

      if (
        !channel ||
        channel.type !== ChannelType.GuildText ||
        channel.parentId !== WATCH_CATEGORY_ID
      ) continue;

      await channel.permissionOverwrites.edit(
        member.id,
        {
          ViewChannel: hasAccess,
          ReadMessageHistory: hasAccess
        }
      );

    } catch (error) {
      console.error(
        `❌ Synchronisation accès recherche ${search.channelId} :`,
        error.message
      );
    }
  }
}

function buildPersonalizationPanel() {
  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR);

  const addText = content => {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(content)
    );
  };

  const addSeparator = () => {
    container.addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    );
  };

  addText(
    '# <:bpm:1579904683080814642> BUREAU DES PRATIQUES MODERNES\n'
  );

  addSeparator();

  // Catégories fonctionnelles
  for (const category of PERSONALIZATION_CONFIG.interests) {
    addText(
      `${category.emoji} **${category.label}**\n` +
      `-# ${category.description}`
    );

    addSeparator();
  }

  for (const category of PERSONALIZATION_CONFIG.upcoming) {
    addText(
      `-# ${category.emoji} **${category.label}**\n` +
      `-# ${category.description}`
    );
  }

  addSeparator();

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('personalization_open')
        .setLabel('Personnaliser mes accès aux catégories du serveur')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  return container;
}

function buildPersonalizationMenu(member) {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('personalization_select')
    .setPlaceholder('Sélectionne tes centres d’intérêt')
    .setMinValues(0)
    .setMaxValues(PERSONALIZATION_CONFIG.interests.length)
    .addOptions(
      PERSONALIZATION_CONFIG.interests.map(interest => ({
        label: interest.label,
        value: interest.roleId,
        emoji: interest.emoji,
        description: interest.description,
        default: member.roles.cache.has(interest.roleId)
      }))
    );

  return new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        '## Mes centres d’intérêt\n' +
        '-# Sélectionne ou désélectionne les espaces auxquels tu souhaites accéder.'
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(menu)
    );
}

function buildPPPersonalizationRankMenu() {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('personalization_pp_rank')
    .setPlaceholder('Sélectionne ton peak rank')
    .setMinValues(1)
    .setMaxValues(1)
    .addOptions(
      [...RANK_UP_ORDER].reverse().map(rank => ({
        label: RANK_LABELS[rank],
        value: rank,
        emoji: rankEmojis[RANK_LABELS[rank]]
      }))
    );

  return buildSimpleContainer(
    '## Inscription VALORANT — 1/2\n' +
    '-# Sélectionne le plus haut rank que tu as atteint sur VALORANT.'
  ).addActionRowComponents(
    new ActionRowBuilder().addComponents(menu)
  );
}

function buildPPPersonalizationModal(rank) {
  return new ModalBuilder()
    .setCustomId(`personalization_pp_modal_${rank}`)
    .setTitle('Inscription VALORANT — 2/2')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('riot_pseudo')
          .setLabel('Pseudo VALORANT, sans le #TAG')
          .setStyle(TextInputStyle.Short)
          .setMinLength(1)
          .setMaxLength(32)
          .setRequired(true)
      )
    );
}

async function initializeBPMSpaces(guild) {
  await guild.roles.fetch();
  await guild.channels.fetch();

const newRoles = [
  ['socialAid', 'Référent aux droits sociaux'],
  ['agenda', 'Ministre de la culture'],
  ['transport', 'Ministre des transports'],
  ['marketplace', 'Marchandeur certifié']
]; 
  const roleIds = {};

  for (const [key, name] of newRoles) {
    const configKey = `bpmRole_${guild.id}_${key}`;

    const savedId = await getConfigValue(
      configKey,
      null
    );

    let role = guild.roles.cache.get(savedId);

    if (!role) {
      role = guild.roles.cache.find(
        r => r.name === name && !r.managed
      );
    }

    if (!role) {
      role = await guild.roles.create({
        name,
        color: 0x000000,
        hoist: false,
        mentionable: false,
        permissions: [],
        reason: 'Organisation des espaces BPM'
      });
    }

    await setConfigValue(configKey, role.id);

    roleIds[key] = role.id;
  }

  // Rendre les aides sociales sélectionnables.
  PERSONALIZATION_CONFIG.socialAid.roleId =
    roleIds.socialAid;

  if (
    !PERSONALIZATION_CONFIG.interests.some(
      interest => interest.roleId === roleIds.socialAid
    )
  ) {
    PERSONALIZATION_CONFIG.interests.push(
      PERSONALIZATION_CONFIG.socialAid
    );
  }

  // Séparation des accès aux aides sociales.
  const aidCategory = guild.channels.cache.get(
    SERVER.AIDS_CATEGORY_ID
  );

  if (
    !aidCategory ||
    aidCategory.type !== ChannelType.GuildCategory
  ) {
    throw new Error('Catégorie Aides sociales introuvable');
  }

  const aidIds = Object.entries(SERVER)
    .filter(([key]) => key.startsWith('AID_'))
    .map(([, id]) => id);

  const aidChannels = aidIds.map(
    id => guild.channels.cache.get(id)
  );

  if (
    aidChannels.some(
      channel =>
        !channel ||
        channel.type !== ChannelType.GuildText
    )
  ) {
    throw new Error('Un salon d’aides sociales est introuvable');
  }

  if (aidCategory.name !== 'ᴀɪᴅᴇꜱ ꜱᴏᴄɪᴀʟᴇꜱ') {
  await aidCategory.setName('ᴀɪᴅᴇꜱ ꜱᴏᴄɪᴀʟᴇꜱ');
}

  for (const channel of [aidCategory, ...aidChannels]) {
    await channel.permissionOverwrites.edit(
      guild.id,
      { ViewChannel: false }
    );

    await channel.permissionOverwrites.edit(
      SERVER.ROLE_BONS_PLANS,
      { ViewChannel: null }
    );

    await channel.permissionOverwrites.edit(
      roleIds.socialAid,
      {
        ViewChannel: true,
        ReadMessageHistory: true
      }
    );
  }

  for (const channel of aidChannels) {
    if (channel.parentId !== aidCategory.id) {
      await channel.setParent(
        aidCategory.id,
        { lockPermissions: false }
      );
    }
  }

  // Studio reste fermé pendant son développement.
  const studioCategory = guild.channels.cache.get(
    MUSIC_CONFIG.categoryId
  );

  if (!studioCategory) {
    throw new Error('Catégorie Studio introuvable');
  }

  for (const channel of [
    studioCategory,
    ...studioCategory.children.cache.values()
  ]) {
    await channel.permissionOverwrites.edit(
      guild.id,
      { ViewChannel: false }
    );

    await channel.permissionOverwrites.edit(
      MUSIC_CONFIG.roleId,
      { ViewChannel: false }
    );
  }

  // Préparer les futurs espaces.
  const upcomingSpaces = [
    ['agenda', 'ᴀɢᴇɴᴅᴀ ᴄᴜʟᴛᴜʀᴇʟ', '┃agenda', 'AGENDA CULTUREL'],
    ['transport', 'ᴀʟᴇʀᴛᴇꜱ ᴛʀᴀɴꜱᴘᴏʀᴛꜱ', '┃transports', 'ALERTES TRANSPORTS'],
    ['marketplace', 'ᴍᴀʀᴋᴇᴛᴘʟᴀᴄᴇ', '┃marketplace', 'MARKETPLACE']
  ];

  for (const [key, categoryName, channelName, oldName] of upcomingSpaces) {
    let category = guild.channels.cache.find(
      channel =>
        channel.type === ChannelType.GuildCategory &&
        (
          channel.name === categoryName ||
          channel.name === oldName
        )
    );

    if (category && category.name !== categoryName) {
      category = await category.setName(categoryName);
    }
    if (!category) {
      category = await guild.channels.create({
        name: categoryName,
        type: ChannelType.GuildCategory,
        permissionOverwrites: [
          {
            id: guild.id,
            deny: [PermissionFlagsBits.ViewChannel]
          },
          {
            id: guild.members.me.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ManageChannels
            ]
          }
        ]
      });
    }

    const existingChannel = guild.channels.cache.find(
      channel =>
        channel.parentId === category.id &&
        channel.name === channelName
    );

    if (!existingChannel) {
      await guild.channels.create({
        name: channelName,
        type: ChannelType.GuildText,
        parent: category.id
      });
    }
  }

  console.log('✅ BPM — Rôles et espaces initialisés');
}

async function publishPersonalizationPanel(guild) {
  const channel = await guild.channels.fetch(
    PERSONALIZATION_CONFIG.channelId
  );

  if (!channel?.isTextBased()) {
    throw new Error('Salon personnalisation introuvable.');
  }

  const key = `personalizationPanel_${guild.id}`;
  const saved = await getConfigValue(key, null);

  let message = null;

  if (saved?.messageId) {
    try {
      message = await channel.messages.fetch(saved.messageId);
    } catch (error) {
      if (error.code !== 10008) throw error;
    }
  }

  const container = buildPersonalizationPanel();

  if (message) {
    await message.edit({
      components: [container]
    });
  } else {
    message = await channel.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });
  }

  await setConfigValue(key, {
    channelId: channel.id,
    messageId: message.id
  });

  console.log('✅ Personnalisation — Panneau synchronisé');
}

// ==========================================
// ESPACE QUATRIÈME ART — PANNEAU MUSICAL
// ==========================================

function buildMusicPanel() {
  const container = new ContainerBuilder()
  .setAccentColor(EMBED_COLOR);

  const addText = content => {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(content)
    );
  };

  const addSeparator = () => {
    container.addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    );
  };

addText(
  `# ${MUSIC_CONFIG.panelEmoji} Espace musical\n` +
  '-# Associe ton profil Spotify, partage tes playlists ' +
  'et écoute de la musique avec les autres membres du serveur.'
);

  addSeparator();

  addText(
'**Ton profil Spotify**\n' +
    '-# Associe ton compte et accède à ton espace musical personnel.'
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('music_connect')
        .setLabel('Associer mon profil Spotify')
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId('music_profile')
        .setLabel('Mon profil')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  addSeparator();

  addText(
    '**Spotify Jam**\n' +
    '-# Partage une session d’écoute collective et invite les autres membres à te rejoindre.'
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('music_share_jam')
        .setLabel('Partager une Jam')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  addSeparator();

  addText(
    '**Playlists**\n' +
    '-# Partage tes playlists et découvre les goûts musicaux de la communauté.'
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('music_share_playlist')
        .setLabel('Partager une playlist')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  return container;
}

async function publishMusicPanel(guild) {
  const channel = await guild.channels.fetch(
    MUSIC_CONFIG.panelChannelId
  );

  if (!channel?.isTextBased()) {
    throw new Error('Salon espace musical introuvable.');
  }

  const key = `musicPanel_${guild.id}`;
  const saved = await getConfigValue(key, null);

  let message = null;

  if (saved?.messageId) {
    try {
      message = await channel.messages.fetch(
        saved.messageId
      );
    } catch (error) {
      if (error.code !== 10008) throw error;
    }
  }

  const container = buildMusicPanel();

  if (message) {
    await message.edit({
      components: [container]
    });
  } else {
    message = await channel.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });
  }

  await setConfigValue(key, {
    channelId: channel.id,
    messageId: message.id
  });

  console.log('✅ Musique — Panneau synchronisé');
}

// ==========================================
// PROMOCODE TRACKER
// ==========================================

function buildPromoPanel() {
  return new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `# ${PROMO_CONFIG.emoji} Promocode Tracker\n` +
        '-# Retrouve les codes promotionnels disponibles ' +
        'et économise sur tes achats en ligne.'
      )
    )

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    )

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        '**Rechercher des codes promotionnels**\n' +
        '-# Renseigne le nom ou l’adresse du site marchand ' +
        'pour retrouver les codes promotionnels disponibles.\n' +
        '-# Les résultats de tes recherches sont privés.'
      )
    )

    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('promo_search')
          .setLabel('Rechercher des codes promotionnels')
          .setStyle(ButtonStyle.Secondary)
      )
    );
}

async function publishPromoPanel(guild) {
  const channel = await guild.channels.fetch(
    PROMO_CONFIG.channelId
  );

  if (!channel?.isTextBased()) {
    throw new Error('Salon Promocode Tracker introuvable.');
  }

  const key = `promoPanel_${guild.id}`;
  const saved = await getConfigValue(key, null);

  let message = null;

  if (saved?.messageId) {
    try {
      message = await channel.messages.fetch(
        saved.messageId
      );
    } catch (error) {
      if (error.code !== 10008) throw error;
    }
  }

  const container = buildPromoPanel();

  if (message) {
    await message.edit({
      components: [container]
    });
  } else {
    message = await channel.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });
  }

  await setConfigValue(key, {
    channelId: channel.id,
    messageId: message.id
  });

  console.log('✅ Promocode Tracker — Panneau synchronisé');
}

function buildPromoSearchModal() {
  return new ModalBuilder()
    .setCustomId('promo_search_modal')
    .setTitle('Recherche de codes promotionnels')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('promo_merchant')
          .setLabel('Nom ou adresse du site marchand')
          .setPlaceholder('ASOS, Nike, amazon.fr...')
          .setStyle(TextInputStyle.Short)
          .setMinLength(2)
          .setMaxLength(200)
          .setRequired(true)
      )
    );
}

// ==========================================
// PROMOCODE TRACKER — DIAGNOSTIC DES SOURCES
// ==========================================

// ==========================================
// PROMOCODE TRACKER — MOTEUR DE RECHERCHE
// ==========================================

const promoCache = new Map();
const promoPending = new Map();
const promoCooldowns = new Map();

function normalizePromoMerchant(input) {
  let value = input.trim().toLowerCase();

  if (
    /^https?:\/\//i.test(value) ||
    /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(value)
  ) {
    try {
      const url = new URL(
        /^https?:\/\//i.test(value)
          ? value
          : `https://${value}`
      );

      value = url.hostname
        .replace(/^www\./, '')
        .replace(/\.(co\.uk|com\.fr|com|fr|net|eu|de|it|es)$/i, '');
    } catch {
      return null;
    }
  }

  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (slug.length < 2 || slug.length > 80) {
    return null;
  }

  return slug;
}

function cleanPromoText(value = '') {
  return value
    .replace(/\s+/g, ' ')
    .trim();
}

function safePromoText(value = '') {
  return cleanPromoText(value)
    .replace(/[\\`*_~|<>\[\]#@]/g, '')
    .slice(0, 250);
}

function getPromoExpiration(text) {
  const match = text.match(
    /(?:expire le|valable jusqu['’]?au)\s*:?\s*(\d{2})\/(\d{2})\/(\d{4})/i
  );

  if (!match) return null;

  return `${match[3]}-${match[2]}-${match[1]}`;
}

function isPromoExpired(expiration) {
  if (!expiration) return false;

  const today = new Intl.DateTimeFormat('fr-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());

  return expiration < today;
}

async function fetchPromoPage(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Boombot/1.0',
      'Accept': 'text/html,application/xhtml+xml',
      'Accept-Language': 'fr-FR,fr;q=0.9'
    },
    redirect: 'error',
    signal: AbortSignal.timeout(8000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  $('script, style, noscript').remove();

  return $;
}

function promoPageMatches($, merchant) {
  const title = $('title').text()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  return title.includes(
    merchant.replace(/-/g, '')
  );
}

function getPromoRelevance(title, context = '') {
  const normalize = value => value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'");

  const text = normalize(title);
  const details = normalize(context);

  const excludedPatterns = [
        /\b(?:produits?|articles?|echantillons?|cabas|trousses?|coffrets?|cadeaux?|miniatures?)\b.{0,30}\b(?:gratuits?|gratuites?|offerts?|offertes?)\b/,
    /\b(?:gratuits?|gratuites?|offerts?|offertes?)\b.{0,30}\b(?:produits?|articles?|echantillons?|cabas|trousses?|coffrets?|cadeaux?)\b/,
        /(?:un |une )?choix d[' ]articles/,
    /(?:un |une )?choix de produits/,
    /(?:certains|certaines) (?:articles|produits|marques)/,
    /articles? de la selection/,
    /produits? de la selection/,
    /selection d[' ]articles/,
    /selection de produits/,
    /une partie du catalogue/,
    /articles? participants?/,
    /produits? participants?/,
    /sur une categorie/,
    /(?:sur|pour|dans) (?:une |la |notre )?selection/,
    /articles? selectionnes?/,
    /produits? selectionnes?/,
    /articles? eligibles?/,
    /produits? eligibles?/,
    /(?:sur|pour) (?:les |des |vos )?(chaussures|sneakers|robes|jeans|pantalons|accessoires|parfums|montres|sacs|vestes|t-shirts|maquillage)/,
    /(?:sur|pour) (?:la |une )?collection/,
    /(?:sur|pour) (?:la |une )?gamme/,
    /ventes? privees?/,
    /ventes? flash/,
    /\bsoldes\b/,
    /\boutlet\b/,
    /\bcashback\b/,
    /carte[s]? cadeau[x]?/,
    /cadeau offert/,
    /achetes?.{0,30}offerts?/,
    /(?:2|3|deux|trois) articles? achetes?/,
    /(?:jusqu'a|a partir de).{0,20}(?:de reduction|%)/,
    /prix reduits?/,
    /sans code/
  ];

  if (excludedPatterns.some(pattern => pattern.test(text))) {
    return null;
  }

  if (
    /(?:uniquement|exclusivement|valable seulement).{0,40}(?:selection|collection|gamme|produits? eligibles?|articles? eligibles?)/.test(details)
  ) {
    return null;
  }

  const hasDiscount =
    /\d+\s*(?:%|€|euros?)/.test(text) ||
    /reduction|remise/.test(text);

  const freeShipping =
    /(?:livraison|expedition)(?: express)? (?:gratuite|offerte)|frais de port offerts/.test(text);

  if (!hasDiscount && !freeShipping) return null;

  const hasActualDiscount =
  /\d+(?:[.,]\d+)?\s*%/.test(text) ||
  /\d+(?:[.,]\d+)?\s*(?:€|euros?)\s*(?:de reduction|de remise|offerts?)/.test(text) ||
  /(?:reduction|remise) de \d+/.test(text);

if (freeShipping && !hasActualDiscount) return 50;

  if (/\bapplication\b|\bappli\b/.test(text)) {
  return 65;
}

  if (/etudiant|anniversaire|fidelite|membres?/.test(text)) {
    return 60;
  }

  if (/premiere commande|premier achat|nouveaux? clients?|bienvenue/.test(text)) {
    return 70;
  }

  if (/(?:des|minimum|a partir de)\s+\d+\s*(?:€|euros?)/.test(text)) {
    return 80;
  }

  if (/tout le site|tout le panier|toute la commande|sans minimum|sur votre commande|sur ta commande/.test(text)) {
    return 100;
  }

 // Portée de la réduction non confirmée.
return null;
}

function createPromoOffer({
  title,
  context,
  source,
  url,
  code = null
}) {
  title = cleanPromoText(title)
  .replace(/^meilleure offre\s*/i, '')
  .replace(/expire le\s*:?\s*\d{2}\/\d{2}\/\d{4}\s*/gi, '')
  .replace(/\s+/g, ' ')
  .trim();
  context = cleanPromoText(context);

  if (title.length < 10) return null;

  const relevance = getPromoRelevance(title, context);

if (relevance === null) return null;

  if (
    /offre expirée|code expiré|offre terminée/i
      .test(context)
  ) {
    return null;
  }

  const expiration = getPromoExpiration(context);

  if (isPromoExpired(expiration)) return null;

  // Ne jamais afficher un code masqué ou partiel.
  if (
    code &&
    (
      !/^[A-Z0-9_-]{3,40}$/i.test(code) ||
      /XXX|\*|•|…/i.test(code)
    )
  ) {
    code = null;
  }

return {
  title,
  expiration,
  source,
  url,
  code,
  relevance
};
}

// ==========================================
// EXTRACTEUR — RADINS
// ==========================================

async function searchPromoRadins(merchant) {
  const url =
    `https://www.radins.com/code-promo/${merchant}/`;

  const $ = await fetchPromoPage(url);

  if (!promoPageMatches($, merchant)) {
    return { offers: [], url: null };
  }

  const offers = [];

  $('.ws3vus5').each((_, element) => {
    const card = $(element);
    const context = cleanPromoText(card.text());

    if (!/voir le code/i.test(context)) return;

    const title = card
      .find('._1v8ds7z1')
      .first()
      .text();

    const offer = createPromoOffer({
      title,
      context,
      source: 'Radins',
      url
    });

    if (offer) offers.push(offer);
  });

  return { offers, url };
}

// ==========================================
// EXTRACTEUR — MA REDUC
// ==========================================

async function searchPromoMaReduc(merchant) {
  const name = merchant.charAt(0).toUpperCase() +
    merchant.slice(1);

  const url =
    `https://www.ma-reduc.com/reductions-pour-${name}.php`;

  const $ = await fetchPromoPage(url);

  if (!promoPageMatches($, merchant)) {
    return { offers: [], url: null };
  }

  const offers = [];

  $('.m-offer.-horizontalCommunity').each((_, element) => {
    const card = $(element);
    const context = cleanPromoText(card.text());

    const button = card.find('button.code-promo');

    if (!button.length) return;

    const title = context.match(
      /Code promo\s+(?:Expire le\s+\d{2}\/\d{2}\/\d{4}\s+)?(.+?)\s+(?:[A-Z0-9*]{3,40}\s+)?Voir le code/i
    )?.[1];

    if (!title) return;

    const offer = createPromoOffer({
      title,
      context,
      source: 'Ma Reduc',
      url
    });

    if (offer) offers.push(offer);
  });

  return { offers, url };
}

// ==========================================
// EXTRACTEUR — EBUYCLUB
// ==========================================

async function searchPromoEbuyclub(merchant) {
  const home = 'https://www.ebuyclub.com/';
  const directory = await fetchPromoPage(home);

  let url = null;

  directory('a[href]').each((_, element) => {
    if (url) return;

    const href = directory(element).attr('href');

    try {
      const candidate = new URL(href, home);

      if (candidate.origin !== 'https://www.ebuyclub.com') {
        return;
      }

      const match = candidate.pathname.match(
        /^\/reduction-(.+)-\d+$/
      );

      if (match?.[1] === merchant) {
        url = candidate.href;
      }
    } catch {}
  });

  if (!url) return { offers: [], url: null };

  const $ = await fetchPromoPage(url);

  if (!promoPageMatches($, merchant)) {
    return { offers: [], url: null };
  }

  const offers = [];

  $('.btn-code').each((_, element) => {
    const button = $(element);

    const card = button.closest(
      'div.relative.border.bg-white'
    );

    if (!card.length) return;

    const context = cleanPromoText(card.text());

    if (!/voir le code/i.test(context)) return;

    const title = card.find(
      'div.font-bold.cursor-pointer'
    ).first().text();

    const offer = createPromoOffer({
      title,
      context,
      source: 'eBuyClub',
      url
    });

    if (offer) offers.push(offer);
  });

  return { offers, url };
}

// ==========================================
// WIDILO — PAGE MARCHANDE
// ==========================================

async function searchPromoWidilo(merchant) {
  const url =
    `https://www.widilo.fr/code-promo/${merchant}`;

  const $ = await fetchPromoPage(url);

  if (!promoPageMatches($, merchant)) {
    return { offers: [], url: null };
  }

  // Aucun sélecteur de véritable code confirmé
  // lors du diagnostic Nike.
  return { offers: [], url };
}

// ==========================================
// RECHERCHE MULTISOURCE
// ==========================================


function getPromoDiscount(offer) {
  const match = offer.title.match(
    /(\d+(?:[.,]\d+)?)\s*(%|€|euros?)/i
  );

  if (!match) {
    return { amount: 0, unit: '' };
  }

  return {
    amount: Number(match[1].replace(',', '.')),
    unit: match[2] === '%' ? '%' : 'EUR'
  };
}

function getPromoDedupKey(offer) {
  if (offer.code) {
    return `code:${offer.code.toUpperCase()}`;
  }

  const text = offer.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

    const shipping =
  /(?:livraison|expedition)(?: express)? (?:gratuite|offerte)|frais de port offerts/.test(text);

const monetaryDiscount =
  /\d+(?:[.,]\d+)?\s*%/.test(text) ||
  /\d+(?:[.,]\d+)?\s*(?:€|euros?)\s*(?:de reduction|de remise)/.test(text);

if (shipping && !monetaryDiscount) {
  const minimum = text.match(
    /(?:des|a partir de|minimum de)\s*(\d+(?:[.,]\d+)?)\s*(?:€|euros?)/
  );

  if (minimum) {
    return [
      'shipping',
      minimum[1].replace(',', '.'),
      /express/.test(text) ? 'express' : 'standard',
      offer.source,
      offer.url
    ].join(':');
  }
}

  const discount = getPromoDiscount(offer);

  // Regrouper les offres anniversaire similaires.
  if (/anniversaire/.test(text) && discount.amount) {
    return [
      'anniversaire',
      discount.amount,
      discount.unit,
      offer.source,
      offer.url
    ].join(':');
  }

  return text.replace(/[^a-z0-9]/g, '');
}

function comparePromoOffers(a, b) {
  const relevance = b.relevance - a.relevance;

  if (relevance) return relevance;

  const codePriority =
    Number(Boolean(b.code)) -
    Number(Boolean(a.code));

  if (codePriority) return codePriority;

  const first = getPromoDiscount(a);
  const second = getPromoDiscount(b);

  if (first.unit === second.unit) {
    return second.amount - first.amount;
  }

  return 0;
}

async function searchPromoOffers(merchant) {
  const now = Date.now();

  for (const [key, entry] of promoCache) {
    if (entry.expiresAt <= now) {
      promoCache.delete(key);
    }
  }

  const cached = promoCache.get(merchant);

  if (cached) {
    console.log(`[PROMO] ${merchant} | CACHE`);
    return cached.data;
  }

  if (promoPending.has(merchant)) {
    return promoPending.get(merchant);
  }

  if (promoPending.size >= 3) {
    throw new Error('Trop de recherches simultanées.');
  }

  const operation = (async () => {
    const sources = [
      ['Radins', searchPromoRadins],
      ['Ma Reduc', searchPromoMaReduc],
      ['eBuyClub', searchPromoEbuyclub],
      ['Widilo', searchPromoWidilo]
    ];

    const results = await Promise.all(
      sources.map(async ([name, search]) => {
        try {
          const result = await search(merchant);

          console.log(
            `[PROMO] ${merchant} | ${name}` +
            ` | ${result.offers.length} offre(s)`
          );

          return {
            name,
            ...result,
            success: true
          };
        } catch (error) {
          console.warn(
            `[PROMO] ${merchant} | ${name}` +
            ` | ERROR | ${error.message}`
          );

          return {
            name,
            offers: [],
            url: null,
            success: false
          };
        }
      })
    );

    const seen = new Set();

const offers = results
  .flatMap(result => result.offers)
  .sort(comparePromoOffers)
  .filter(offer => {
    const key = getPromoDedupKey(offer);

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  })
  .slice(0, PROMO_CONFIG.maxResults);

    const data = {
      merchant,
      offers,
      sources: results,
      searchedAt: Date.now()
    };

    if (results.some(result => result.success)) {
      if (promoCache.size >= 200) {
        promoCache.delete(
          promoCache.keys().next().value
        );
      }

      promoCache.set(merchant, {
        data,
        expiresAt:
          Date.now() +
          (results.every(result => result.success)
            ? PROMO_CONFIG.cacheDuration
            : 60 * 1000)
      });
    }

    return data;
  })();

  promoPending.set(merchant, operation);

  try {
    return await operation;
  } finally {
    promoPending.delete(merchant);
  }
}

function buildPromoResults(data) {
  const merchant = data.merchant
    .replace(/-/g, ' ')
    .toUpperCase();

  const offers = data.offers.filter(
    offer => !isPromoExpired(offer.expiration)
  );

  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR);

  const addText = content => {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(content)
    );
  };

  const addSeparator = () => {
    container.addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    );
  };

  addText(
    `# ${PROMO_CONFIG.emoji} ${merchant}\n` +
    `-# ${offers.length} offre(s) promotionnelle(s) détectée(s)`
  );

  if (!offers.length) {
    addSeparator();

    addText(
      '**Aucun code promotionnel identifié**\n' +
      '-# Consulte les sources disponibles ci-dessous. ' +
      'Certaines offres peuvent ne pas être accessibles au bot.'
    );
  }

  for (const offer of offers) {
    addSeparator();

    const expiration = offer.expiration
      ? offer.expiration.split('-').reverse().join('/')
      : 'Non communiquée';

    addText(
      `**${safePromoText(offer.title)}**\n` +
      (
        offer.code
          ? `Code : \`${offer.code}\`\n`
          : '-# Code à consulter sur la source.\n'
      ) +
      `-# Expiration : ${expiration}\n` +
      `-# Source : ${offer.source}`
    );

    container.addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setLabel('Consulter l’offre')
          .setStyle(ButtonStyle.Link)
          .setURL(offer.url)
      )
    );
  }

  addSeparator();

  const availableSources = data.sources.filter(
    source => source.url
  );

  const failedSources = data.sources.filter(
    source => !source.success
  );

  if (availableSources.length) {
    addText('**Consulter les sources**');

    container.addActionRowComponents(
      new ActionRowBuilder().addComponents(
        availableSources.map(source =>
          new ButtonBuilder()
            .setLabel(source.name)
            .setStyle(ButtonStyle.Link)
            .setURL(source.url)
        )
      )
    );
  }

  if (failedSources.length) {
    addText(
      '-# Sources indisponibles : ' +
      failedSources.map(source => source.name).join(', ')
    );
  }

  addText(
    `-# Recherche effectuée <t:${Math.floor(data.searchedAt / 1000)}:R>\n` +
    '-# La validité des offres n’est pas garantie lors du paiement.'
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('promo_search')
        .setLabel('Nouvelle recherche')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  return container;
}

const REFERRAL_OFFERS = {};


function addReferralOffer(slug, data) {
  REFERRAL_OFFERS[`┃${slug}`] = {
    slug,
    title: data.title,
    category: data.category || 'banque',
    bonus: data.bonus ?? null,
    notice: data.notice || null,
    verifiedAt: data.verifiedAt || null,
    logoUrl: data.logoUrl || null,
    displayStatus: data.displayStatus || 'auto',
    url: data.url || null,
    referralCode: data.referralCode || null,
    signupUrl: data.signupUrl || null,
    officialUrl: data.officialUrl || null,
    referralTermsUrl: data.referralTermsUrl || null,
    steps: data.steps || [],
    ticketId: data.ticketId || null,
    draft: data.draft ?? false
  };
}


// ==========================
// PARRAINAGES BANCAIRES
// ==========================

addReferralOffer('boursobank', {
  title: 'BoursoBank',
  category: 'banque',
  bonus: '180 €',
  verifiedAt: '09/11/2026',
  notice: 'Prime soumise à conditions, avec risque de reprise avant 24 mois.',
  officialUrl: 'https://www.boursobank.com/bon-plan/parrainage-boursobank',
  ticketId: 'open_referral_ticket_boursobank',
  steps: [
    [
      'Ouvre ton premier compte via le lien de parrainage',
      '+20 € de prime pour toi à l’ouverture du compte'
    ],
    [
      'Verse-y 300 € pour obtenir la prime maximale',
      '+40 € de prime si 300 € déposés'
    ],
    [
      'Utilise ta carte une fois par mois pendant 3 mois',
      '+40 € de prime supplémentaire'
    ],
    [
      'Réalise une mobilité bancaire via EasyMove',
      '+80 € de prime supplémentaire'
    ]
  ]
});

addReferralOffer('fortuneo', {
  title: 'Fortuneo',
  category: 'banque',
  bonus: '150 €',
  verifiedAt: '09/11/2026',
  notice: 'Offre bancaire jusqu’au 30/11/2026, sous conditions. Compte et carte à conserver au moins 1 an.',
    officialUrl: 'https://www.fortuneo.fr/parrainage',
  signupUrl: 'https://www.fortuneo.fr/compte-bancaire',
  ticketId: 'open_referral_ticket_fortuneo',
  
steps: [
  [
    'Ouvre ton premier compte Fortuneo avec Fosfo ou Gold',
    '+80 € avec Fosfo ou +150 € avec Gold Mastercard'
  ],
  [
    'Renseigne le code parrain pendant ton inscription',
    'Code à saisir dans le formulaire de souscription'
  ],
  [
    'Verse 300 € dans les 6 jours suivant l’ouverture',
    'Versement obligatoire pour obtenir la prime'
  ],
  [
    'Découvre les offres Bourse et assurance-vie',
    'Jusqu’à 80 € en Bourse ou 120 € en assurance-vie, sous conditions ; offres non cumulables'
  ]
]

});



addReferralOffer('revolut', {
  title: 'Revolut',
  category: 'banque',
  bonus: 'Jusqu’à 60 € reversés au filleul',
url: null,
  notice: 'Campagne du 10/11/2026 : échéance le 17/11/2026 à 20h59 UTC. Maximum 10 parrainages récompensés. Partage 50/50 proposé par le parrain, non versé directement par Revolut.',
  steps: [
    [
      'Inscris-toi avec mon lien Revolut',
      'Crée ton compte et valide ton identité'
    ],
    [
      'Ajoute de l’argent sur ton compte',
      'Alimente ton compte conformément aux conditions de la campagne'
    ],
    [
      'Commande ta carte physique',
      'Ajoute également ta carte à Apple Pay ou Google Pay'
    ],
    [
      'Effectue 3 achats de 5 € minimum',
      'Achats éligibles à réaliser avant la date limite'
    ],
    [
      'Dépose 100 € sur ton compte épargne',
      'Condition supplémentaire pour débloquer les 20 € de bonus épargne'
    ],
    [
      'Récupère ta part de la prime',
      '50 € reversés par le parrain, ou 60 € si le bonus épargne est obtenu'
    ]
  ]
});


// ==========================
// AUTRES ENSEIGNES
// ==========================

const REFERRAL_CATALOG = {
  banque: [
    ['revolut', 'Revolut']
  ],

  investissement: [
    ['trade-republic', 'Trade Republic'],
    ['trading212', 'Trading 212'],
    ['finary', 'Finary']
  ],

  crypto: [
    ['coinbase', 'Coinbase'],
    ['swissborg', 'SwissBorg']
  ],

  cashback: [
    ['igraal', 'iGraal'],
    ['joko', 'Joko']
  ],

  aides: [
    ['pass-culture', 'Pass Culture'],
    ['prime-activité', 'Prime d’activité'],
    ['contrat-engagement-jeune', 'Engagement jeune'],
    ['rsa-jeune-actif', 'RSA jeune actif'],
    ['aides-logement', 'Aides au logement'],
    ['aides-étudiantes', 'Aides étudiantes'],
    ['aide-mobili-jeune', 'MOBILI-JEUNE'],
    ['fonds-aide-jeunes', 'Fonds d’aide aux jeunes'],
    ['service-civique', 'Service civique'],
    ['aides-mobilité', 'Aides à la mobilité'],
    ['aides-permis', 'Aides au permis'],
    ['autres-aides', 'Autres aides']
  ]
};





// ============================================================
// SURVEILLANCE DES ANNONCES — CONFIGURATION ET MONGODB
// ============================================================

// ============================================================
// LETTERBOXD — CONFIGURATION
// ============================================================

const LETTERBOXD_CONFIG = {
  panelChannelId: SERVER.CINEMA_PANEL_CHANNEL_ID,
historyChannelId: SERVER.CINEMA_HISTORY_CHANNEL_ID,
  emojiId: EMOJIS.LETTERBOXD_ID,

  panelConfigKey: 'letterboxdPublicPanel',

  top500Url:
    'https://letterboxd.com/official/list/letterboxds-top-500-films/',

  tmdbApiUrl: 'https://api.themoviedb.org/3',
  tmdbImageUrl: 'https://image.tmdb.org/t/p',

  language: 'fr-FR',
  region: 'FR',

cacheDurationMs: 60 * 1000,
top500CacheDurationMs: 6 * 60 * 60 * 1000,
  requestTimeoutMs: 15000,

castLimit: 5
};

async function tmdbRequest(endpoint, params = {}) {
  const token = process.env.TMDB_ACCESS_TOKEN;

  if (!token) {
    throw new Error('TMDB_ACCESS_TOKEN manquant.');
  }

  const url = new URL(
    `${LETTERBOXD_CONFIG.tmdbApiUrl}${endpoint}`
  );

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json'
    },
    signal: AbortSignal.timeout(
      LETTERBOXD_CONFIG.requestTimeoutMs
    )
  });

  if (!response.ok) {
    const error = new Error(`TMDB — HTTP ${response.status}`);
    error.status = response.status;
    if (response.status === 429) {
      const header = response.headers.get('Retry-After')?.trim() || '';
      const delay = /^\d+$/.test(header) ? Number(header) * 1000 : Date.parse(header) - Date.now();
      error.retryAfterMs = Number.isSafeInteger(delay) && delay > 0 ? delay : 60000;
    }
    throw error;
  }

  return response.json();
}

async function testTmdbConnection() {
  try {
    await tmdbRequest('/configuration');

    console.log('✅ Letterboxd — API TMDB connectée');
  } catch (error) {
    console.error(
      '❌ Letterboxd — Connexion TMDB impossible :',
      error.message
    );
  }
}

function buildLetterboxdMainPanel(guild) {
const emoji = findAvailableEmoji(
  guild,
  e => e.id === LETTERBOXD_CONFIG.emojiId
)?.toString() || '🎬';

  return new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `# ${emoji} Roulette Letterboxd\n` +
        '-# Laisse le hasard choisir ton prochain film et découvre de nouvelles œuvres cinématographiques.'
      )
    )

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    )

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
'**Ton profil Letterboxd**\n' +
        '-# Associe ton compte Letterboxd pour personnaliser tes tirages, exclure les films déjà visionnés et accéder directement à ta watchlist.'
      )
    )

    .addActionRowComponents(
  new ActionRowBuilder().addComponents(
    new ButtonBuilder()
.setCustomId('letterboxd_profile_associate')
.setLabel('Associer mon profil Letterboxd')
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId('letterboxd_profile')
      .setLabel('Mon profil')
      .setStyle(ButtonStyle.Secondary)
  )
)

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    )

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        '**Les 500 meilleurs films**\n' +
        '-# Découvre aléatoirement un film parmi les 500 œuvres les mieux notées par la communauté Letterboxd.\n' +
        '-# Les films déjà visionnés sont automatiquement exclus si ton profil est enregistré.'
      )
    )

    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('letterboxd_top500')
          .setLabel('Tirer un film du Top 500')
          .setStyle(ButtonStyle.Secondary)
      )
    )

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    )

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        '**Ta watchlist personnelle**\n' +
        '-# Laisse le hasard sélectionner un film parmi ceux que tu souhaites regarder.\n' +
        '-# Ta watchlist doit être accessible publiquement.'
      )
    )

    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('letterboxd_watchlist')
          .setLabel('Tirer un film de ma watchlist')
          .setStyle(ButtonStyle.Secondary)
      )
    )

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    )

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        '**Proposer un film**\n' +
        '-# Recherche un film de ton choix et partage-le avec la communauté.'
      )
    )

    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('letterboxd_propose')
          .setLabel('Proposer un film')
          .setStyle(ButtonStyle.Secondary)
      )
    );
}

async function publishLetterboxdPanel(guild) {
  const channel = await guild.channels.fetch(
    LETTERBOXD_CONFIG.panelChannelId
  );

  if (!channel?.isTextBased()) {
    throw new Error('Salon roulette introuvable.');
  }

  const saved = await getConfigValue(
    LETTERBOXD_CONFIG.panelConfigKey,
    null
  );

  const container = buildLetterboxdMainPanel(guild);

  let message = null;

  if (saved?.messageId) {
    try {
      message = await channel.messages.fetch(
        saved.messageId
      );
    } catch (error) {
      if (error.code !== 10008) throw error;
    }
  }

  if (message) {
    await message.edit({
      components: [container]
    });
  } else {
    message = await channel.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });
  }

  await setConfigValue(
    LETTERBOXD_CONFIG.panelConfigKey,
    {
      channelId: channel.id,
      messageId: message.id
    }
  );

  console.log('✅ Letterboxd — Panneau synchronisé');

  return message;
}

// ============================================================
// LETTERBOXD — MOTEUR DE RÉCUPÉRATION DES FILMS
// ============================================================

const letterboxdListCache = new Map();
const letterboxdPendingRequests = new Map();
const letterboxdDrawSessions = new Map();
const letterboxdPublicationLocks = new Set();
const letterboxdVoiceLocks = new Set();

const letterboxdProfileSchema = new mongoose.Schema({
  guildId: {
    type: String,
    required: true
  },
  userId: {
    type: String,
    required: true
  },
  username: {
    type: String,
    required: true
  }
}, { timestamps: true });

letterboxdProfileSchema.index(
  { guildId: 1, userId: 1 },
  { unique: true }
);

const LetterboxdProfile =
  mongoose.models.LetterboxdProfile ||
  mongoose.model(
    'LetterboxdProfile',
    letterboxdProfileSchema
  );

  const letterboxdWatchlistTrackingSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  username: { type: String, required: true },

  startedAt: { type: Date, default: Date.now },

  pendingSlugs: { type: [String], default: [] },
  completedSlugs: { type: [String], default: [] },

  lastSyncAt: Date
}, { timestamps: true });

letterboxdWatchlistTrackingSchema.index(
  { guildId: 1, userId: 1 },
  { unique: true }
);

const LetterboxdWatchlistTracking =
  mongoose.models.LetterboxdWatchlistTracking ||
  mongoose.model(
    'LetterboxdWatchlistTracking',
    letterboxdWatchlistTrackingSchema
  );

const letterboxdSelectionSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  drawId: { type: String, required: true, unique: true },

  film: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },

  source: String,
  total: Number,
  messageId: String,
  channelId: String,
  threadId: String,
    tmdbId: Number,
  filmDisplayName: String,
  voiceChannelId: String,
voiceChannelIds: {
  type: [String],
  default: []
},
  selectedAt: {
    type: Date,
    default: Date.now
  }
});

letterboxdSelectionSchema.index({
  guildId: 1,
  userId: 1,
  selectedAt: -1
});

const LetterboxdSelection =
  mongoose.models.LetterboxdSelection ||
  mongoose.model(
    'LetterboxdSelection',
    letterboxdSelectionSchema
  );

async function fetchLetterboxdPage(url) {
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: 'text/html'
        },
        signal: AbortSignal.timeout(
          LETTERBOXD_CONFIG.requestTimeoutMs
        )
      });

      if (!response.ok) {
        const error = new Error(
          `Letterboxd — HTTP ${response.status} — ${url}`
        );

        error.status = response.status;
        throw error;
      }

      return cheerio.load(await response.text());

    } catch (error) {
      lastError = error;

      console.warn(
        `[LETTERBOXD] Tentative ${attempt}/3 —`,
        url,
        error.message
      );

      if ([401, 403, 404, 429].includes(error.status)) {
        throw error;
      }

      if (attempt < 3) {
        await new Promise(resolve =>
          setTimeout(resolve, 2000 * attempt)
        );
      }
    }
  }

  throw lastError;
}

async function fetchLetterboxdList(baseUrl, limit = Infinity) {
  const cached = letterboxdListCache.get(baseUrl);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.films;
  }

  if (letterboxdPendingRequests.has(baseUrl)) {
    return letterboxdPendingRequests.get(baseUrl);
  }

  const request = (async () => {
    const films = new Map();
    const visited = new Set();

    let pageUrl = baseUrl;

    while (pageUrl && films.size < limit) {
      if (visited.has(pageUrl)) break;
      visited.add(pageUrl);

      const $ = await fetchLetterboxdPage(pageUrl);

      const profileMatch = baseUrl.match(
  /^https:\/\/letterboxd\.com\/([a-z0-9_]+)\/(?:films|watchlist)\/$/i
);

if (profileMatch && pageUrl === baseUrl) {
  const username = profileMatch[1];
  const cachedAvatar = letterboxdAvatarCache.get(username);

  if (!cachedAvatar || cachedAvatar.expiresAt <= Date.now()) {
    cacheLetterboxdAvatar($, pageUrl, username);
  }
}

      $('[data-film-slug], [data-item-slug], [data-target-link]')
        .each((_, element) => {
          const item = $(element);

          const target =
            item.attr('data-target-link') || '';

          const slug =
            item.attr('data-film-slug') ||
            item.attr('data-item-slug') ||
            target.match(/\/film\/([^/]+)\//)?.[1];

          if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
            return;
          }

          if (films.has(slug)) return;

          const title =
            item.attr('data-film-name') ||
            item.attr('data-item-name') ||
            item.find('img').attr('alt') ||
            slug.replace(/-/g, ' ');

          films.set(slug, {
            slug,
            title,
            url: `https://letterboxd.com/film/${slug}/`
          });
        });

      const next = $('a.next').first().attr('href');

      pageUrl = next
        ? new URL(next, pageUrl).href
        : null;

      if (pageUrl &&
          new URL(pageUrl).origin !== 'https://letterboxd.com') {
        throw new Error('Pagination Letterboxd invalide.');
      }

      if (pageUrl && films.size < limit) {
        await new Promise(resolve =>
          setTimeout(resolve, 1200)
        );
      }
    }

    const result = [...films.values()].slice(0, limit);

if (
  !result.length &&
  !baseUrl.endsWith('/films/') &&
  !baseUrl.endsWith('/watchlist/')
) {
  throw new Error(
    'Aucun film récupéré depuis Letterboxd.'
  );
}

    if (limit === 500 && result.length !== 500) {
      throw new Error(
        `Top 500 incomplet : ${result.length} films récupérés.`
      );
    }

letterboxdListCache.set(baseUrl, {
  films: result,
  expiresAt:
    Date.now() + (
      baseUrl === LETTERBOXD_CONFIG.top500Url
        ? LETTERBOXD_CONFIG.top500CacheDurationMs
        : LETTERBOXD_CONFIG.cacheDurationMs
    )
});

    console.log(
      `[LETTERBOXD] ${result.length} films récupérés — ${baseUrl}`
    );

    return result;
  })();

  letterboxdPendingRequests.set(baseUrl, request);

  try {
    return await request;
  } finally {
    letterboxdPendingRequests.delete(baseUrl);
  }
}

async function getLetterboxdTop500() {
  return fetchLetterboxdList(
    LETTERBOXD_CONFIG.top500Url,
    500
  );
}

async function getLetterboxdWatchlist(username) {
  const pseudo = username.trim().toLowerCase();

  if (!/^[a-z0-9_]{1,30}$/.test(pseudo)) {
    throw new Error('Pseudo Letterboxd invalide.');
  }

  return fetchLetterboxdList(
    `https://letterboxd.com/${pseudo}/watchlist/`
  );
}

const letterboxdWatchedPending = new Map();
const letterboxdWatchedRetry = new Map();
const letterboxdRssCache = new Map();

const letterboxdRssPending = new Map();
const letterboxdRssRetry = new Map();
async function getLetterboxdRssFilms(username) {
  const cached = letterboxdRssCache.get(username);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.films;
  }

  if (letterboxdRssPending.has(username)) return letterboxdRssPending.get(username);
  if ((letterboxdRssRetry.get(username)||0)>Date.now()) throw new Error('RSS Letterboxd temporairement indisponible');
  const operation=(async()=>{
  const url = `https://letterboxd.com/${username}/rss/`;
  const headers={Accept:'application/rss+xml, application/xml, text/xml'};
  if(cached?.etag)headers['If-None-Match']=cached.etag;
  if(cached?.lastModified)headers['If-Modified-Since']=cached.lastModified;
  try {
  const response = await fetch(url, {headers,signal:AbortSignal.timeout(10000)});
  if(response.status===304&&cached){
    letterboxdRssRetry.delete(username);
    letterboxdRssCache.set(username,{...cached,checkedAt:new Date().toISOString(),expiresAt:Date.now()+5*60000});
    return cached.films;
  }
  if (!response.ok) {
    const retry=response.headers.get('Retry-After');
    const delay=retry&&/^\d+$/.test(retry)?Number(retry)*1000:Date.parse(retry)-Date.now();
    const fallback=[403,429].includes(response.status)?30*60000:15*60000;
    letterboxdRssRetry.set(username,Date.now()+Math.max(fallback,Number.isFinite(delay)?delay:0));
    throw new Error(`RSS Letterboxd — HTTP ${response.status}`);
  }

  const $ = cheerio.load(await response.text(), {
    xmlMode: true
  });

  if (!$('rss channel').length) {
    throw new Error('Flux RSS Letterboxd invalide');
  }

  const films = new Map();

  $('channel > item').each((_, element) => {
    const item = $(element);

    const watchedDate = item
      .find('letterboxd\\:watchedDate')
      .first()
      .text()
      .trim();

    const title = item
      .find('letterboxd\\:filmTitle')
      .first()
      .text()
      .trim();

    const link = item
      .children('link')
      .first()
      .text()
      .trim();

    if (!watchedDate || !title || !link) return;

    let target;

    try {
      target = new URL(link);
    } catch {
      return;
    }

    if (target.origin !== 'https://letterboxd.com') {
      return;
    }

    const slug = target.pathname.match(
      /^\/[^/]+\/film\/([a-z0-9-]+)(?:\/\d+)?\/?$/i
    )?.[1];

    if (!slug) return;

    const film = { slug, title, url: `https://letterboxd.com/film/${slug}/` };
    if (username === PRIVATE_TASTE_USER) {
      if (target.pathname.split('/')[1]?.toLowerCase() !== username) return;
      const field = name => item.find('letterboxd\\:' + name).first().text().trim();
      const taste = extractRssTaste({
        watchedDate, publishedAt: item.children('pubDate').first().text().trim(),
        rawRating: field('memberRating'), rawLike: field('memberLike'), rawYear: field('filmYear')
      });
      if (taste) film.taste = taste;
      const previous = films.get(slug);
      if (previous?.taste && (!taste || previous.taste.publishedAt >= taste.publishedAt)) return;
    }
    films.set(slug, film);
  });

  const result = [...films.values()];

  letterboxdRssCache.set(username, {
    films: result,
    etag:response.headers.get('ETag'),
    lastModified:response.headers.get('Last-Modified'),
    checkedAt:new Date().toISOString(),
    expiresAt: Date.now() + 5 * 60 * 1000
  });

  console.log(
    `[LETTERBOXD RSS] ${username} — ${result.length} films récupérés`
  );

  letterboxdRssRetry.delete(username);
  return result;
  }catch(error){
    if((letterboxdRssRetry.get(username)||0)<=Date.now())letterboxdRssRetry.set(username,Date.now()+15*60000);
    throw error;
  }
  })();
  letterboxdRssPending.set(username,operation);
  try{return await operation;}finally{letterboxdRssPending.delete(username);}
}


async function getLetterboxdWatchedFilms(
  username,
  { allowStale = false, conservative = false, rssOnly = false } = {}
) {
  const pseudo = username.trim().toLowerCase();

  if (!/^[a-z0-9_]{1,30}$/.test(pseudo)) {
    throw new Error('Pseudo Letterboxd invalide.');
  }

  const key = `letterboxdWatchedSnapshot_${pseudo}`;

  if (!letterboxdWatchedPending.has(pseudo)) {
    const operation = (async () => {
      let saved = await getConfigValue(key, null);

      if (
        !rssOnly && (letterboxdWatchedRetry.get(pseudo) || 0)
        <= Date.now()
      ) {
        try {
          const films = await fetchLetterboxdList(
            `https://letterboxd.com/${pseudo}/films/`
          );

          if (!films.length && saved?.films?.length) {
            throw new Error('Liste vide inattendue');
          }

          if (conservative && Array.isArray(saved?.films)) {
            const freshSlugs = new Set(films.map(film => film.slug));
            if (saved.films.some(film => !freshSlugs.has(film.slug))) {
              throw new Error('Liste visionnée potentiellement partielle');
            }
          }

          const snapshot = {
            films,
            syncedAt: new Date().toISOString()
          };

          await setConfigValue(key, snapshot);

          return {
            ...snapshot,
            stale: false
          };

        } catch (error) {
          letterboxdWatchedRetry.set(
            pseudo,
            Date.now() + 15 * 60 * 1000
          );

          console.warn(
            '[LETTERBOXD] Synchronisation différée :',
            pseudo,
            error.message
          );
        }
      }

      if (!saved || !Array.isArray(saved.films)) {
        throw new Error(
          'Aucune sauvegarde Letterboxd disponible'
        );
      }

if (allowStale) {
  try {
    const rssFilms = await getLetterboxdRssFilms(pseudo);

    const merged = new Map(
      saved.films.map(film => [film.slug, film])
    );

    let added = 0;

    for (const film of rssFilms) {
      if (!merged.has(film.slug)) {
        const {taste, ...watchedFilm} = film;
        merged.set(film.slug, watchedFilm);
        added++;
      }
    }

    saved = {
      ...saved,
      films: [...merged.values()],
      rssSyncedAt: letterboxdRssCache.get(pseudo)?.checkedAt || new Date().toISOString()
    };

    if(!rssOnly||added>0)await setConfigValue(key, saved);

    console.log(
      `[LETTERBOXD RSS] ${pseudo} — ${added} nouveau(x) film(s), ${saved.films.length} au total`
    );

    return {
      ...saved,
      stale: true,
      rssUpdated: true,
      rssFilms
    };

  } catch (error) {
    console.warn(
      `[LETTERBOXD RSS] ${pseudo} —`,
      error.message
    );
  }
}

return {
  ...saved,
  stale: true
};
    })();

    letterboxdWatchedPending.set(pseudo, operation);

    operation.finally(() =>
      letterboxdWatchedPending.delete(pseudo)
    ).catch(() => {});
  }

  const result =
    await letterboxdWatchedPending.get(pseudo);

  if (result.stale && !allowStale) {
    throw new Error('Films visionnés non actualisés');
  }

  return allowStale ? result : result.films;
}
async function excludeLetterboxdWatchedFilms(
  films,
  username
) {
  if (!username) {
    return films;
  }

  const snapshot = await getLetterboxdWatchedFilms(
    username,
    { allowStale: true }
  );

  const watchedFilms = snapshot.films;

  const watchedSlugs = new Set(
    watchedFilms.map(film => film.slug)
  );

  const filteredFilms = films.filter(
    film => !watchedSlugs.has(film.slug)
  );

  console.log(
    `[LETTERBOXD] ${username} — ` +
    `${watchedSlugs.size} films visionnés — ` +
    `${films.length - filteredFilms.length} films exclus — ` +
    `${filteredFilms.length} films disponibles — ` +
    `Source : ${snapshot.stale ? 'MongoDB / RSS' : 'Letterboxd'}`
  );

  return filteredFilms;
}

function pickRandomLetterboxdFilm(films) {
  if (!films.length) {
    throw new Error('Aucun film disponible.');
  }

  return films[
    Math.floor(Math.random() * films.length)
  ];
}

const LETTERBOXD_RECENT_DRAW_LIMIT = 20;

function letterboxdRecentDrawKey(guildId, userId) {
  return `letterboxdRecentDraws_${guildId}_${userId}`;
}

async function pickRecentLetterboxdFilm(films, guildId, userId) {
  const saved = await getConfigValue(
    letterboxdRecentDrawKey(guildId, userId),
    []
  );

  const recent = Array.isArray(saved) ? saved : [];
  const recentSlugs = new Set(recent);

  const fresh = films.filter(
    film => !recentSlugs.has(film.slug)
  );

  if (fresh.length) {
    return pickRandomLetterboxdFilm(fresh);
  }

  const oldest = [...films].sort((a, b) =>
    recent.lastIndexOf(a.slug) - recent.lastIndexOf(b.slug)
  );

  return pickRandomLetterboxdFilm(oldest.slice(0, 1));
}

async function rememberLetterboxdDraw(guildId, userId, slug) {
  if (!slug) return;

  try {
    await Config.updateOne(
      { key: letterboxdRecentDrawKey(guildId, userId) },
      {
        $push: {
          value: {
            $each: [slug],
            $slice: -LETTERBOXD_RECENT_DRAW_LIMIT
          }
        }
      },
      { upsert: true }
    );
  } catch (error) {
    console.error('[LETTERBOXD] Historique des tirages :', error);
  }
}

const letterboxdTrackingQueues = new Map();

async function syncLetterboxdWatchlistTracking(
  profile,
  watchedSlugs,
  watchlistFilms,
  partialSync = false,
  strictFull = false
) {
  const key = {
    guildId: profile.guildId,
    userId: profile.userId
  };

  const queueKey = `${key.guildId}:${key.userId}`;

  const previous =
    letterboxdTrackingQueues.get(queueKey) ||
    Promise.resolve();

  const operation = previous.catch(() => {}).then(async () => {
    const currentProfile =
      await LetterboxdProfile.findOne(key).lean();

    if (currentProfile?.username !== profile.username) {
      throw new Error('Profil Letterboxd modifié.');
    }

    const saved =
      await LetterboxdWatchlistTracking.findOne(key).lean();

    const sameProfile =
      saved?.username === profile.username;

    const pending = new Set(
      sameProfile ? saved.pendingSlugs : []
    );

    const completed = new Set(
      sameProfile ? saved.completedSlugs : []
    );

    const currentWatchlist = new Set(
      watchlistFilms.map(film => film.slug)
    );

    if (strictFull && (
      (!partialSync && [...pending].some(slug => !currentWatchlist.has(slug) && !watchedSlugs.has(slug))) ||
      [...completed].some(slug => !watchedSlugs.has(slug))
    )) {
      throw new Error('Synchronisation widget potentiellement partielle');
    }

    // Films précédemment suivis et désormais visionnés.
    for (const slug of pending) {
      if (watchedSlugs.has(slug)) {
        completed.add(slug);
      }
    }

    // Films actuellement présents et non visionnés.
    const nextPending = [
      ...new Set([
        ...currentWatchlist,
        ...(partialSync ? pending : [])
      ])
    ].filter(
      slug => !watchedSlugs.has(slug)
    );


    const tracking =
      await LetterboxdWatchlistTracking.findOneAndUpdate(
        key,
        {
          $set: {
            username: profile.username,
            startedAt: sameProfile
              ? saved.startedAt
              : new Date(),

            pendingSlugs: nextPending,
            completedSlugs: [...completed],
            lastSyncAt: new Date()
          }
        },
        {
          upsert: true,
          new: true
        }
      ).lean();


    const seen = tracking.completedSlugs.length;
    const remaining = tracking.pendingSlugs.length;

    return {
      seen,
      remaining,
      total: seen + remaining,
      startedAt: tracking.startedAt
    };
  });

  letterboxdTrackingQueues.set(queueKey, operation);

  try {
    return await operation;
  } finally {
    if (
      letterboxdTrackingQueues.get(queueKey) === operation
    ) {
      letterboxdTrackingQueues.delete(queueKey);
    }
  }
}

async function generateLetterboxdProgressBar(seen, total) {
  const width = 1000;
  const height = 20;
  const radius = height / 2;

  const ratio = total > 0
    ? Math.max(0, Math.min(1, seen / total))
    : 0;

  const filledWidth = width * ratio;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="${width}"
         height="${height}"
         viewBox="0 0 ${width} ${height}">

      <defs>
        <linearGradient id="letterboxd"
          gradientUnits="userSpaceOnUse"
          x1="0" y1="0"
          x2="${Math.max(1, filledWidth)}" y2="0">
          <stop offset="0%" stop-color="#FF8000"/>
          <stop offset="50%" stop-color="#00D735"/>
          <stop offset="100%" stop-color="#40BCF4"/>
        </linearGradient>
      </defs>

      <rect width="${width}"
            height="${height}"
            rx="${radius}"
            fill="#41434A"/>

      <rect width="${filledWidth}"
            height="${height}"
            rx="${Math.min(radius, filledWidth / 2)}"
            fill="url(#letterboxd)"/>

    </svg>
  `;

  return sharp(Buffer.from(svg))
    .png()
    .toBuffer();
}

const letterboxdAvatarCache = new Map();

function cacheLetterboxdAvatar($, pageUrl, username) {
  try {
    const rawUrl =
      $('.profile-header .avatar img').first().attr('src') ||
      $('.profile-avatar img').first().attr('src') ||
      $('.profile-header .avatar img').first().attr('data-src') ||
      $(`a.avatar[href="/${username}/"] img`).first().attr('src') ||
      $(`a[href="/${username}/"] .avatar img`).first().attr('src');

    if (!rawUrl) {
      console.log(
        `[LETTERBOXD] Avatar absent du HTML : ${pageUrl}`
      );
      return;
    }

    const url = new URL(rawUrl, pageUrl);

    if (url.protocol !== 'https:') return;

    letterboxdAvatarCache.set(username, {
      url: url.href,
      expiresAt: Date.now() + 60 * 60 * 1000
    });

    console.log(
      `[LETTERBOXD] Avatar récupéré : ${username} — ${url.href}`
    );

  } catch (error) {
    console.warn(
      '[LETTERBOXD] Extraction avatar :',
      error.message
    );
  }
}

async function buildLetterboxdProfilePanel(guild, userId) {
  const profile = await LetterboxdProfile.findOne({
    guildId: guild.id,
    userId
  }).lean();

  const emoji = findAvailableEmoji(
    guild,
    e => e.id === LETTERBOXD_CONFIG.emojiId
  )?.toString() || '🎬';

  const container = new ContainerBuilder();


  const files = [];

if (!profile) {
  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${emoji} Mon profil Letterboxd`
    )
  );

  container.addSeparatorComponents(
    new SeparatorBuilder()
      .setDivider(true)
      .setSpacing(SeparatorSpacingSize.Small)
  );
} else {

const [watched, watchlist, top500] =
  await Promise.allSettled([
    getLetterboxdWatchedFilms(
      profile.username,
      { allowStale: true }
    ),
    getLetterboxdWatchlist(profile.username),
    getLetterboxdTop500()
  ]);

for (const [label, result] of [
  ['Films visionnés', watched],
  ['Watchlist', watchlist],
  ['Top 500', top500]
]) {
  if (result.status === 'rejected') {
    console.error(
      `[LETTERBOXD] ${profile.username} — ${label} :`,
      result.reason
    );
  }
}

  const watchedSlugs =
    watched.status === 'fulfilled'
      ? new Set(watched.value.films.map(film => film.slug))
      : null;

  const watchedCount = watchedSlugs?.size ?? null;

  const watchlistCount =
    watchlist.status === 'fulfilled'
      ? watchlist.value.length
      : null;

  const formatCount = value =>
    value === null
      ? 'Indisponible'
      : value.toLocaleString('fr-FR');

  const addText = content => {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(content)
    );
  };

  let tracking = null;

  if (
    watchedSlugs !== null &&
    (!watched.value.stale || watched.value.rssUpdated) &&
    watchlist.status === 'fulfilled'
  ) {
    try {
      tracking = await syncLetterboxdWatchlistTracking(
        profile,
        watchedSlugs,
        watchlist.value,
        watched.value.stale
      );
    } catch (error) {
      console.error(
        '[LETTERBOXD] Erreur suivi watchlist :',
        error
      );
    }
  }

  if (!tracking) {
    const saved =
      await LetterboxdWatchlistTracking.findOne({
        guildId: profile.guildId,
        userId: profile.userId,
        username: profile.username
      }).lean();

    if (saved) {
      tracking = {
        seen: saved.completedSlugs.length,
        total:
          saved.completedSlugs.length +
          saved.pendingSlugs.length,
        startedAt: saved.startedAt
      };
    }
  }

  let stats =
    `-# **${formatCount(watchedCount)}** films visionnés · ` +
    `**${formatCount(watchlistCount)}** en watchlist`;

  if (
    watched.status === 'fulfilled' &&
    watched.value.rssUpdated
  ) {
    const timestamp = Math.floor(
      new Date(watched.value.rssSyncedAt).getTime() / 1000
    );

    stats += `\n-# Synchronisation RSS : <t:${timestamp}:R>`;

  } else if (
    watched.status === 'fulfilled' &&
    watched.value.stale
  ) {
    const timestamp = Math.floor(
      new Date(watched.value.syncedAt).getTime() / 1000
    );

    stats += `\n-# Films visionnés : sauvegarde du <t:${timestamp}:d>`;
  }

  if (tracking) {
    const date = new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'Europe/Paris'
    }).format(new Date(tracking.startedAt));

  stats += `\n-# Suivi depuis le ${date}`;
}

const header =
  `# ${emoji} Compte associé : ` +
  `[${profile.username}](https://letterboxd.com/${profile.username}/) ` +
  `${EMOJIS.STATUS_ACTIVE}\n` +
  stats;

const cachedAvatar =
  letterboxdAvatarCache.get(profile.username);

const avatarUrl =
  cachedAvatar && cachedAvatar.expiresAt > Date.now()
    ? cachedAvatar.url
    : null;

if (avatarUrl) {
  container.addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(header)
      )
      .setThumbnailAccessory(
        new ThumbnailBuilder().setURL(avatarUrl)
      )
  );
} else {
  addText(header);
}

container.addSeparatorComponents(
  new SeparatorBuilder()
    .setDivider(true)
    .setSpacing(SeparatorSpacingSize.Small)
);

const addProgress = async (
  label,
  seen,
  total,
  fileName
) => {
  const percentage = total
    ? (seen / total) * 100
    : 0;

  addText(
    `-# **${label}** — ${seen}/${total} films · ` +
    `**${percentage.toLocaleString('fr-FR', {
      maximumFractionDigits: 1
    })} %**`
  );

  try {
    const buffer =
      await generateLetterboxdProgressBar(seen, total);

    container.addMediaGalleryComponents(
      new MediaGalleryBuilder().addItems(
        new MediaGalleryItemBuilder()
          .setURL(`attachment://${fileName}`)
      )
    );

    files.push(
      new AttachmentBuilder(buffer, {
        name: fileName
      })
    );

  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur progression :',
      error
    );
  }
};
  // TOP 500

  if (
    watchedSlugs !== null &&
    top500.status === 'fulfilled'
  ) {
    const total = top500.value.length;

    const seen = top500.value.filter(
      film => watchedSlugs.has(film.slug)
    ).length;

    await addProgress(
      'Top 500',
      seen,
      total,
      'letterboxd-top500.png'
    );
  } else {
    addText('-# Top 500 — Indisponible');
  }

  // WATCHLIST PERSONNELLE

  if (tracking) {
    if (tracking.total > 0) {
      await addProgress(
        'Watchlist personnelle',
        tracking.seen,
        tracking.total,
        'letterboxd-watchlist.png'
      );
    } else {
      addText(
        '-# Watchlist personnelle — Aucun film suivi'
      );
    }
  } else {
    addText('-# Watchlist personnelle — Indisponible');
  }

container.addSeparatorComponents(
  new SeparatorBuilder()
    .setDivider(true)
    .setSpacing(SeparatorSpacingSize.Small)
);

}

const buttons = [
    new ButtonBuilder()
      .setCustomId('letterboxd_profile_edit')
      .setLabel(
        profile
          ? 'Modifier mon pseudo'
          : 'Associer mon compte'
      )
      .setStyle(ButtonStyle.Secondary)
  ];

  if (profile) {
    buttons.push(
      new ButtonBuilder()
        .setLabel('Voir mon profil')
        .setStyle(ButtonStyle.Link)
        .setURL(
          `https://letterboxd.com/${profile.username}/`
        ),

      new ButtonBuilder()
        .setCustomId('letterboxd_profile_unlink')
        .setLabel('Dissocier')
        .setStyle(ButtonStyle.Secondary)
    );
  }

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(...buttons)
  );

  return { container, files };
}

function buildLetterboxdProfileModal(username = '', associate = false) {
  const input = new TextInputBuilder()
    .setCustomId('letterboxd_username')
    .setLabel('Ton pseudo Letterboxd')
    .setPlaceholder('Exemple : jegouzz')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(30)
    .setRequired(true);

  if (username) {
    input.setValue(username);
  }

  return new ModalBuilder()
    .setCustomId(
  associate
    ? 'letterboxd_profile_associate_modal'
    : 'letterboxd_profile_modal'
)
    .setTitle('Mon profil Letterboxd')
    .addComponents(
      new ActionRowBuilder().addComponents(input)
    );
}

function buildLetterboxdUsernameModal() {
  return new ModalBuilder()
    .setCustomId('letterboxd_watchlist_modal')
    .setTitle('Ta watchlist Letterboxd')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('letterboxd_username')
          .setLabel('Ton pseudo Letterboxd')
          .setPlaceholder('Exemple : jegouz')
          .setStyle(TextInputStyle.Short)
          .setMinLength(1)
          .setMaxLength(30)
          .setRequired(true)
      )
    );
}

async function getLetterboxdMovieDetails(film, { strictIdentity = false } = {}) {
    if (film.tmdbId && !strictIdentity) {
    return tmdbRequest(`/movie/${film.tmdbId}`, {
      language: LETTERBOXD_CONFIG.language,
      append_to_response: 'credits,videos,watch/providers',
      include_video_language: 'fr,en'
    });
  }
  const yearMatch = film.title.match(/\((\d{4})\)\s*$/);

  const title = film.title
    .replace(/\s*\(\d{4}\)\s*$/, '')
    .trim();

  // The strict widget path may disambiguate a Letterboxd duplicate slug such as
  // a film title with a release year suffix; avoid treating a year in a title as metadata.
  const slugYear = strictIdentity && typeof film.slug === 'string'
    ? film.slug.match(/-(\d{4})$/)?.[1] : null;
  const derivedYear = slugYear && Number(slugYear) >= 1880 &&
    Number(slugYear) <= new Date().getFullYear() + 2 && !title.endsWith(slugYear)
      ? slugYear : null;
  const year = yearMatch ? yearMatch[1] : derivedYear;

  const results = await tmdbRequest('/search/movie', {
    query: title,
    year: year || undefined,
    language: strictIdentity ? 'en-US' : LETTERBOXD_CONFIG.language,
    include_adult: false
  });

  let movie = results.results?.[0];
  if (strictIdentity) {
    const normalize = value => String(value || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[\p{P}\p{S}\s]/gu, '');
    const expected = normalize(title);
    const candidates = [...new Map((Array.isArray(results.results) ? results.results : [])
      .filter(candidate => Number.isSafeInteger(candidate?.id) && candidate.id > 0 && candidate.adult !== true)
      .filter(candidate => [candidate.title, candidate.original_title].some(name => normalize(name) === expected))
      .filter(candidate => !year || candidate.release_date?.slice(0,4) === year)
      .map(candidate => [candidate.id,candidate])).values()];
    if (candidates.length !== 1) throw new Error('Correspondance TMDB non certaine');
    movie = candidates[0];
  }

  if (!movie) {
    throw new Error(`Film introuvable sur TMDB : ${title}`);
  }

  const details = await tmdbRequest(`/movie/${movie.id}`, {
    language: LETTERBOXD_CONFIG.language,
    append_to_response: 'credits,videos,watch/providers',
    include_video_language: 'fr,en'
  });
  if (strictIdentity && (details?.id !== movie.id || details.adult === true ||
      (year && details.release_date?.slice(0,4) !== year))) {
    throw new Error('Correspondance TMDB non certaine');
  }
  return details;
}
// ============================================================
// LETTERBOXD — BANDEAU DE DISTRIBUTION
// ============================================================

async function buildLetterboxdCastBanner(cast) {
const width = 900;
const height = 235;

const portraitWidth = 168;
const portraitHeight = 170;
const gap = 0;
  const escapeXml = value =>
    String(value || '').replace(/[<>&"']/g, char => ({
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      '"': '&quot;',
      "'": '&apos;'
    }[char]));

  const shorten = (value, max) => {
    const text = String(value || '');

    return text.length > max
      ? text.slice(0, max - 1) + '…'
      : text;
  };

  const layers = [];

  const actors = cast.slice(0, LETTERBOXD_CONFIG.castLimit);

  const totalWidth =
    actors.length * portraitWidth +
    (actors.length - 1) * gap;

  const startX = Math.floor(
    (width - totalWidth) / 2
  );

  for (let i = 0; i < actors.length; i++) {
    const actor = actors[i];

    const left =
      startX + i * (portraitWidth + gap);

    let portrait;

    if (actor.profile_path) {
      try {
        const response = await fetch(
          `${LETTERBOXD_CONFIG.tmdbImageUrl}/w342${actor.profile_path}`,
          {
            signal: AbortSignal.timeout(10000)
          }
        );

        if (!response.ok) {
          throw new Error('Portrait indisponible');
        }

        portrait = await sharp(
          Buffer.from(await response.arrayBuffer())
        )
.resize(portraitWidth, portraitHeight, {
  fit: 'contain',
  position: 'centre',
  background: {
    r: 0,
    g: 0,
    b: 0,
    alpha: 0
  }
})
          .png()
          .toBuffer();

      } catch (error) {
        console.warn(
          '[LETTERBOXD] Portrait indisponible :',
          actor.name
        );
      }
    }

    if (!portrait) {
      portrait = await sharp({
        create: {
          width: portraitWidth,
          height: portraitHeight,
          channels: 4,
          background: '#36393f'
        }
      }).png().toBuffer();
    }

    layers.push({
      input: portrait,
      left,
      top: 0
    });

    const fontFile = path.join(
  __dirname,
  'assets',
  'fonts',
  'DejaVuSans.ttf'
);

const renderLabel = async (
  text,
  fontSize,
  color,
  bold = false
) => {
  const content = String(text || '').trim();

  if (!content) return null;

  const isAsian = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(content);

const selectedFontFile = isAsian
  ? path.join(
      __dirname,
      'assets',
      'fonts',
      'NotoSansCJKjp-Regular.otf'
    )
  : fontFile;

const selectedFontFamily = isAsian
  ? 'Noto Sans CJK JP'
  : 'DejaVu Sans';

  return sharp({
    text: {
      text: `<span foreground="${color}">` +
        (bold ? '<b>' : '') +
        escapeXml(content) +
        (bold ? '</b>' : '') +
        '</span>',
      font: `${selectedFontFamily} ${fontSize}`,
fontfile: selectedFontFile,
      width: portraitWidth - 16,
      align: 'centre',
      dpi: 72,
      rgba: true
    }
  }).png().toBuffer();
};

const actorDisplayName = [
  actor.name,
  actor.original_name
].find(name =>
  name && /^[\p{Script=Latin}\p{N}\p{P}\s]+$/u.test(name)
) || actor.name;

const actorName = await renderLabel(
  shorten(actorDisplayName, 28),
  14,
  '#dbdee1',
  true
);

const characterName = await renderLabel(
  shorten(
    String(actor.character || '')
      .replace(/\(voice\)/gi, '(voix)'),
    28
  ),
  12,
  '#949ba4',
  true
);

const labelLayers = [];
let currentTop = 4;

for (const input of [actorName, characterName]) {
  if (!input) continue;

  const metadata = await sharp(input).metadata();

  labelLayers.push({
    input,
    left: Math.floor(
      (portraitWidth - metadata.width) / 2
    ),
    top: currentTop
  });

  currentTop += metadata.height + 3;
}

const label = await sharp({
  create: {
    width: portraitWidth,
height: 65,
    channels: 4,
    background: {
      r: 0,
      g: 0,
      b: 0,
      alpha: 0
    }
  }
})
  .composite(labelLayers)
  .png()
  .toBuffer();

    layers.push({
      input: label,
      left,
      top: portraitHeight
    });
  }

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: {
        r: 0,
        g: 0,
        b: 0,
        alpha: 0
      }
    }
  })
.composite(layers)
.png()
.toBuffer()
.then(buffer =>
  sharp(buffer)
    .trim({
      background: '#00000000',
      threshold: 1
    })
    .png()
    .toBuffer()
);
}

async function buildLetterboxdHistoryPanel(
  guild,
  userId,
  page = 0
) {
  const pageSize = 10;

  const filter = {
    guildId: guild.id,
    userId
  };

  const total = await LetterboxdSelection.countDocuments(
    filter
  );

  const totalPages = Math.max(
    1,
    Math.ceil(total / pageSize)
  );

  page = Math.max(
    0,
    Math.min(page, totalPages - 1)
  );

  const selections = await LetterboxdSelection
    .find(filter)
    .sort({ selectedAt: -1, _id: -1 })
    .skip(page * pageSize)
    .limit(pageSize)
    .lean();

const emoji = findAvailableEmoji(
  guild,
  e => e.id === LETTERBOXD_CONFIG.emojiId
)?.toString() || '🎬';

  const container = new ContainerBuilder();

  const addText = content =>
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(content)
    );

  const separator = () =>
    container.addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(true)
        .setSpacing(SeparatorSpacingSize.Small)
    );

  addText(
    `# ${emoji} Mon historique personnel\n` +
    `-# ${total} film${total > 1 ? 's' : ''} sélectionné${total > 1 ? 's' : ''}`
  );

  separator();

  if (!selections.length) {
    addText(
      'Tu n’as encore sélectionné aucun film.\n' +
      '-# Lance une roulette pour commencer ton historique.'
    );

    return container;
  }

  for (const selection of selections) {
    const timestamp = Math.floor(
      new Date(selection.selectedAt).getTime() / 1000
    );

    const title = String(
      selection.film.title || selection.film.slug
    )
      .replace(/[\r\n]/g, ' ')
      .replace(/([\\[\]*_`~])/g, '\\$1')
      .slice(0, 150);

    const publicationLink = selection.messageId
      ? ` · [Voir la sélection](https://discord.com/channels/${guild.id}/${selection.channelId}/${selection.messageId})`
      : '';

    addText(
      `**[${title}](${selection.film.url})**\n` +
      `-# <t:${timestamp}:D> · ${selection.source}` +
      publicationLink
    );
  }

  separator();

  addText(
    `-# Page ${page + 1}/${totalPages}`
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(
          `letterboxd_history_page_${Math.max(0, page - 1)}`
        )
        .setLabel('Précédent')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(page === 0),

      new ButtonBuilder()
        .setCustomId(
          `letterboxd_history_page_${page + 1}`
        )
        .setLabel('Suivant')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(page >= totalPages - 1)
    )
  );

  return container;
}

async function buildLetterboxdTestResult(
  guild,
  film,
  source,
  total,
  selectedBy = null
) {
  const {
    SectionBuilder,
    ThumbnailBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder
  } = require('discord.js');

  const movie = await getLetterboxdMovieDetails(film);

const emoji = findAvailableEmoji(
  guild,
  e => e.id === LETTERBOXD_CONFIG.emojiId
)?.toString() || '🎬';

  const image = (path, size = 'w500') =>
    `${LETTERBOXD_CONFIG.tmdbImageUrl}/${size}${path}`;

  const year = movie.release_date?.slice(0, 4) || '';
  const filmDisplayName =
  `${movie.title}${year ? ` (${year})` : ''}`;

  const directors = (movie.credits?.crew || [])
    .filter(person => person.job === 'Director')
    .map(person => person.name)
    .join(', ') || 'Non renseigné';

    const getCrewNames = jobs =>
  [...new Set(
    (movie.credits?.crew || [])
      .filter(person => jobs.includes(person.job))
      .map(person => person.name)
      .filter(Boolean)
  )].slice(0, 3).join(', ');

const composers = getCrewNames([
  'Original Music Composer',
  'Composer'
]);


  const genres = (movie.genres || [])
    .map(genre => genre.name)
    .join(' · ') || 'Non renseigné';

  const countryNames = new Intl.DisplayNames(
  ['fr'],
  { type: 'region' }
);

const countries = (movie.production_countries || [])
  .map(country => {
    try {
      return countryNames.of(country.iso_3166_1)
        || country.name;
    } catch {
      return country.name;
    }
  })
  .join(', ') || 'Non renseigné';

  const duration = movie.runtime
    ? `${Math.floor(movie.runtime / 60)} h ${String(
        movie.runtime % 60
      ).padStart(2, '0')} min`
    : 'Non renseignée';

  const rating = movie.vote_count
  ? `${movie.vote_average.toFixed(1)}/10`
  : 'Non disponible';

const ratingStars = movie.vote_count
  ? (() => {
      const score = Math.round(
        Math.max(0, Math.min(10, movie.vote_average))
      ) / 2;

      const full = Math.floor(score);
      const half = score % 1 !== 0;
      const empty = 5 - full - (half ? 1 : 0);

      return '★'.repeat(full) +
        (half ? '⯨\u202F' : '') +
        '☆'.repeat(empty);
    })()
  : '☆☆☆☆☆';

  const money = value => {
  if (!value || value <= 0) return null;

  const format = number =>
    number.toLocaleString('fr-FR', {
      maximumFractionDigits: 1
    });

  if (value >= 1000000000) {
    return `${format(value / 1000000000)} Md$`;
  }

  if (value >= 1000000) {
    return `${format(value / 1000000)} M$`;
  }

  if (value >= 1000) {
    return `${format(value / 1000)} k$`;
  }

  return `${format(value)} $`;
};

  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR);

  const separator = () =>
    new SeparatorBuilder()
      .setDivider(true)
      .setSpacing(SeparatorSpacingSize.Small);

  const addText = content =>
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(content)
    );

  const header =
    `# ${emoji} ${movie.title}${year ? ` (${year})` : ''}\n` +
    `-# ${source} · ${total} film(s) disponible(s)`;

  addText(header);

  container.addSeparatorComponents(separator());

  const financialInfo = [
  money(movie.budget)
    ? `Budget : ${money(movie.budget)}`
    : null,

  money(movie.revenue)
    ? `Box-office : ${money(movie.revenue)}`
    : null
].filter(Boolean).join(' · ');

const information = [
  `Réalisé par **${directors}**`,
  `-# ${ratingStars} · ${rating} · TMDB`,
  `-# ${duration} · ${countries}`,
  `-# ${genres}`,

  composers
    ? `-# Musique originale : ${composers}`
    : null,

  financialInfo
    ? `-# ${financialInfo}`
    : null

].filter(Boolean).join('\n');

  if (movie.poster_path) {
    container.addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder()
            .setContent(information)
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder()
            .setURL(image(movie.poster_path))
        )
    );
  } else {
    addText(information);
  }

  container.addSeparatorComponents(separator());

addText(
  'Synopsis\n' +
  (movie.overview || 'Synopsis indisponible.')
    .slice(0, 2500)
    .split(/\r?\n/)
    .filter(line => line.trim())
    .map(line => `-# ${line}`)
    .join('\n')
);

  const files = [];

// DISTRIBUTION

const cast = (movie.credits?.cast || [])
  .slice(0, LETTERBOXD_CONFIG.castLimit);

if (cast.length) {
  container.addSeparatorComponents(separator());

  try {
    const banner = await buildLetterboxdCastBanner(cast);

    files.push({
      attachment: banner,
      name: 'letterboxd-cast.png'
    });

    container.addMediaGalleryComponents(
      new MediaGalleryBuilder().addItems(
        new MediaGalleryItemBuilder()
          .setURL('attachment://letterboxd-cast.png')
          .setDescription(
            cast.map(actor =>
              `${actor.name} — ${actor.character || ''}`
            ).join(' | ').slice(0, 1024)
          )
      )
    );

  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur bandeau distribution :',
      error
    );

    addText(
      cast.map(actor =>
        `**${actor.name}** — ${actor.character || ''}`
      ).join('\n')
    );
  }
}
// PLATEFORMES DE VISIONNAGE

container.addSeparatorComponents(separator());

const providers =
  movie['watch/providers']?.results?.[
    LETTERBOXD_CONFIG.region
  ];

const allProviders = [
  ...(providers?.flatrate || []),
  ...(providers?.free || []),
  ...(providers?.ads || []),
  ...(providers?.rent || []),
  ...(providers?.buy || [])
];

const uniqueProviders = [
  ...new Map(
    allProviders.map(provider => [
      provider.provider_id,
      provider
    ])
  ).values()
];

const providerNames = uniqueProviders
  .slice(0, 3)
  .map(provider => provider.provider_name)
  .join(' · ');

addText(
  '-# **Disponibilités en France :** ' +
  (providerNames || 'Non renseignées')
);


// BANDE-ANNONCE

const trailers = (movie.videos?.results || [])
  .filter(video =>
    video.site === 'YouTube' &&
    video.type === 'Trailer'
  );

const trailer =
  trailers.find(v => v.iso_639_1 === 'fr' && v.official) ||
  trailers.find(v => v.iso_639_1 === 'fr') ||
  trailers.find(v => v.official) ||
  trailers[0];

// BOUTONS

const buttons = [
  new ButtonBuilder()
    .setLabel('Letterboxd')
    .setStyle(ButtonStyle.Link)
    .setURL(film.url)
];

if (trailer) {
  buttons.push(
    new ButtonBuilder()
      .setLabel('Bande-annonce')
      .setStyle(ButtonStyle.Link)
      .setURL(
        `https://www.youtube.com/watch?v=${trailer.key}`
      )
  );
}

if (!selectedBy) {

  if (source !== 'Proposition manuelle') {
    buttons.push(
      new ButtonBuilder()
        .setCustomId('letterboxd_reroll')
        .setLabel('Relancer')
        .setStyle(ButtonStyle.Secondary)
    );
  }

  buttons.push(
    new ButtonBuilder()
      .setCustomId('letterboxd_select')
      .setLabel('Sélectionner ce film')
      .setStyle(ButtonStyle.Success)
  );

} else {

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `-# Film sélectionné par <@${selectedBy}>`
    )
  );

  buttons.push(
    new ButtonBuilder()
      .setCustomId(`letterboxd_voice_${movie.id}`)
      .setLabel('Watchparty')
      .setStyle(ButtonStyle.Secondary)
  );

  buttons.push(
    new ButtonBuilder()
      .setLabel('Streaming gratuit')
      .setStyle(ButtonStyle.Link)
      .setURL('https://recherche-stream.xyz')
  );
}

addText(
  '-# Informations fournies via l’API TMDB et JustWatch.'
);

container.addSeparatorComponents(separator());

container.addActionRowComponents(
  new ActionRowBuilder().addComponents(...buttons)
);

  return {
  container,
  files,
  filmDisplayName,
  tmdbId: movie.id
};
}

// ============================================================
// LETTERBOXD — SÉANCES OUVERTES
// ============================================================

async function cleanupLetterboxdVoice(guild, channelId) {
  const filter = {
    guildId: guild.id,
    $or: [
      { voiceChannelId: channelId },
      { voiceChannelIds: channelId }
    ]
  };

  const selection = await LetterboxdSelection.findOne(filter);

  if (!selection) return;

  const channel = await guild.channels.fetch(channelId)
    .catch(error => {
      if (error.code === 10003) return null;
      throw error;
    });

  if (channel) {
    if (channel.type !== ChannelType.GuildVoice) return;
    if (channel.members.size > 0) return;

    await channel.delete('Watchparty terminée');
  }

  await LetterboxdSelection.updateMany(
    { guildId: guild.id, voiceChannelIds: channelId },
    { $pull: { voiceChannelIds: channelId } }
  );

  await LetterboxdSelection.updateMany(
    { guildId: guild.id, voiceChannelId: channelId },
    { $unset: { voiceChannelId: 1 } }
  );

  console.log(
    `[LETTERBOXD] Watchparty terminée : ${channelId}`
  );
}

async function restoreLetterboxdVoices(guild) {
  const selections = await LetterboxdSelection.find({
    guildId: guild.id,
    $or: [
      { voiceChannelId: { $type: 'string' } },
      { 'voiceChannelIds.0': { $exists: true } }
    ]
  });

  for (const selection of selections) {
    const ids = [...new Set([
      ...(selection.voiceChannelIds || []),
      selection.voiceChannelId
    ].filter(Boolean))];

    for (const channelId of ids) {
      const channel = await guild.channels.fetch(channelId)
        .catch(error => {
          if (error.code === 10003) return null;
          throw error;
        });

      if (!channel) {
        await cleanupLetterboxdVoice(guild, channelId);
      }
    }
  }

  console.log('✅ Letterboxd — Watchparties synchronisées');
}

client.on('voiceStateUpdate', async (oldState, newState) => {
  if (oldState.channelId === newState.channelId) return;
  if (!oldState.channelId) return;
  if (oldState.channel?.members.size !== 0) return;

  try {
    await cleanupLetterboxdVoice(
      oldState.guild,
      oldState.channelId
    );
  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur suppression watchparty :',
      error
    );
  }
});

const {
  WATCH_CATEGORY_ID,
  WATCH_PANEL_CHANNEL_ID
} = SERVER;
const WATCH_PANEL_CONFIG_KEY = 'watchPublicPanel';

const WATCH_CONFIG = {
  maxSearchesPerMember: 3,
  checkIntervalMs: 60_000,
  initialResultsLimit: 10,
  defaultMentions: false,
  platforms: {
    vinted: { name: 'Vinted', emojiName: 'vinted' },
    leboncoin: { name: 'Leboncoin', emojiName: 'leboncoin' },
    ebay: { name: 'eBay', emojiName: 'ebay' }
  }
};

const watchSearchSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  channelId: { type: String, required: true, unique: true },
  platform: {
    type: String,
    enum: ['vinted', 'leboncoin', 'ebay'],
    required: true
  },
  keywords: { type: String, default: '' },
searchUrl: { type: String, default: '' },
customName: { type: String, default: '' },
  excludedKeywords: { type: String, default: '' },
  minPrice: { type: Number, default: null },
  maxPrice: { type: Number, default: null },
  brand: { type: String, default: '' },
  condition: { type: String, default: '' },
  category: { type: String, default: '' },
  size: { type: String, default: '' },
  shippingOnly: { type: Boolean, default: false },
  mentions: { type: Boolean, default: false },
  paused: { type: Boolean, default: false },
  seenListingIds: { type: [String], default: [] },
  managementMessageId: { type: String, default: null },
initialScanDone: { type: Boolean, default: false },
lastCheckedAt: { type: Date, default: null },
lastScanError: { type: String, default: '' },
scanFailureCount: { type: Number, default: 0 },
nextScanAt: { type: Date, default: null }
}, { timestamps: true });

watchSearchSchema.index({ guildId: 1, userId: 1 });

const WatchSearch = mongoose.models.WatchSearch ||
  mongoose.model('WatchSearch', watchSearchSchema);


const watchNotificationSchema = new mongoose.Schema({
  searchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WatchSearch',
    required: true
  },
  listingKey: { type: String, required: true },
  platform: { type: String, required: true },
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  userId: { type: String, required: true },

  listing: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },

  initial: { type: Boolean, default: false },

  status: {
    type: String,
    enum: ['pending', 'sending', 'sent', 'failed'],
    default: 'pending'
  },

  attempts: { type: Number, default: 0 },
  nextAttemptAt: { type: Date, default: Date.now },
  lockedUntil: { type: Date, default: null },
  messageId: { type: String, default: null },
  sentAt: { type: Date, default: null },
  lastError: { type: String, default: '' }
}, { timestamps: true });

watchNotificationSchema.index(
  { searchId: 1, listingKey: 1 },
  { unique: true }
);

watchNotificationSchema.index({
  status: 1,
  nextAttemptAt: 1
});

const WatchNotification =
  mongoose.models.WatchNotification ||
  mongoose.model('WatchNotification', watchNotificationSchema);



function validateWatchSearchUrl(platform, rawUrl) {
  let url;

  try {
    url = new URL(rawUrl.trim());
  } catch {
    throw new Error('Le lien de recherche est invalide.');
  }

  if (url.protocol !== 'https:') {
    throw new Error('Le lien doit commencer par https://');
  }

  if (url.username || url.password) {
    throw new Error('Ce type de lien n’est pas accepté.');
  }

  const hostname = url.hostname.toLowerCase();

  const allowedDomains = {
    vinted: ['vinted.fr', 'vinted.com'],
    leboncoin: ['leboncoin.fr'],
    ebay: ['ebay.fr', 'ebay.com']
  };

  const validDomain = allowedDomains[platform]?.some(
    domain =>
      hostname === domain ||
      hostname === `www.${domain}`
  );

  if (!validDomain) {
    throw new Error(
      'Ce lien ne correspond pas à la plateforme sélectionnée.'
    );
  }

  if (url.toString().length > 3000) {
    throw new Error('Le lien est trop long.');
  }

  // Retirer uniquement le fragment, inutile pour la recherche.
  url.hash = '';

  return url.toString();
}

function watchSafeChannelName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}
function getAvailableEmojis(guild) {
  return [
    ...(guild.client.application?.emojis?.cache?.values() || []),
    ...guild.emojis.cache.values()
  ];
}

function findAvailableEmoji(guild, predicate) {
  return getAvailableEmojis(guild).find(predicate);
}

function getWatchEmoji(guild, platform) {
  const config = WATCH_CONFIG.platforms[platform];
  if (!config) return '';

const emoji = findAvailableEmoji(
  guild,
  e => e.name?.toLowerCase() === config.emojiName
);

  return emoji?.toString() || '';
}

function getWatchTitle(guild, platform, title) {
  const emoji = getWatchEmoji(guild, platform);
  return `# ${emoji ? `${emoji} ` : ''}${title}`;
}




function buildWatchMainPanel(guild, count = 0) {
  const platforms = [
    {
      key: 'leboncoin',
      name: 'Leboncoin',
      url: 'https://www.leboncoin.fr',
      filters: 'mots-clés, prix, localisation, catégorie, etc.'
    },
    {
      key: 'vinted',
      name: 'Vinted',
      url: 'https://www.vinted.fr',
      filters: 'marque, taille, état, prix, etc.'
    },
    {
      key: 'ebay',
      name: 'eBay',
      url: 'https://www.ebay.fr',
      filters: 'mots-clés, catégorie, état, prix, etc.'
    }
  ];

  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `# <:surveillance:1579964817400397914> SURVEILLANCE DES ANNONCES\n` +
        '-# Crée et gère tes recherches sur Leboncoin, Vinted et eBay.'
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
        .setDivider(false)
        .setSpacing(SeparatorSpacingSize.Small)
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
        .setSpacing(SeparatorSpacingSize.Small)
    );

  for (const platform of platforms) {
    const emoji = getWatchEmoji(guild, platform.key);

    container
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `## ${emoji} ${platform.name}\n` +
`-# 1. Rends-toi sur [${platform.name}](${platform.url}).\n` +
'-# 2. Effectue ta recherche et applique tes filtres.\n' +
'-# 3. Trie les annonces par les plus récentes.\n' +
'-# 4. Copie le lien et colle-le via le bouton ci-dessous.'
        )
      )
      .addActionRowComponents(
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(`watch_platform_${platform.key}`)
            .setLabel(`Créer une recherche ${platform.name}`)
            .setStyle(ButtonStyle.Secondary)
        )
      )
      .addSeparatorComponents(
        new SeparatorBuilder()
          .setSpacing(SeparatorSpacingSize.Large)
      );
  }

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('watch_list')
        .setLabel('Gérer mes recherches et leurs notifications')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  return container;
}





async function publishWatchPublicPanel(guild) {
  const channel = await guild.channels
    .fetch(WATCH_PANEL_CHANNEL_ID)
    .catch(() => null);

  if (!channel || !channel.isTextBased()) {
    throw new Error('Salon du panneau de surveillance introuvable.');
  }

  const configKey = `${WATCH_PANEL_CONFIG_KEY}_${guild.id}`;
  const saved = await getConfigValue(configKey, null);

  const payload = {
    components: [buildWatchMainPanel(guild, 0)],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] }
  };

  // Actualiser le panneau existant, sans doublon.
  if (saved?.messageId) {
    const existing = await channel.messages
      .fetch(saved.messageId)
      .catch(() => null);

    if (existing && existing.author.id === client.user.id) {
      await existing.edit(payload);
      return existing;
    }
  }

  const message = await channel.send(payload);

  await setConfigValue(configKey, {
    channelId: channel.id,
    messageId: message.id
  });

  return message;
}

const watchDeleteConfirmations = new Map();

async function buildWatchPersonalPanel(guild, userId) {
  const member =
    guild.members.cache.get(userId) ||
    await guild.members.fetch(userId).catch(() => null);

  const displayName = member?.displayName || 'Utilisateur';
  const searches = await WatchSearch.find({
    guildId: guild.id,
    userId
  }).sort({ createdAt: -1 }).lean();

  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
      `# <a:status_active:1577264308415504465> Recherche${searches.length > 1 ? 's' : ''} de ${displayName} (${searches.length}/${userId === BOT_OWNER_ID ? '∞' : WATCH_CONFIG.maxSearchesPerMember})\n` +
      '-# Gère tes recherches et tes notifications en un clic.'
)
    );

  if (!searches.length) {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        'Tu ne possèdes aucune recherche.'
      )
    );

    return container;
  }

  for (const search of searches) {
    const emoji = getWatchEmoji(guild, search.platform);
    const platform = WATCH_CONFIG.platforms[search.platform].name;

    const statusEmoji = search.paused
  ? EMOJIS.STATUS_PAUSE
  : EMOJIS.STATUS_ACTIVE;

const mentionEmoji = search.mentions
  ? EMOJIS.NOTIF_ACTIVE
  : EMOJIS.NOTIF_DISABLED;

    const searchLink = search.searchUrl
      ? `[Ouvrir la recherche](${search.searchUrl})`
      : 'Ancienne recherche';

    container
      .addSeparatorComponents(
        new SeparatorBuilder()
          .setSpacing(SeparatorSpacingSize.Small)
      )
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `-# ${statusEmoji} ${mentionEmoji} ${emoji} ${platform} · <#${search.channelId}> · ${searchLink}`
        )
      )
      const confirmationKey = `${guild.id}:${userId}:${search._id}`;

const isConfirming =
  (watchDeleteConfirmations.get(confirmationKey) || 0) > Date.now();

container.addActionRowComponents(
  new ActionRowBuilder().addComponents(

          new ButtonBuilder()
  .setCustomId(`watch_personal_pause_${search._id}`)
  .setLabel(search.paused ? 'Réactiver' : 'Mettre en pause')
  .setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
  .setCustomId(`watch_personal_mentions_${search._id}`)
  .setLabel(
    search.mentions
      ? 'Désactiver les mentions'
      : 'Activer les mentions'
  )
  .setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
  .setCustomId(
    `watch_personal_${isConfirming ? 'confirm' : 'delete'}_${search._id}`
  )
  .setLabel(isConfirming ? 'Confirmer' : 'Supprimer la recherche')
  .setStyle(
    isConfirming ? ButtonStyle.Danger : ButtonStyle.Secondary
  ))
      );
  }

  return container;
}

function buildWatchManagementPanel(guild, search) {
  const platformName =
    WATCH_CONFIG.platforms[search.platform].name;

  const legacy = !search.searchUrl;

  const details = legacy
    ? `**Ancienne recherche :** ${search.keywords || 'Sans nom'}\n` +
      '-# Cette recherche utilise encore les anciens filtres.'
    : `**Nom :** ${search.customName || 'Recherche sans nom'}\n` +
      `**Recherche :** [Ouvrir sur ${platformName}](${search.searchUrl})\n` +
      '**Tri demandé :** Du plus récent au plus ancien';


 

const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)
    .addTextDisplayComponents(
      
new TextDisplayBuilder().setContent(
  getWatchTitle(
    guild,
    search.platform,
    `SURVEILLANCE — ${platformName.toUpperCase()}`
  ) +
  '\n' +
  `-# Recherche de <@${search.userId}>\n\n` +
  `${details}\n` +
  `**Statut :** ${search.paused ? 'Suspendue' : 'Active'}\n\n` +
  '-# Les annonces sont publiées automatiquement dans ce salon.\n' +
  '-# Pour recevoir les alertes sur ton téléphone, active les notifications de ce salon dans Discord.'
)

    )
    .addSeparatorComponents(
      new SeparatorBuilder()
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
  .setCustomId(`watch_suspend_${search._id}`)
  .setLabel('Mettre en pause')
  .setStyle(ButtonStyle.Secondary)
  .setDisabled(Boolean(search.paused)),

new ButtonBuilder()
  .setCustomId(`watch_resume_${search._id}`)
  .setLabel('Reprendre')
  .setStyle(ButtonStyle.Secondary)
  .setDisabled(!search.paused),

new ButtonBuilder()
  .setCustomId(`watch_delete_${search._id}`)
  .setLabel('Arrêter')
  .setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
  .setCustomId(`watch_test_${search._id}`)
  .setLabel('Tester une annonce')
  .setStyle(ButtonStyle.Secondary)

  
      )
      
    );


if (search.platform === 'vinted') {
  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`watch_vinted_url_${search._id}`)
        .setLabel('Diagnostic URL Vinted')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('🔍')
    )
  );
}

if (search.platform === 'leboncoin') {
  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`watch_leboncoin_url_${search._id}`)
        .setLabel('Diagnostic URL Leboncoin')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('🔍')
    )
  );
}


if (search.platform === 'ebay') {
  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`watch_ebay_api_${search._id}`)
        .setLabel('Diagnostic API eBay')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('🔍')
    )
  );
}

return container;

}


async function updateWatchManagementPanel(guild, search) {
  const channel = await guild.channels
    .fetch(search.channelId)
    .catch(() => null);

  if (!channel?.isTextBased() || !search.managementMessageId) {
    return;
  }

  const message = await channel.messages
    .fetch(search.managementMessageId)
    .catch(() => null);

  if (!message) return;

  await message.edit({
    components: [buildWatchManagementPanel(guild, search)],
    flags: MessageFlags.IsComponentsV2
  });
}


async function cleanupOldWatchManagementPanels() {
  const searches = await WatchSearch.find({
    managementMessageId: {
      $exists: true,
      $nin: [null, '']
    }
  });

  let removed = 0;
  let failed = 0;

  for (const search of searches) {
    try {
      const guild = await client.guilds.fetch(
        search.guildId
      );

      const channel = await guild.channels.fetch(
        search.channelId
      );

      if (!channel?.isTextBased()) {
        throw new Error('Salon indisponible');
      }

      const message = await channel.messages
        .fetch(search.managementMessageId)
        .catch(error => {
          if (error.code === 10008) return null;
          throw error;
        });

      if (message) {
        if (message.author.id !== client.user.id) {
          throw new Error('Message non créé par le bot');
        }

        await message.delete();
      }

      await WatchSearch.updateOne(
        { _id: search._id },
        { $set: { managementMessageId: null } }
      );

      removed++;

    } catch (error) {
      failed++;

      console.error(
        `❌ Nettoyage panneau ${search._id} :`,
        error.message
      );
    }
  }

  console.log(
    `🧹 Surveillance : ${removed} anciens panneaux retirés, ${failed} échecs.`
  );
}


 // ============================================================
 // SURVEILLANCE — MOTEUR AUTOMATIQUE
 // ============================================================



let ebayAccessToken = null;
let ebayTokenExpiresAt = 0;

async function getEbayAccessToken() {
  if (
    ebayAccessToken &&
    Date.now() < ebayTokenExpiresAt
  ) {
    return ebayAccessToken;
  }

  const clientId = process.env.EBAY_CLIENT_ID;
  const clientSecret = process.env.EBAY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      'Identifiants API eBay manquants dans .env.'
    );
  }

  const credentials = Buffer.from(
    `${clientId}:${clientSecret}`
  ).toString('base64');

  const response = await fetch(
    'https://api.ebay.com/identity/v1/oauth2/token',
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        scope:
          'https://api.ebay.com/oauth/api_scope'
      }),
      signal: AbortSignal.timeout(15000)
    }
  ); 

if (!response.ok) {
  const errorData = await response.json().catch(() => ({}));

  const errorCode = String(errorData.error || 'unknown');
  const errorDescription = String(
    errorData.error_description || 'Aucune précision'
  );

  throw new Error(
    `Authentification eBay : HTTP ${response.status} — ` +
    `${errorCode} — ${errorDescription}`
  );
}

  const data = await response.json();

  if (!data.access_token) {
    throw new Error('Jeton eBay absent.');
  }

  ebayAccessToken = data.access_token;
  ebayTokenExpiresAt =
    Date.now() +
    Math.max(0, data.expires_in - 60) * 1000;

  return ebayAccessToken;
}



function parseEbaySearchFilters(searchUrl) {
  const url = new URL(
    validateWatchSearchUrl('ebay', searchUrl)
  );

  const params = url.searchParams;

  const supported = new Set([
    '_nkw', '_udlo', '_udhi', '_sop',
    '_ipg', '_pgn', 'rt', 'mkcid',
    'mkrid', 'siteid', 'campid',
    'customid', 'toolid',
    '_sacat', '_from', '_dcat',
    'LH_ItemCondition', 'LH_BIN',
    'Personnage'
  ]);

  const unsupported = [...new Set(
    [...params.keys()].filter(key => !supported.has(key))
  )];

  if (unsupported.length) {
    throw new Error(
      'Filtres eBay non pris en charge : ' +
      unsupported.join(', ')
    );
  }

  const keywords = (params.get('_nkw') || '').trim();

  if (!keywords) {
    throw new Error('Mots-clés eBay introuvables.');
  }

  const readPrice = key => {
    const raw = params.get(key);

    if (raw == null || raw === '') return null;

    const value = Number(raw.replace(',', '.'));

    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`Prix eBay invalide : ${key}`);
    }

    return value;
  };

  const minPrice = readPrice('_udlo');
  const maxPrice = readPrice('_udhi');

  if (
    minPrice !== null &&
    maxPrice !== null &&
    minPrice > maxPrice
  ) {
    throw new Error(
      'Le prix minimum dépasse le prix maximum.'
    );
  }

  const sort = params.get('_sop');

  if (sort && sort !== '10') {
    throw new Error(
      'Trie la recherche par annonces récentes.'
    );
  }

  const category =
    params.get('_dcat') ||
    params.get('_sacat');

  if (
    category &&
    category !== '0' &&
    !/^\d+$/.test(category)
  ) {
    throw new Error('Catégorie eBay invalide.');
  }

  const condition = params.get('LH_ItemCondition');

  if (condition && condition !== '3') {
    throw new Error(
      'Cet état eBay n’est pas encore pris en charge.'
    );
  }

  const buyNow = params.get('LH_BIN');

  if (buyNow && buyNow !== '1') {
    throw new Error(
      'Filtre achat immédiat invalide.'
    );
  }

  const personnage = params.get('Personnage');

  if (personnage && !category) {
    throw new Error(
      'Le filtre Personnage nécessite une catégorie.'
    );
  }

  return {
    keywords,
    minPrice,
    maxPrice,
    category: category === '0' ? null : category,
    condition,
    buyNow: buyNow === '1',
    personnage
  };
}





async function fetchEbayListings(searchUrl) {
  const filters = parseEbaySearchFilters(searchUrl);
  const token = await getEbayAccessToken();

  const apiUrl = new URL(
    'https://api.ebay.com/buy/browse/v1/item_summary/search'
  );

  apiUrl.searchParams.set('q', filters.keywords);
  apiUrl.searchParams.set('limit', '50');
  apiUrl.searchParams.set('sort', 'newlyListed');

  
const apiFilters = [];

if (filters.category) {
  apiUrl.searchParams.set(
    'category_ids',
    filters.category
  );
}

if (filters.condition === '3') {
  apiFilters.push('conditions:{USED}');
}

if (filters.buyNow) {
  apiFilters.push('buyingOptions:{FIXED_PRICE}');
}

if (filters.personnage) {
  if (!filters.category) {
    throw new Error(
      'Catégorie obligatoire pour le filtre Personnage.'
    );
  }

  const safeValue = filters.personnage
    .replace(/[{}|\\]/g, '\\$&');

  apiUrl.searchParams.set(
    'aspect_filter',
    `categoryId:${filters.category},Personnage:{${safeValue}}`
  );
}


  if (
    filters.minPrice !== null ||
    filters.maxPrice !== null
  ) {
    const min = filters.minPrice ?? 0;
    const max = filters.maxPrice ?? '';

    apiFilters.push(`price:[${min}..${max}]`);
    apiFilters.push('priceCurrency:EUR');
  }

  if (apiFilters.length) {
    apiUrl.searchParams.set(
      'filter',
      apiFilters.join(',')
    );
  }

  const response = await fetch(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      'X-EBAY-C-MARKETPLACE-ID': 'EBAY_FR',
      'Accept-Language': 'fr-FR',
      Accept: 'application/json'
    },
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    const details = await response.text();

    throw new Error(
      `API eBay HTTP ${response.status} : ` +
      details.slice(0, 300)
    );
  }

  const data = await response.json();

  if (!Array.isArray(data.itemSummaries)) {
    return [];
  }

  return data.itemSummaries
    .filter(item =>
      item.itemId &&
      item.title &&
      item.itemWebUrl
    )
    .map(item => ({
      id: String(item.itemId),
      title: item.title,
      url: item.itemWebUrl,
      price:
        item.price?.currency === 'EUR'
          ? Number(item.price.value)
          : null,
      imageUrl: item.image?.imageUrl || null,
location: [
  item.itemLocation?.city,
  item.itemLocation?.postalCode
].filter(Boolean).join(' '),
      publishedAt: item.itemCreationDate || null
    }));
}


function parseVintedSearchFilters(searchUrl) {
  const url = new URL(
    validateWatchSearchUrl('vinted', searchUrl)
  );

  const params = url.searchParams;

  const allowed = new Set([
    'search_text',
    'order',
    'price_from',
    'price_to',
    'catalog[]',
    'brand_ids[]',
    'size_ids[]',
    'status_ids[]',
    'color_ids[]',
    'material_ids[]',
    'page',
    'per_page',
    'currency',
    'time'
  ]);

  const ignored = new Set([
    'referrer',
    'search_id',
    'search_by_image_uuid',
    'search_by_image_id'
  ]);


  const unsupported = [...new Set(
    [...params.keys()].filter(
      key => !allowed.has(key) && !ignored.has(key)
    )
  )];

  if (unsupported.length) {
    throw new Error(
      'Paramètres Vinted à vérifier : ' +
      unsupported.join(', ')
    );
  }

  const order = params.get('order');

  if (order && order !== 'newest_first') {
    throw new Error(
      'Trie ta recherche Vinted par annonces récentes.'
    );
  }

  const readPrice = key => {
    const raw = params.get(key);
    if (raw == null || raw === '') return null;

    const value = Number(raw.replace(',', '.'));

    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`Prix Vinted invalide : ${key}`);
    }

    return value;
  };

  const minPrice = readPrice('price_from');
  const maxPrice = readPrice('price_to');

  if (
    minPrice !== null &&
    maxPrice !== null &&
    minPrice > maxPrice
  ) {
    throw new Error(
      'Le prix minimum dépasse le prix maximum.'
    );
  }

  return {
    keywords: params.get('search_text') || '',
    order: order || 'non précisé',
    minPrice,
    maxPrice,
    catalogs: params.getAll('catalog[]'),
    brands: params.getAll('brand_ids[]'),
    sizes: params.getAll('size_ids[]'),
    conditions: params.getAll('status_ids[]'),
    colors: params.getAll('color_ids[]'),
    materials: params.getAll('material_ids[]')
  };
}



function extractVintedHtmlSamples(html, baseUrl) {
  const $ = cheerio.load(html);
  const samples = [];
  const seen = new Set();

  $('a[href*="/items/"]').each((_, element) => {
    if (samples.length >= 5) return false;

    const card = $(element);
    const href = card.attr('href');
    if (!href) return;

    let url;
    let id;

    try {
      const parsed = new URL(href, baseUrl);

      if (!['vinted.fr', 'www.vinted.fr',
             'vinted.com', 'www.vinted.com']
          .includes(parsed.hostname)) return;

      const match = parsed.pathname.match(/^\/items\/(\d+)/);
      if (!match) return;

      id = match[1];
      url = parsed.origin + parsed.pathname;
    } catch {
      return;
    }

    if (seen.has(id)) return;
    seen.add(id);

    const parent = card.parent();

    const imageElement = card.find('img').first().length
      ? card.find('img').first()
      : parent.find('img').first();

    const image =
      imageElement.attr('src') ||
      imageElement.attr('data-src') ||
      imageElement.attr('srcset')
        ?.split(',')[0]?.trim().split(/\s+/)[0] ||
      null;

    const title =
      card.attr('title') ||
      card.attr('aria-label') ||
      imageElement.attr('alt') ||
      card.text().trim() ||
      null;

    const text = parent.text().replace(/\s+/g, ' ').trim();

    const priceMatch = (title || text).match(
      /(\d+(?:[.,]\d{1,2})?)\s*€/
    );

    const price = priceMatch
      ? Number(priceMatch[1].replace(',', '.'))
      : null;

    samples.push({
      id,
      url,
      title: title?.slice(0, 200) || null,
      price,
      image: image?.slice(0, 500) || null,
      text: text.slice(0, 200)
    });
  });

  return samples;
}




async function diagnoseVintedAccess(searchUrl) {
  const url = new URL(
    validateWatchSearchUrl('vinted', searchUrl)
  );

  const startedAt = Date.now();

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Accept: 'text/html'
      },
      signal: AbortSignal.timeout(12000),
      redirect: 'follow'
    });

    const contentType =
      response.headers.get('content-type') || '';

    const html = await response.text();
    const htmlSamples = response.ok
  ? extractVintedHtmlSamples(html, response.url)
  : [];


const indicators = {
  itemLinks: (
    html.match(/href=["'][^"']*\/items\/\d+/gi) || []
  ).length,

  itemIds: (
    html.match(/"item_id"\s*:\s*\d+/gi) || []
  ).length,

  itemObjects: (
    html.match(/"items"\s*:\s*\[/gi) || []
  ).length
};


const sampleLinks = [
  ...new Set(
    [...html.matchAll(
      /href=["']([^"']*\/items\/\d+[^"']*)["']/gi
    )]
      .map(match => match[1].replace(/&amp;/g, '&'))
      .map(link => {
        try {
          const itemUrl = new URL(link, response.url);
          if (!['vinted.fr', 'www.vinted.fr',
                 'vinted.com', 'www.vinted.com']
                .includes(itemUrl.hostname)) {
            return null;
          }
          return itemUrl.origin + itemUrl.pathname;
        } catch {
          return null;
        }
      })
      .filter(Boolean)
  )
].slice(0, 3);



    const title =
      html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
      ?.replace(/\s+/g, ' ')
      ?.trim() || 'Non trouvé';

    return {
      indicators,
      sampleLinks,
      htmlSamples,
      success: response.ok,
      status: response.status,
      durationMs: Date.now() - startedAt,
      contentType,
      title: title.slice(0, 150),
      htmlLength: html.length,
      finalUrl: response.url
    };

  } catch (error) {
    return {
      success: false,
      durationMs: Date.now() - startedAt,
      error: error.message
    };
  }
}




async function fetchVintedListings(searchUrl) {
  const url = validateWatchSearchUrl('vinted', searchUrl);
  parseVintedSearchFilters(url);

  const response = await fetch(url, {
    headers: { Accept: 'text/html' },
    signal: AbortSignal.timeout(12000)
  });

  if (!response.ok) {
    throw new Error(`Vinted HTTP ${response.status}`);
  }

  const html = await response.text();
const $ = cheerio.load(html);
const listings = new Map();



  $('a[href*="/items/"]').each((_, element) => {
    const link = $(element);
    const href = link.attr('href');
    if (!href) return;

    let parsed;
    try {
      parsed = new URL(href, response.url);
      if (!['vinted.fr', 'www.vinted.fr'].includes(parsed.hostname)) return;
    } catch {
      return;
    }

    const match = parsed.pathname.match(/^\/items\/(\d+)/);
    if (!match) return;

    const id = match[1];
    if (listings.has(id)) return;

    const card = link.closest('[data-testid*="item"]');
    const context = card.length ? card : link.parent();

const imageElement = link.parent().find('img').first().length
  ? link.parent().find('img').first()
  : context.find('img').first();


const imageCandidates = [
  imageElement.attr('data-src'),
  imageElement.attr('data-original'),
  imageElement.attr('srcset')?.split(',')[0]?.trim().split(/\s+/)[0],
  imageElement.attr('src'),
  context.find('img[data-src]').first().attr('data-src'),
  context.find('img[srcset]').first()
    .attr('srcset')?.split(',')[0]?.trim().split(/\s+/)[0],
  context.find('img[src]').first().attr('src')
];


const imageUrl = imageCandidates
  .filter(value => typeof value === 'string' && value.trim())
  .map(value => {
    try {
      return new URL(value.trim(), response.url).toString();
    } catch {
      return null;
    }
  })
  .find(value =>
    value &&
    value.startsWith('https://') &&
    !value.includes('placeholder')
  ) || null;

const rawTitle =
      link.attr('title') ||
      link.attr('aria-label') ||
      imageElement.attr('alt') ||
      link.text().trim();

    if (!rawTitle) return;

    const title = rawTitle
      .split(/,\s*(?:Marque|État|Taille)\s*:/i)[0]
      .trim();

    const brand = rawTitle.match(
      /(?:^|,)\s*Marque\s*:\s*([^,]+)/i
    )?.[1]?.trim() || '';

    const condition = rawTitle.match(
      /(?:^|,)\s*État\s*:\s*([^,]+)/i
    )?.[1]?.trim() || '';

    const size = rawTitle.match(
  /(?:^|,)\s*Taille\s*:\s*(.+?)(?=,\s*(?:\d+(?:[.,]\d{1,2})?\s*€|(?:Marque|État|Modèle)\s*:)|$)/i
)?.[1]?.trim() || '';

    const text = context.text()
      .replace(/\s+/g, ' ')
      .trim();


const priceText = `${rawTitle} ${text}`;

const prices = [
  ...priceText.matchAll(/(\d+(?:[.,]\d{1,2})?)\s*€/g)
].map(match => Number(match[1].replace(',', '.')));

const price = prices.length >= 2
  ? prices[1]
  : prices[0] ?? null;

  const contextPrices = [
  ...text.matchAll(/(\d+(?:[.,]\d{1,2})?)\s*€/g)
].map(match => Number(match[1].replace(',', '.')));

const priceComparable =
  !title.includes('€') &&
  contextPrices.length === 2 &&
  contextPrices[0] > 0 &&
  contextPrices[1] > contextPrices[0] &&
  contextPrices[1] / contextPrices[0] <= 1.35 &&
  contextPrices[1] === price &&
  !/\d[\s\u00a0\u202f]\d{3}(?:[.,]\d+)?\s*€/.test(text);

listings.set(id, {
      id,
      title: title.slice(0, 300),
      url: parsed.origin + parsed.pathname,
      price,
      priceComparable,
      imageUrl,
      brand,
      size,
      condition,
      location: '',
      publishedAt: null
    });
  });

  return [...listings.values()];
}



function parseLeboncoinSearchFilters(searchUrl) {
  const url = new URL(
    validateWatchSearchUrl('leboncoin', searchUrl)
  );

  if (url.pathname !== '/recherche') {
    throw new Error(
      'Le lien doit être une recherche Leboncoin.'
    );
  }

  const params = url.searchParams;

  const allowed = new Set([
  'text',
  'keywords',
  'category',
    'price',
    'mileage',
    'regdate',
    'u_car_brand',
    'u_car_model',
'phone_brand',
'phone_memory',
'item_condition',
'owner_type',
'transaction_status',
'sort',
'order'
  ]);

  const unsupported = [...new Set(
    [...params.keys()].filter(key => !allowed.has(key))
  )];

  if (unsupported.length) {
    throw new Error(
      'Filtres Leboncoin non encore pris en charge : ' +
      unsupported.join(', ')
    );
  }

  const parseRange = (key) => {
    const raw = params.get(key);
    if (!raw) return null;

    const match = raw.match(
      /^(?:(min|max)-)?(\d+)(?:-(\d+))?$/
    );

    if (!match) {
      throw new Error(
        `Format de filtre Leboncoin invalide : ${key}`
      );
    }

    return {
      raw,
      prefix: match[1] || null,
      first: Number(match[2]),
      second: match[3] == null
        ? null
        : Number(match[3])
    };
  };

  const price = parseRange('price');
  const mileage = parseRange('mileage');
  const regdate = parseRange('regdate');

  if (
    price?.second !== null &&
    price?.second !== undefined &&
    price.first > price.second
  ) {
    throw new Error('Plage de prix invalide.');
  }

  return {
    url: url.toString(),
    category: params.get('category'),
    price,
    mileage,
    regdate,
    brand: params.get('u_car_brand'),
    model: params.get('u_car_model'),
    phoneBrand: params.get('phone_brand'),
phoneMemory: params.get('phone_memory'),
itemCondition: params.get('item_condition'),
ownerType: params.get('owner_type'),
transactionStatus: params.get('transaction_status'),
    sort: params.get('sort'),
    order: params.get('order')
  };
}


async function diagnoseLeboncoinAccess(searchUrl) {
  const url = validateWatchSearchUrl(
    'leboncoin',
    searchUrl
  );

  const startedAt = Date.now();

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'text/html'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(15000)
    });

    const html = await response.text();

    const $ = cheerio.load(html);

    const title = $('title').first().text().trim();

    const listingLinks = new Set();

    $('a[href]').each((_, element) => {
      const href = $(element).attr('href');

      try {
        const parsed = new URL(href, response.url);

        if (
          ['leboncoin.fr', 'www.leboncoin.fr']
            .includes(parsed.hostname) &&
          /^\/ad\/[^/]+\/\d+/.test(parsed.pathname)
        ) {
          listingLinks.add(
            parsed.origin + parsed.pathname
          );
        }
      } catch {}
    });

    const indicators = {
      listingLinks: listingLinks.size,
      jsonLdScripts:
        $('script[type="application/ld+json"]').length,
      nextData: html.includes('__NEXT_DATA__'),
      blocked:
        /captcha|access denied|robot check/i.test(title)
    };

    return {
      success: response.ok,
      status: response.status,
      durationMs: Date.now() - startedAt,
      contentType:
        response.headers.get('content-type') || '',
      title: title.slice(0, 150),
            htmlLength: html.length,
      finalUrl: response.url,
      server: response.headers.get('server') || '',
      requestId: response.headers.get('x-request-id') || '',
      bodyPreview: $('body')
        .text()
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 350),
      indicators,
      sampleLinks: [...listingLinks].slice(0, 3)
    };

  } catch (error) {
    return {
      success: false,
      durationMs: Date.now() - startedAt,
      error: error.message
    };
  }
}


async function testLeboncoinApiSearch(searchUrl) {
  const startedAt = Date.now();

  try {
    if (!searchUrl) {
      throw new Error('Aucune URL de recherche fournie.');
    }

    const filters = parseLeboncoinSearchFilters(searchUrl);
    const items = await fetchLeboncoinListings(searchUrl);

    return {
      success: true,
      durationMs: Date.now() - startedAt,
      count: items.length,
      responseType: 'tableau',
      keys: items.length ? Object.keys(items[0]) : [],
      responsePreview: JSON.stringify(items.slice(0, 2)).slice(0, 500),

      filters: {
        category: filters.category,
        price: filters.price,
        sort: filters.sort,
        order: filters.order
      },

      examples: items.slice(0, 3).map(item => ({
        title: item.title,
        price: item.price,
        attributes: item.attributes || []
      }))
    };

  } catch (error) {
    return {
      success: false,
      durationMs: Date.now() - startedAt,
      error: error.message
    };
  }
}

async function fetchLeboncoinListings(searchUrl) {
  const filters = parseLeboncoinSearchFilters(searchUrl);
  const { search } = require('./leboncoin-api-search.cjs');

  const rangeBounds = (range) => {
    if (!range) return null;

    if (range.second !== null) {
      return { min: range.first, max: range.second };
    }

    if (range.prefix === 'min') {
      return { max: range.first };
    }

    if (range.prefix === 'max') {
      return { min: range.first };
    }

    return { min: range.first, max: range.first };
  };

  const price = rangeBounds(filters.price);
  const mileage = rangeBounds(filters.mileage);
  const regdate = rangeBounds(filters.regdate);

  const options = {
    category: filters.category || '0',
    limit: 30,
    sort_by: filters.sort === 'price' ? 'price'
      : filters.sort === 'relevance' ? 'relevance'
      : 'date',
    sort_order: filters.order === 'asc' ? 'asc' : 'desc'
  };

  if (price) {
    if (price.min != null) options.price_min = price.min;
    if (price.max != null) options.price_max = price.max;
  }

  const ranges = {};

  if (mileage) ranges.mileage = mileage;
  if (regdate) ranges.regdate = regdate;

  if (Object.keys(ranges).length) {
    options.ranges = ranges;
  }

  const enums = {};

  if (filters.brand) {
    enums.u_car_brand = [filters.brand];
  }

  if (filters.model) {
    enums.u_car_model = [filters.model];
  }

  // Filtres spécifiques aux téléphones et autres produits.
  const addEnum = (key, value) => {
    if (!value) return;

    const values = String(value)
      .split(',')
      .map(item => item.trim())
      .filter(Boolean);

    if (values.length) {
      enums[key] = values;
    }
  };

  addEnum('phone_brand', filters.phoneBrand);
  addEnum('phone_memory', filters.phoneMemory);
  addEnum('item_condition', filters.itemCondition);

  if (Object.keys(enums).length) {
    options.enums = enums;
  }

  if (filters.ownerType) {
  options.owner_type = filters.ownerType;
}

  const params = new URL(filters.url).searchParams;
  const keywords = params.get('text') || params.get('keywords');

  if (keywords) {
    options.keywords = keywords;
  }

let response;

try {
  response = await search(options);
} catch (error) {
  console.error('[LEBONCOIN] Échec de la requête API :', error.message);
  throw error;
}

if (!Array.isArray(response?.ads)) {
  console.error('[LEBONCOIN] Réponse API inattendue :', {
    type: typeof response,
    cles: response && typeof response === 'object'
      ? Object.keys(response).slice(0, 15)
      : [],
    message: response?.message || response?.error || null,
urlInfo: typeof response?.url === 'string'
  ? {
      domaine: (() => {
        try {
          return new URL(response.url).hostname;
        } catch {
          return 'URL invalide';
        }
      })(),
      chemin: (() => {
        try {
          return new URL(response.url).pathname;
        } catch {
          return null;
        }
      })()
    }
  : null
  });

  throw new Error('Réponse Leboncoin invalide : annonces absentes.');
}

  return response.ads.map(ad => ({

attributes: (Array.isArray(ad.attributes) ? ad.attributes : [])
  .filter(attr => attr && attr.key)
  .map(attr => ({
    key: String(attr.key).slice(0, 80),
    label: String(attr.label || attr.key).slice(0, 80),
    value: String(
      attr.value_label ??
      attr.value ??
      ''
    ).trim().slice(0, 120)
  }))
  .filter(attr => attr.value)
  .slice(0, 40),

    id: String(ad.list_id || ''),
    title: ad.subject || '',
    url: ad.url || '',
    price: Array.isArray(ad.price) ? ad.price[0] : ad.price,
    imageUrl: ad.images?.urls?.[0]
      || ad.images?.thumb_url
      || null,
    brand: ad.brand || '',
    size: '',
    condition: '',
    location: [
      ad.location?.city_label,
      ad.location?.zipcode
    ].filter(Boolean).join(' '),
    publishedAt: ad.first_publication_date || null
  }));
}

const WATCH_CONNECTORS = {
  leboncoin: fetchLeboncoinListings,
  vinted: fetchVintedListings,
  ebay: fetchEbayListings
};

const WATCH_ACTIVE_SCANS = new Set();

let watchSchedulerStarted = false;
let watchGlobalScanRunning = false;
let watchSearchRotation = 0;

const WATCH_PRICE_QUALITY = {
  minComparables: 5,
  excellentThreshold: -30,
  goodThreshold: -15,
  expensiveThreshold: 15,

  emojis: {
    excellent: '<a:status_active:1577264308415504465>',
    good: '<a:status_blue:1579535972117520494>',
    fair: '<a:status_pause:1577264319924801617>',
    expensive: '<a:status_red:1579535958875836496>'
  }
};

// ============================================================
// SURVEILLANCE — PERTINENCE DES ANNONCES
// ============================================================

const WATCH_RELEVANCE_ALIASES = {
  shorts: 'short',
  bermuda: 'short',
  bermudas: 'short',
  sweats: 'sweat',
  sweatshirt: 'sweat',
  sweatshirts: 'sweat',
  hoodies: 'hoodie',
  sneakers: 'basket',
  baskets: 'basket',
  trainers: 'basket',
  trousers: 'pantalon',
  pantalons: 'pantalon',
  shirts: 'chemise',
  chemises: 'chemise',
  linen: 'lin',
  men: 'homme',
  mens: 'homme',
  women: 'femme',
  womens: 'femme'
};

const WATCH_RELEVANCE_STOP_WORDS = new Set([
  'de', 'du', 'des', 'le', 'la', 'les',
  'un', 'une', 'en', 'a', 'au', 'aux',
  'pour', 'avec', 'et', 'the', 'of', 'for'
]);

const WATCH_RELEVANCE_OPTIONAL_WORDS = new Set([
  'homme', 'femme', 'adulte', 'mixte', 'unisexe'
]);

function normalizeWatchRelevanceText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

    // Normalisation des unités de stockage
    .replace(/(\d+)\s*(?:gb|go)\b/g, '$1go')
    .replace(/(\d+)\s*(?:tb|to)\b/g, '$1to')

    // Normalisation des caractères
    .replace(/[^a-z0-9]+/g, ' ')

    // Normalisation des appellations commerciales
    .replace(/\bi\s+phone\b/g, 'iphone')
    .replace(/\baf\s*1\b/g, 'air force 1')
    .replace(/\bair\s+force\s+one\b/g, 'air force 1')
    .replace(/\bnike\s+air\s+force\b(?!\s+\d)/g, 'nike air force 1')

    .replace(/\s+/g, ' ')
    .trim();
}

function getWatchRelevanceTokens(value) {
  return [...new Set(
    normalizeWatchRelevanceText(value)
      .split(/\s+/)
      .filter(Boolean)
      .map(word => WATCH_RELEVANCE_ALIASES[word] || word)
      .filter(word => !WATCH_RELEVANCE_STOP_WORDS.has(word))
  )];
}

function getWatchListingRelevance(listing, search) {
  if (search.platform !== 'vinted') {
    return { relevant: true, reason: 'other_platform' };
  }

  const params = new URL(search.searchUrl).searchParams;
  const keywords = params.get('search_text') || '';

  const queryTokens = getWatchRelevanceTokens(keywords);

  if (!queryTokens.length) {
    return { relevant: true, reason: 'no_keywords' };
  }

  const listingTokens = new Set(
    getWatchRelevanceTokens(
      `${listing.title} ${listing.brand} ${listing.size}`
    )
  );

  const requiredTokens = queryTokens.filter(
    token => !WATCH_RELEVANCE_OPTIONAL_WORDS.has(token)
  );

  // Éliminer les contradictions explicites de genre.
  if (
    queryTokens.includes('homme') &&
    listingTokens.has('femme') &&
    !listingTokens.has('homme') &&
    !listingTokens.has('mixte') &&
    !listingTokens.has('unisexe')
  ) {
    return { relevant: false, reason: 'gender_mismatch' };
  }

  if (
    queryTokens.includes('femme') &&
    listingTokens.has('homme') &&
    !listingTokens.has('femme') &&
    !listingTokens.has('mixte') &&
    !listingTokens.has('unisexe')
  ) {
    return { relevant: false, reason: 'gender_mismatch' };
  }

  // Vérifier les caractéristiques recherchées.
  const missing = requiredTokens.filter(
    token => !listingTokens.has(token)
  );

  if (missing.length) {
    return {
      relevant: false,
      reason: `missing:${missing.join(',')}`
    };
  }

  // Distinguer les variantes explicites d'iPhone.
  const query = normalizeWatchRelevanceText(keywords);
  const title = normalizeWatchRelevanceText(listing.title);

  const iphonePattern =
    /\biphone\s+(\d+)\s*(pro max|pro|mini|plus)?\b/;

  const requestedIphone = query.match(iphonePattern);
  const listedIphone = title.match(iphonePattern);

  if (requestedIphone && listedIphone) {
    const requestedVariant = requestedIphone[2] || 'standard';
    const listedVariant = listedIphone[2] || 'standard';

    if (
      requestedIphone[1] !== listedIphone[1] ||
      requestedVariant !== listedVariant
    ) {
      return {
        relevant: false,
        reason: 'model_variant_mismatch'
      };
    }
  }

  return {
    relevant: true,
    reason: 'matched'
  };
}

function normalizeWatchPriceText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getWatchPriceMedian(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

const WATCH_CLOTHING_CATEGORIES = {
  short: /\b(shorts?|bermudas?)\b/,
  pantalon: /\b(pantalons?|trousers?|chinos?)\b/,
  jean: /\b(jeans?|denim)\b/,
  chemise: /\b(chemises?|shirts?)\b/,
  tshirt: /\b(t shirt|tshirt|tee shirt|tee)\b/,
  polo: /\bpolos?\b/,
  sweat: /\b(sweats?|sweatshirts?)\b/,
  hoodie: /\bhoodies?\b/,
  pull: /\b(pulls?|sweaters?|jumper)\b/,
  veste: /\b(vestes?|jackets?)\b/,
  manteau: /\b(manteaux?|manteau|coats?)\b/,
  trench: /\btrench\b/,
  robe: /\b(robes?|dresses?)\b/,
  jupe: /\b(jupes?|skirts?)\b/,
  cardigan: /\bcardigans?\b/
};

const WATCH_CLOTHING_MATERIALS = {
  lin: /\b(lin|linen|lino)\b/,
  coton: /\b(coton|cotton|cotone)\b/,
  laine: /\b(laine|wool|lana)\b/,
  cachemire: /\b(cachemire|cashmere)\b/,
  soie: /\b(soie|silk|seta)\b/,
  cuir: /\b(cuir|leather|pelle)\b/,
  polyester: /\bpolyester\b/,
  viscose: /\b(viscose|viscosa)\b/,
  denim: /\bdenim\b/
};

const WATCH_CLOTHING_SIZES = [
  'xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl', 'xxxl'
];

const watchClothingProfileCache = new WeakMap();

function getWatchClothingProfile(listing) {
  if (watchClothingProfileCache.has(listing)) {
    return watchClothingProfileCache.get(listing);
  }

  const title = normalizeWatchPriceText(listing.title);
  const brand = normalizeWatchPriceText(listing.brand);

  const categoryTitle = title.replace(
    /\b(t shirt|tshirt|tee shirt|tee)\b/g,
    'tshirt'
  );

  const categories = Object.entries(
    WATCH_CLOTHING_CATEGORIES
  ).filter(([, regex]) =>
    regex.test(categoryTitle)
  ).map(([key]) => key);

  const materials = Object.entries(
    WATCH_CLOTHING_MATERIALS
  ).filter(([, regex]) =>
    regex.test(title)
  ).map(([key]) => key).sort();

  const gender = /\b(femme|women|woman|donna)\b/.test(title)
    ? 'female'
    : /\b(homme|men|man|uomo)\b/.test(title)
      ? 'male'
      : 'unknown';

  const profile =
    brand &&
    categories.length === 1 &&
    !/\b(lot|bundle|replica|replique|custom|casse|broken)\b/.test(title)
      ? {
          brand,
          category: categories[0],
          materials,
          gender,
          size: normalizeWatchPriceText(listing.size),
          condition: normalizeWatchPriceText(listing.condition),
          tokens: getWatchRelevanceTokens(title)
        }
      : null;

  watchClothingProfileCache.set(listing, profile);

  return profile;
}

function getWatchClothingSimilarity(first, second) {
  if (!first || !second) return 0;

  if (first.brand !== second.brand) return 0;
  if (first.category !== second.category) return 0;
  if (!first.condition || first.condition !== second.condition) {
    return 0;
  }

  if (
    first.gender !== 'unknown' &&
    second.gender !== 'unknown' &&
    first.gender !== second.gender
  ) return 0;

  if (
    first.materials.join(':') !==
    second.materials.join(':')
  ) return 0;

  if (!first.size || !second.size) return 0;

  if (first.size !== second.size) {
    const a = WATCH_CLOTHING_SIZES.indexOf(first.size);
    const b = WATCH_CLOTHING_SIZES.indexOf(second.size);

    if (a < 0 || b < 0 || Math.abs(a - b) > 1) {
      return 0;
    }
  }

  const common = first.tokens.filter(
    token => second.tokens.includes(token)
  ).length;

  const union = new Set([
    ...first.tokens,
    ...second.tokens
  ]).size;

  const lexicalSimilarity = union ? common / union : 0;

  // Sans matière identifiable, exiger des titres
  // suffisamment similaires.
  if (
    !first.materials.length &&
    lexicalSimilarity < 0.6
  ) return 0;

  return 0.7 + lexicalSimilarity * 0.3;
}

function getWatchComparableKey(listing) {
  const title = normalizeWatchRelevanceText(listing.title);
  const brand = normalizeWatchPriceText(listing.brand);

  // Exclure les accessoires, lots et produits endommagés.
  if (/\b(coque|case|housse|lot|bundle|replica|replique|hs|casse|broken|rotto|defekt|pieces|custom)\b/.test(title)) {
    return null;
  }

  // Smartphones Apple : modèle, variante et stockage.
  const iphone = title.match(
    /\biphone\s*(\d+)\s*(pro max|pro|mini|plus)?\b/
  );

  if (iphone && brand === 'apple') {
    const storage = title.match(/\b(\d+(?:go|to))\b/);

    if (!storage) return null;

    // Distinguer les batteries dont la santé est connue.
    const battery = String(listing.title).match(
      /(?:batterie|battery|batteria|akku)[^\d]{0,20}(\d{2,3})\s*%/i
    );

    const batteryGroup = battery
      ? Math.floor(Number(battery[1]) / 10) * 10
      : 'unknown';

    return [
      'apple',
      'iphone',
      iphone[1],
      iphone[2] || 'standard',
      storage[1],
      batteryGroup
    ].join(':');
  }

  // Chaussures : identification du modèle et de la variante.
  const shoeTitle = normalizeWatchPriceText(listing.title);

  if (
    brand === 'nike' &&
    /\b(air force 1|air force one|af\s*1)\b/.test(shoeTitle)
  ) {
    const variant = shoeTitle.match(
      /\b(shadow|nocta|pixel|react|utility|platform|sage|mid|high|low)\b/
    )?.[1] || 'standard';

    const color = shoeTitle.match(
      /\b(blanc|blanche|blanches|blancs|white|noir|noire|noires|noirs|black)\b/
    )?.[1];

    const colorGroup = color
      ? /^(blanc|white)/.test(color)
        ? 'white'
        : 'black'
      : 'unknown';

    const audience = shoeTitle.match(
      /\b(enfant|junior|kids|gs|femme|homme)\b/
    )?.[1] || 'unknown';

    return [
      brand,
      'air-force-1',
      variant,
      colorGroup,
      audience
    ].join(':');
  }

  // Autres produits : comparaison des caractéristiques du titre.
  const tokens = getWatchRelevanceTokens(title)
    .filter(token => ![
      'taille',
      'size',
      'pointure',
      'article',
      'vend',
      'vends'
    ].includes(token))
    .sort();

  if (!brand || tokens.length < 2) return null;

  return [
    brand,
    ...tokens
  ].join(':');
}

function getWatchPriceQuality(listing, listings, search) {
  if (search.platform !== 'vinted') return null;

  if (
    !Number.isFinite(listing.price) ||
    listing.price <= 0 ||
    !listing.priceComparable
  ) return null;

  const params = new URL(search.searchUrl).searchParams;

  if (
    params.has('price_from') ||
    params.has('price_to')
  ) return null;

  const brand = normalizeWatchPriceText(listing.brand);
  const size = normalizeWatchPriceText(listing.size);
  const condition = normalizeWatchPriceText(listing.condition);
const comparableKey = getWatchComparableKey(listing);
const clothingProfile = getWatchClothingProfile(listing);

if (
  !brand ||
  !condition ||
  (!comparableKey && !clothingProfile)
) return null;

  const comparables = listings.filter(item => {
    if (item.id === listing.id) return false;

    if (
      !Number.isFinite(item.price) ||
      item.price <= 0 ||
      !item.priceComparable
    ) return false;

    if (normalizeWatchPriceText(item.brand) !== brand)
      return false;

    if (clothingProfile) {
  const itemProfile = getWatchClothingProfile(item);

  return getWatchClothingSimilarity(
    clothingProfile,
    itemProfile
  ) >= 0.8;
}

if (!comparableKey) return false;

        const itemSize = normalizeWatchPriceText(item.size);

    const isShoe =
      comparableKey.startsWith('nike:air-force-1:');

    if (isShoe) {
      const firstSize = Number(
        String(listing.size || '').trim().replace(',', '.')
      );

      const secondSize = Number(
        String(item.size || '').trim().replace(',', '.')
      );

      if (
        firstSize >= 35 &&
        firstSize <= 50 &&
        secondSize >= 35 &&
        secondSize <= 50
      ) {
        if (Math.abs(firstSize - secondSize) > 1)
          return false;
      } else {
        if (!size || itemSize !== size)
          return false;
      }

    } else if (itemSize !== size) {
      return false;
    }

    if (normalizeWatchPriceText(item.condition) !== condition)
      return false;

    return getWatchComparableKey(item) === comparableKey;
  });

  if (
    comparables.length <
    WATCH_PRICE_QUALITY.minComparables
  ) return null;

  const prices = comparables.map(item => item.price);
  const median = getWatchPriceMedian(prices);

  if (!Number.isFinite(median) || median <= 0)
    return null;

  // Refuser les groupes dont les prix sont trop dispersés.
  const deviations = prices.map(price =>
    Math.abs(price - median)
  );

  const dispersion =
    getWatchPriceMedian(deviations) / median;

  if (dispersion > 0.25) return null;

  const difference =
    ((listing.price - median) / median) * 100;

  let level;
  let label;

  if (
    difference <=
    WATCH_PRICE_QUALITY.excellentThreshold
  ) {
    level = 'excellent';
    label = 'Excellente affaire';

  } else if (
    difference <=
    WATCH_PRICE_QUALITY.goodThreshold
  ) {
    level = 'good';
    label = 'Bonne affaire';

  } else if (
    difference >
    WATCH_PRICE_QUALITY.expensiveThreshold
  ) {
    level = 'expensive';
    label = 'Prix excessif';

  } else {
    level = 'fair';
    label = 'Prix correct';
  }

  return {
    level,
    label,
    median,
    difference: Math.round(difference),
    comparableCount: comparables.length
  };
}

function watchListingKey(platform, listing) {
  const id = String(listing.id || '').trim();

  if (!id) {
    throw new Error('Annonce sans identifiant.');
  }

  return `${platform}:${id}`;
}

function normalizeWatchListing(platform, raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Annonce invalide.');
  }

  const id = String(raw.id || '').trim();
  const title = String(raw.title || '').trim();
  const url = String(raw.url || '').trim();

  if (!id || !title || !url) {
    throw new Error('Annonce incomplète.');
  }

  const parsed = new URL(url);

  if (parsed.protocol !== 'https:') {
    throw new Error('URL d’annonce non sécurisée.');
  }

  // Vérifier également le domaine de chaque annonce.
  validateWatchSearchUrl(platform, url);

  const price = raw.price == null
    ? null
    : Number(raw.price);

  return {
    id,
    title: title.slice(0, 300),
    url,
    price: Number.isFinite(price) ? price : null,
priceComparable: raw.priceComparable === true,
    
imageUrl: raw.imageUrl || null,
brand: String(raw.brand || '').slice(0, 60),
size: String(raw.size || '').slice(0, 30),
condition: String(raw.condition || '').slice(0, 60),
location: String(raw.location || ''),
publishedAt: raw.publishedAt || null,
attributes: platform === 'leboncoin' && Array.isArray(raw.attributes)
  ? raw.attributes
      .filter(attr => attr && attr.key && attr.value)
      .slice(0, 40)
      .map(attr => ({
        key: String(attr.key).slice(0, 80),
        label: String(attr.label || attr.key).slice(0, 80),
        value: String(attr.value).slice(0, 120)
      }))
  : [],
vehicleDetails: platform === 'leboncoin'
  ? (raw.vehicleDetails || {})
  : {}

  };
}


async function watchQueueListing(search, listing, initial = false) {
  const listingKey = watchListingKey(
    search.platform,
    listing
  );

  const result = await WatchNotification.updateOne(
    {
      searchId: search._id,
      listingKey
    },
    {
      $setOnInsert: {
        searchId: search._id,
        listingKey,
        platform: search.platform,
        guildId: search.guildId,
        channelId: search.channelId,
        userId: search.userId,
        listing,
        initial,
        status: 'pending',
        attempts: 0,
        nextAttemptAt: new Date()
      }
    },
    { upsert: true }
  );

  if (
    result.matchedCount > 0 &&
    listing.priceQuality
  ) {
    await WatchNotification.updateOne(
      {
        searchId: search._id,
        listingKey,
        status: 'pending'
      },
      {
        $set: {
          'listing.priceQuality': listing.priceQuality
        }
      }
    );
  }
}


// Le moteur appelle uniquement des connecteurs configurés.
// Aucun accès non autorisé aux plateformes n'est effectué.
async function watchScanSearch(search) {
  const key = String(search._id);

  if (WATCH_ACTIVE_SCANS.has(key)) return;
  if (search.paused || !search.searchUrl) return;

  if (search.nextScanAt &&
      new Date(search.nextScanAt).getTime() > Date.now()) {
    return;
  }

  const connector = WATCH_CONNECTORS[search.platform];

  if (typeof connector !== 'function') return;

WATCH_ACTIVE_SCANS.add(key);

const scanStartedAt = Date.now();

try {
  const results = await connector(search.searchUrl, search);

  console.log('[SURVEILLANCE] RÉCUPÉRATION TERMINÉE', {
    plateforme: search.platform,
    recherche: key,
    dureeMs: Date.now() - scanStartedAt,
    annoncesRecuperees: Array.isArray(results)
      ? results.length
      : 'INVALIDE'
  });






    if (!Array.isArray(results)) {
      throw new Error('Le connecteur doit retourner un tableau.');
    }

    
const listings = [];
let invalidCount = 0;

for (const item of results) {
  try {
    const listing = normalizeWatchListing(
      search.platform,
      item
    );

    listings.push(listing);
  } catch (error) {
    invalidCount++;

    console.warn(
      `[SURVEILLANCE] Annonce ignorée (${search.platform}) :`,
      error.message
    );
  }
}

if (results.length > 0 && listings.length === 0) {
  throw new Error(
    `Aucune annonce exploitable sur ${results.length} résultats.`
  );
}

if (invalidCount > 0) {
  console.warn(
    `[SURVEILLANCE] ${invalidCount} annonce(s) invalides ignorée(s).`
  );
}


    // Déduplication dans les résultats reçus.
    const uniqueRaw = [
      ...new Map(
        listings.map(item => [
          watchListingKey(search.platform, item),
          item
        ])
      ).values()
    ];

    // Filtrage de la pertinence des annonces.
    const rejectedListings = [];

    const unique = uniqueRaw.filter(listing => {
      const relevance = getWatchListingRelevance(
        listing,
        search
      );

      if (!relevance.relevant) {
        rejectedListings.push({
          id: listing.id,
          title: listing.title,
          reason: relevance.reason
        });

        return false;
      }

      return true;
    });

    if (search.platform === 'vinted') {
      console.log('[SURVEILLANCE][PERTINENCE]', JSON.stringify({
        recherche: new URL(search.searchUrl)
          .searchParams.get('search_text'),

        filtresMarques: new URL(search.searchUrl)
          .searchParams.getAll('brand_ids[]'),

        motsClesNormalises: getWatchRelevanceTokens(
          new URL(search.searchUrl)
            .searchParams.get('search_text') || ''
        ),

        total: uniqueRaw.length,
        retenues: unique.length,
        rejetees: rejectedListings.length,

        exemplesRejetes: rejectedListings.slice(0, 10),

        exemplesRetenus: unique.slice(0, 5).map(item => ({
          title: item.title,
          brand: item.brand,
          size: item.size,
          condition: item.condition,
          price: item.price,
          priceComparable: item.priceComparable
        }))
      }));
    }


    const isInitialScan = !search.initialScanDone;

    // Lors du premier passage, on affiche au maximum
    // 10 annonces, mais on mémorise toutes celles récupérées.
 const selected = (
  isInitialScan
    ? unique.slice(0, WATCH_CONFIG.initialResultsLimit)
    : unique
).sort((a, b) => {
  const getTime = item => {
    const raw = item.publishedAt;

    if (!raw) return 0;

    const timestamp = Date.parse(
      String(raw).replace(' ', 'T')
    );

    return Number.isFinite(timestamp) ? timestamp : 0;
  };

  const timeA = getTime(a);
  const timeB = getTime(b);

  if (timeA && timeB && timeA !== timeB) {
    return timeA - timeB;
  }

  // En cas de date absente, conserver le tri de
  // recherche en inversant l'ordre de publication.
  return unique.indexOf(b) - unique.indexOf(a);
});

if (search.platform === 'vinted') {
  const evaluated = unique.filter(listing =>
    getWatchPriceQuality(listing, unique, search)
  );

  console.log('[SURVEILLANCE][PRIX_BILAN]', JSON.stringify({
    recherche: new URL(search.searchUrl)
      .searchParams.get('search_text'),
    total: unique.length,
    prixExploitables: unique.filter(
      item => item.priceComparable
    ).length,
    annoncesEvaluees: evaluated.length,
    annoncesNonEvaluees: unique.length - evaluated.length
 }));
}

for (const listing of selected) {

  try {
    listing.priceQuality = getWatchPriceQuality(
      listing,
      unique,
      search
    );

    if (listing.priceQuality) {
      console.log('[SURVEILLANCE][PRIX]', {
        plateforme: search.platform,
        annonce: listing.id,
        prix: listing.price,
        mediane: listing.priceQuality.median,
        ecart: listing.priceQuality.difference,
        comparables: listing.priceQuality.comparableCount,
        evaluation: listing.priceQuality.label
      });
    }

  } catch (error) {
    listing.priceQuality = null;

    console.warn(
      '[SURVEILLANCE][PRIX] Évaluation ignorée :',
      error.message
    );
  }

  await watchQueueListing(
    search,
    listing,
    isInitialScan
  );
}

    // Les anciennes annonces non affichées au premier
    // passage sont aussi mémorisées pour éviter
    // de les notifier au scan suivant.
    if (isInitialScan) {
      for (const listing of unique.slice(
        WATCH_CONFIG.initialResultsLimit
      )) {
        await WatchNotification.updateOne(
          {
            searchId: search._id,
            listingKey: watchListingKey(
              search.platform,
              listing
            )
          },
          {
            $setOnInsert: {
              searchId: search._id,
              listingKey: watchListingKey(
                search.platform,
                listing
              ),
              platform: search.platform,
              guildId: search.guildId,
              channelId: search.channelId,
              userId: search.userId,
              listing,
              initial: true,
              status: 'sent',
              sentAt: new Date()
            }
          },
          { upsert: true }
        );
      }
    }

    search.initialScanDone = true;
    search.seenListingIds = [];

    search.lastCheckedAt = new Date();
    search.lastScanError = '';

    await WatchSearch.updateOne(
  { _id: search._id },
  {
    $set: {
      initialScanDone: true,
      seenListingIds: [],
      lastCheckedAt: search.lastCheckedAt,
      lastScanError: '',
      scanFailureCount: 0,
      nextScanAt: null
    }
  }
);

  } catch (error) {
    const failures = (Number(search.scanFailureCount) || 0) + 1;

    const delays = [1, 5, 15, 30, 60];

    const delayMinutes = delays[
      Math.min(failures - 1, delays.length - 1)
    ];

    const now = new Date();

    const nextScanAt = new Date(
      now.getTime() + delayMinutes * 60_000
    );

    console.warn(
      `[SURVEILLANCE] ${search.platform} / ${search._id} — ` +
      `Échec ${failures} — prochaine tentative dans ${delayMinutes} min :`,
      error.message || String(error)
    );

    await WatchSearch.updateOne(
      { _id: search._id },
      {
        $set: {
          lastCheckedAt: now,
          lastScanError: String(error.message || error).slice(0, 500),
          scanFailureCount: failures,
          nextScanAt
        }
      }
    ).catch(err => {
      console.error('[SURVEILLANCE] Sauvegarde temporisation :', err);
    });
  } finally {
    WATCH_ACTIVE_SCANS.delete(key);
  }
}


async function watchScanAll() {
  if (watchGlobalScanRunning) return;

  watchGlobalScanRunning = true;
  const cycleStartedAt = Date.now();

  try {
    const platforms = Object.entries(WATCH_CONNECTORS)
      .filter(([, connector]) => typeof connector === 'function')
      .map(([platform]) => platform);

    if (!platforms.length) return;

    const searches = await WatchSearch.find({
  paused: false,
  searchUrl: { $exists: true, $ne: '' },
  platform: { $in: platforms }
}).sort({ _id: 1 });

const MAX_CONCURRENT_SCANS = 3;

// Changer le point de départ à chaque cycle.
// Évite de privilégier systématiquement les mêmes recherches.
if (searches.length > 0) {
  const offset = watchSearchRotation % searches.length;

  const rotatedSearches = [
    ...searches.slice(offset),
    ...searches.slice(0, offset)
  ];

  searches.splice(0, searches.length, ...rotatedSearches);

  watchSearchRotation =
    (watchSearchRotation + MAX_CONCURRENT_SCANS) % searches.length;
}

    let nextIndex = 0;

    async function worker() {
      while (nextIndex < searches.length) {
        const search = searches[nextIndex++];

        try {
          await watchScanSearch(search);
        } catch (error) {
          console.error(
            `[SURVEILLANCE] Recherche ${search._id} :`,
            error
          );
        }
      }
    }

    await Promise.all(
      Array.from(
        {
          length: Math.min(
            MAX_CONCURRENT_SCANS,
            searches.length
          )
        },
        () => worker()
      )
    );

  } catch (error) {
    console.error(
      '[SURVEILLANCE] Erreur globale :',
      error
    );
} finally {
  console.log('[SURVEILLANCE] CYCLE TERMINÉ', {
    dureeMs: Date.now() - cycleStartedAt,
    intervalleCibleMs: WATCH_CONFIG.checkIntervalMs
  });

  watchGlobalScanRunning = false;
}
}



// ============================================================
// SURVEILLANCE — NETTOYAGE DES SALONS SUPPRIMÉS
// ============================================================

client.on(Events.ChannelDelete, async channel => {
  try {
    if (!channel.guildId) return;

    const search = await WatchSearch.findOne({
      guildId: channel.guildId,
      channelId: channel.id
    });

    if (!search) return;

    // Empêcher le moteur de reprendre cette recherche.
    await WatchSearch.updateOne(
      { _id: search._id },
      { $set: { paused: true } }
    );

    // Supprimer les notifications associées.
    const result = await WatchNotification.deleteMany({
      searchId: search._id
    });

    // Libérer la place de surveillance du membre.
    await WatchSearch.deleteOne({
      _id: search._id
    });

    console.log(
      `[SURVEILLANCE] Salon supprimé : ${channel.id}. ` +
      `Recherche ${search._id} nettoyée, ` +
      `${result.deletedCount} notification(s) supprimée(s).`
    );

  } catch (error) {
    console.error(
      '[SURVEILLANCE] Erreur nettoyage salon :',
      error
    );
  }
});



async function watchCleanupMissingChannels() {
  console.log('[SURVEILLANCE] Vérification des salons au démarrage...');

  const searches = await WatchSearch.find({});
  let deleted = 0;
  let checked = 0;
  let skipped = 0;

  for (const search of searches) {
    try {
      const guild = client.guilds.cache.get(search.guildId);

      // Serveur inaccessible : ne rien supprimer.
      if (!guild) {
        skipped++;
        continue;
      }

      checked++;

      try {
        const channel = await guild.channels.fetch(
          search.channelId,
          { force: true }
        );

        // Le salon existe : aucune modification.
        if (channel) continue;

        // Réponse vide : ne pas supposer une suppression.
        skipped++;
        continue;

      } catch (error) {
        // Discord 10003 = Unknown Channel.
        // C'est le seul cas qui autorise le nettoyage.
        if (error.code !== 10003) {
          console.warn(
            `[SURVEILLANCE] Vérification impossible : ${search.channelId}`,
            error.message
          );
          skipped++;
          continue;
        }
      }

      // Confirmer que la recherche existe toujours.
      const removed = await WatchSearch.findOneAndDelete({
        _id: search._id,
        guildId: search.guildId,
        channelId: search.channelId
      });

      if (!removed) continue;

      const result = await WatchNotification.deleteMany({
        searchId: search._id
      });

      deleted++;

      console.log(
        `[SURVEILLANCE] Recherche orpheline supprimée : ${search._id} ` +
        `(${result.deletedCount} notification(s)).`
      );

    } catch (error) {
      skipped++;

      console.error(
        `[SURVEILLANCE] Nettoyage impossible : ${search._id}`,
        error
      );
    }
  }

  console.log(
    `[SURVEILLANCE] Nettoyage terminé : ` +
    `${checked} vérification(s), ` +
    `${deleted} suppression(s), ` +
    `${skipped} ignorée(s).`
  );
}



function startWatchScheduler() {
  if (watchSchedulerStarted) return;

  watchSchedulerStarted = true;

  console.log(
    '[SURVEILLANCE] Moteur initialisé — intervalle : ' +
    `${WATCH_CONFIG.checkIntervalMs / 1000}s`
  );

  // Scanner les plateformes indépendamment des envois.
  const runScans = async () => {
    try {
      await watchScanAll();
    } catch (error) {
      console.error(
        '[SURVEILLANCE] Scanner :',
        error
      );
    }
  };

  // Traiter régulièrement les annonces en attente.
  const runDelivery = async () => {
    try {
      await watchDeliverPending();
    } catch (error) {
      console.error(
        '[SURVEILLANCE] Livraison Discord :',
        error
      );
    }
  };

  runScans();
  runDelivery();

  setInterval(
    runScans,
    WATCH_CONFIG.checkIntervalMs
  );

  setInterval(
    runDelivery,
    2000
  );
}



let watchDeliveryRunning = false;

async function watchDeliverPending() {
  if (watchDeliveryRunning) return;

  watchDeliveryRunning = true;

  try {
    const now = new Date();
    const pausedSearchIds = await WatchSearch.distinct(
  '_id',
  { paused: true }
);

    // Réinitialiser les envois interrompus.
    await WatchNotification.updateMany(
      {
        status: 'sending',
        lockedUntil: { $lte: now }
      },
      {
        $set: {
          status: 'pending',
          lockedUntil: null
        }
      }
    );

    for (let i = 0; i < 20; i++) {
      const notification =
        await WatchNotification.findOneAndUpdate(
          {
  status: 'pending',
  searchId: { $nin: pausedSearchIds },
  nextAttemptAt: { $lte: new Date() }
},
          {
            $set: {
              status: 'sending',
              lockedUntil: new Date(
                Date.now() + 120_000
              )
            }
          },
          {
            sort: { createdAt: 1 },
            returnDocument: 'after'
          }
        );

      if (!notification) break;

      try {
        const search = await WatchSearch.findById(
          notification.searchId
        );

        if (!search) {
          await WatchNotification.deleteOne({
            _id: notification._id
          });
          continue;
        }

        if (search.paused) {
          await WatchNotification.updateOne(
            { _id: notification._id },
            {
              $set: {
                status: 'pending',
                lockedUntil: null,
                nextAttemptAt: new Date(
                  Date.now() + 60_000
                )
              }
            }
          );
          continue;
        }

        const guild = await client.guilds.fetch(
          notification.guildId
        );

        const channel = await guild.channels.fetch(
          notification.channelId
        );

        if (!channel?.isTextBased()) {
          throw new Error('Salon privé introuvable.');
        }

   console.log('[SURVEILLANCE][PRIX_ENVOI]', JSON.stringify({
  plateforme: notification.platform,
  annonce: notification.listing.id,
  titre: notification.listing.title,
  prix: notification.listing.price,
  evaluation: notification.listing.priceQuality || null
}));

const deliveryStartedAt = Date.now();
          const message = await channel.send({
  components: [
    buildWatchListingCard(
      guild,
      notification.platform,
      notification.listing,
      search
    )
  ],
  flags: MessageFlags.IsComponentsV2,
  allowedMentions: {
    parse: [],
    users: search.mentions
      ? [search.userId]
      : []
  }
});

          console.log('[SURVEILLANCE] ANNONCE PUBLIÉE', {
  plateforme: notification.platform,
  recherche: String(notification.searchId),
  delaiEnvoiMs: Date.now() - deliveryStartedAt,
  attenteFileMs:
    Date.now() - new Date(notification.createdAt).getTime()
});



        await WatchNotification.updateOne(
          { _id: notification._id },
          {
            $set: {
              status: 'sent',
              messageId: message.id,
              sentAt: new Date(),
              lockedUntil: null,
              lastError: ''
            }
          }
        );

      } catch (error) {
        const attempts = notification.attempts + 1;


if (attempts >= 10) {
  await WatchNotification.updateOne(
    { _id: notification._id },
    {
      $set: {
        status: 'failed',
        attempts,
        lockedUntil: null,
        lastError: String(error.message).slice(0, 500)
      }
    }
  );

  console.error(
    `[SURVEILLANCE] Notification ${notification._id} ` +
    'abandonnée après 10 tentatives :',
    error.message
  );

  continue;
}


        const delay = Math.min(
          60 * 60 * 1000,
          30_000 * Math.pow(2, Math.min(attempts - 1, 7))
        );

        await WatchNotification.updateOne(
          { _id: notification._id },
          {
            $set: {
              status: 'pending',
              attempts,
              lockedUntil: null,
              nextAttemptAt: new Date(
                Date.now() + delay
              ),
              lastError: String(error.message).slice(0, 500)
            }
          }
        );

        console.error(
          '[SURVEILLANCE] Envoi échoué :',
          error
        );
      }
    }
  } catch (error) {
    console.error(
      '[SURVEILLANCE] File de notifications :',
      error
    );
  } finally {
    watchDeliveryRunning = false;
  }
}



function buildWatchListingCard(guild, platform, listing, search) {
  const platformName =
    WATCH_CONFIG.platforms[platform]?.name || platform;

  const emoji = getWatchEmoji(guild, platform);

  const clean = (value, max = 200) =>
    String(value ?? '')
      .replace(/@/g, '@\u200b')
      .replace(/([\\`*_~|>[\]()])/g, '\\$1')
      .slice(0, max);

  const price = Number.isFinite(listing.price)
    ? new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(listing.price)
    : 'Prix non renseigné';

  const title = clean(listing.title || 'Annonce sans titre', 180);

  const details = [];

  if (listing.brand) {
    details.push(clean(listing.brand, 60));
  }

  if (listing.size) {
    details.push(`Taille ${clean(listing.size, 30)}`);
  }

  if (listing.condition) {
    details.push(clean(listing.condition, 60));
  }


if (platform === 'vinted' && details.length > 0) {
  details.splice(0, details.length, details.join(' · '));
}

if (platform === 'leboncoin') {
  details.length = 0;

  const attributes = Array.isArray(listing.attributes)
    ? listing.attributes
    : [];

  const attrs = new Map(
    attributes.map(attr => [
      String(attr.key || '').toLowerCase(),
      String(attr.value || '').trim()
    ])
  );

  const get = (...keys) => {
    for (const key of keys) {
      const value = attrs.get(key.toLowerCase());
      if (value && value !== 'null') return value;
    }
    return null;
  };

  const addLine = (...values) => {
    const line = values
      .filter(Boolean)
      .map(value => clean(value, 80))
      .join(' · ');

    if (line) details.push(line);
  };

  const category = String(
    new URL(search.searchUrl).searchParams.get('category') || ''
  );

  if (category === '17') {
    // Téléphones
    addLine(
      get('phone_brand'),
      get('phone_model'),
      get('phone_memory'),
      get('condition', 'item_condition')
    );
  } else if (
    get('regdate') ||
    get('mileage') ||
    get('fuel')
  ) {
    // Véhicules
    const vehicle = listing.vehicleDetails || {};

    addLine(
      get('regdate') || vehicle.regdate,
      get('mileage') || vehicle.mileage,
      get('fuel') || vehicle.fuel
    );



const gearbox = get('gearbox') || vehicle.gearbox;
const doors = get('doors') || vehicle.doors;
const seats = get('seats') || vehicle.seats;

const ct = String(
  get('vehicle_technical_inspection_valid') ||
  vehicle.vehicle_technical_inspection_valid ||
  ''
).toLowerCase();

addLine(
  gearbox ? `Boîte ${gearbox.toLowerCase()}` : null,
  doors ? `${doors} portes` : null,
  seats ? `${seats} places` : null,
  ['oui', 'true', '1'].includes(ct)
    ? 'CT valide'
    : ['non', 'false', '0'].includes(ct)
      ? 'CT non valide'
      : null
);
  } else {
    // Autres catégories
    const usefulKeys = [
      'brand',
      'clothing_brand',
      'size',
      'clothing_size',
      'condition',
      'item_condition',
      'color',
      'material',
      'furniture_material',
      'dimensions',
      'storage_capacity',
      'console_model',
      'game_console',
      'bike_brand',
      'bike_size'
    ];

    const values = usefulKeys
      .map(key => get(key))
      .filter(Boolean);

    addLine(...values.slice(0, 4));
  }
}


const location = listing.location
  ? clean(
      platform === 'leboncoin'
        ? String(listing.location)
            .replace(/\b(\d{5})\b/g, (_, zipcode) => {
              const department = zipcode.startsWith('97') ||
                zipcode.startsWith('98')
                ? zipcode.slice(0, 3)
                : zipcode.startsWith('20')
                  ? Number(zipcode) <= 20190 ? '2A' : '2B'
                  : zipcode.slice(0, 2);

              return `(${department})`;
            })
            .replace(/\((\d{2,3}|2A|2B)\)\s*\(\1\)/gi, '($1)')
            .replace(/\s+/g, ' ')
            .trim()
        : listing.location,
      100
    )
  : null;


    const header =
    `### ${emoji ? emoji + ' ' : ''}${title}`;

const quality = platform === 'vinted'
  ? listing.priceQuality
  : null;

const qualityEmoji = quality
  ? WATCH_PRICE_QUALITY.emojis[quality.level]
  : null;

const qualityLine = qualityEmoji
  ? `${qualityEmoji} **${quality.label}**`
  : null;

const info = [
    `# ${price}`,
    ...(qualityLine ? [qualityLine] : []),
    ...(platform === 'vinted'
      ? ['-# Prix incluant les frais de protection Vinted']
      : []),
    ...details.map(detail => `-# ${detail}`),
    ...(location ? [`-# ${location}`] : []),
    ...(search.mentions ? [`-# <@${search.userId}>`] : [])
  ].join('\n');

  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(header)
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
    );

  let validImageUrl = null;

  if (listing.imageUrl) {
    try {
      const parsed = new URL(listing.imageUrl);

      if (
        parsed.protocol === 'https:' &&
        !parsed.username &&
        !parsed.password
      ) {
        validImageUrl = parsed.toString();
      }
    } catch {
      // URL invalide : fiche sans miniature.
    }
  }

  if (validImageUrl) {
    container.addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(info)
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder().setURL(validImageUrl)
        )
    );
  } else {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(info)
    );
  }

  container
    .addSeparatorComponents(
      new SeparatorBuilder()
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setLabel("Ouvrir l'annonce")
          .setStyle(ButtonStyle.Link)
          .setURL(listing.url)
      )
    );


  return container;
}

const REFERRALS_CATEGORY_ID = SERVER.REFERRALS_CATEGORY_ID;



const BOOKMAKER_OFFERS = {
  
winamax: {
  title: 'Winamax',
  bonus: '20 €',
url: null,  referralCode: null,
  officialUrl: 'https://www.winamax.fr/parrainage',
  notice: 'Offre réservée aux nouveaux joueurs majeurs. Le filleul dispose de 30 jours après son inscription pour valider son compte et effectuer un premier dépôt d’au moins 10 €. Maximum 5 filleuls par mois.',
  steps: [
  ['Inscris-toi', 'Utilise le code ou le lien de parrainage.'],
  ['Valide ton compte', 'Sous 30 jours après inscription.'],
  ['Dépose 10 € minimum', 'Sous 30 jours après inscription.'],
  ['Reçois ton bonus', '10 € en Freebets + 10 € de bonus, sous conditions.']
]
},


  
betclic: {
  title: 'Betclic',
  bonus: '10 € en Freebets pour le filleul',
url: null,  referralCode: null,
  officialUrl: 'https://www.betclic.fr/scp-parrainage',
  notice: 'Parrain et filleul : 10 € chacun en Freebets. Le filleul doit effectuer un dépôt et valider son compte avec les justificatifs obligatoires. Crédits de jeu non retirables.',
  
steps: [
  ['Inscris-toi', 'Utilise le code ou le lien de parrainage.'],
  ['Effectue un dépôt', 'Dépôt obligatoire, minimum non confirmé.'],
  ['Valide ton compte', 'Transmets les justificatifs demandés.'],
  ['Reçois 10 €', '10 € en Freebets pour le filleul et 10 € pour le parrain.']
]

},


  
unibet: {
  title: 'Unibet',
  bonus: "Jusqu'à 10 € en BonusBets pour le filleul",
url: null,  referralCode: null,
  officialUrl: 'https://www.unibet.fr/paris-sportifs/parrainage',
  notice: "Le parrain et le filleul peuvent recevoir chacun jusqu'à 10 € en BonusBets. Le montant dépend du dépôt du filleul et l'attribution intervient après validation de son compte.",
  
steps: [
  ['Inscris-toi', 'Utilise le lien personnel de parrainage.'],
  ['Valide ton compte', 'Transmets les justificatifs obligatoires.'],
  ['Effectue un dépôt', 'Le bonus dépend du montant déposé.'],
  ['Reçois ton bonus', "Jusqu'à 10 € en BonusBets pour chacun."]
]

},


  
pmu: {
  title: 'PMU PLAY',
  bonus: '5 € en ticket bonus pour le filleul',
url: null,  referralCode: null,
  officialUrl: 'https://www.pmu.fr/turf/static/offre-parrainage/',
  notice: 'Offre valable jusqu’au 31/12/2026 inclus. Parrain : 10 € par filleul confirmé, maximum 5 filleuls par mois. Filleul : 5 €. Tickets non retirables et non sécables. Offre non cumulable avec une autre offre de parrainage.',
  
steps: [
  ['Inscris-toi', 'Crée ton compte PMU PLAY avec le code de parrainage.'],
  ['Dépose 10 € minimum', "Le jour même de l'ouverture du compte."],
  ['Valide ton compte', 'Transmets les justificatifs obligatoires.'],
  ['Reçois 5 €', 'Ticket bonus attribué sous 10 jours ouvrés après confirmation du compte.']
]

},


  
betsson: {
  title: 'Betsson',
  bonus: '20 € de bonus par parrainage réussi',
  url: null,
  referralCode: null,
  officialUrl: 'https://www.betsson.fr/',
  notice: 'Le programme affiché annonce 20 € de bonus par parrainage réussi et jusqu’à 50 € de bonus. Le parrain doit valider son compte et effectuer un premier dépôt avant de pouvoir parrainer. Les conditions détaillées restent à vérifier.',
  
steps: [
  ['Crée ton compte', 'Inscris-toi sur Betsson via un lien de parrainage valide.'],
  ['Valide ton identité', 'Transmets les justificatifs demandés.'],
  ['Respecte les conditions', 'Effectue les actions exigées par le programme de parrainage.']
]

}
};



for (const [slug, data] of Object.entries(BOOKMAKER_OFFERS)) {
  addReferralOffer(slug, {
    ...data,
    category: 'bookmakers',
    verifiedAt: null,
    draft: false
  });
}



const REFERRAL_DEFAULT_STEPS = {
  banque: [
    ['Consulte l’offre de bienvenue', 'Vérifie les primes et conditions applicables.'],
    ['Vérifie ton éligibilité', 'Âge, résidence et première ouverture selon l’établissement.'],
    ['Effectue ton inscription', 'Suis les modalités officielles du parrainage.'],
    ['Respecte les conditions de récompense', 'Dépôts, paiements et délais éventuels à vérifier.']
  ],

  investissement: [
    ['Consulte le programme de bienvenue', 'Vérifie la récompense applicable.'],
    ['Vérifie ton éligibilité', 'Pays, âge et type de compte autorisé.'],
    ['Ouvre ton compte', 'Dépôt ou investissement éventuel selon les conditions.'],
    ['Vérifie les conditions de récompense', 'Montant, délai et risque de perte en capital.']
  ],

  crypto: [
    ['Consulte l’offre disponible', 'Vérifie son accessibilité en France.'],
    ['Crée et vérifie ton compte', 'Identification requise selon la plateforme.'],
    ['Réalise les opérations admissibles', 'Dépôt ou transaction éventuelle selon l’offre.'],
    ['Consulte les conditions de récompense', 'Montant, délai et risque de perte en capital.']
  ],

  cashback: [
    ['Consulte l’offre de bienvenue', 'Vérifie la prime de parrainage disponible.'],
    ['Inscris-toi selon les modalités prévues', 'Le suivi du parrainage doit être correctement activé.'],
    ['Effectue un achat éligible si nécessaire', 'Marchands, exclusions et seuils à vérifier.'],
    ['Attends la validation de la récompense', 'Les retours et annulations peuvent annuler le cashback.']
  ],

  aides: [
    ['Vérifie les conditions d’éligibilité', 'Âge, ressources et situation selon le dispositif.'],
    ['Prépare tes justificatifs', 'Documents demandés par l’organisme compétent.'],
    ['Dépose ta demande officielle', 'Utilise le portail de l’organisme concerné.'],
    ['Suis ton dossier', 'Montant, durée et décision selon ta situation.']
  ]
};

// Détails spécifiques déjà renseignés.
// Les autres fiches utilisent les étapes de leur catégorie.

const REFERRAL_DETAILS = {
  revolut: {
    bonus: null,
    notice: 'Prime généralement réservée au parrain ; montant variable selon la campagne.',
    officialUrl: 'https://www.revolut.com/fr-FR/legal/referrals-terms/',
    referralTermsUrl: 'https://www.revolut.com/fr-FR/legal/referrals-terms/',
    steps: [
      ['Ouvre ton premier compte Revolut', 'Inscription via une invitation éligible et vérification d’identité.'],
      ['Ajoute de l’argent sur ton compte', 'Approvisionnement selon les modalités de la campagne.'],
      ['Commande une carte physique', 'Commande requise selon les conditions de l’invitation.'],
      ['Effectue les achats éligibles', 'Nombre, montant et échéance précisés dans l’application du parrain.']
    ]
  },

  'trade-republic': {
    bonus: null,
    notice: 'Offre personnelle soumise à conditions ; diffusion publique du lien à vérifier.',
    officialUrl: 'https://support.traderepublic.com/fr-fr/',
    steps: [
      ['Vérifie l’éligibilité de ton invitation', 'Le programme dépend des conditions de ton compte.'],
      ['Ouvre ton compte selon les modalités autorisées', 'Respecte les conditions d’inscription.'],
      ['Réalise les opérations demandées', 'Premier investissement ou autre condition selon la campagne.'],
      ['Vérifie la récompense', 'Montant et restrictions précisés dans l’offre personnelle.']
    ]
  }
};

// Génération des 46 fiches supplémentaires.

for (const [category, entries] of Object.entries(REFERRAL_CATALOG)) {
  for (const [slug, title] of entries) {
    if (REFERRAL_OFFERS[`┃${slug}`]) continue;
    const details = REFERRAL_DETAILS[slug] || {};

    addReferralOffer(slug, {
      title,
      category,
      bonus: details.bonus ?? null,
      notice: details.notice || (
        category === 'aides'
          ? 'Dispositif soumis à des conditions d’éligibilité.'
          : 'Conditions et récompenses à confirmer avant publication.'
      ),
      officialUrl: details.officialUrl || null,
      steps: details.steps || REFERRAL_DEFAULT_STEPS[category],
      draft: true
    });
  }
}




const REFERRAL_VERIFIED_UPDATES = {
  revolut: {
    bonus: null,
    notice:
      'Récompense variable, généralement réservée au parrain. ' +
      'Invitation personnelle uniquement ; diffusion de masse interdite.',
    officialUrl:
      'https://www.revolut.com/fr-FR/legal/referrals-terms/',
    steps: [
      [
        'Ouvre ton premier compte Revolut',
        'Utilise une invitation personnelle et vérifie ton identité.'
      ],
      [
        'Approvisionne ton compte',
        'Par carte ou virement admissible ; les transferts entre comptes Revolut sont exclus.'
      ],
      [
        'Commande une carte physique',
        'La commande doit être effectuée avant la date limite de la campagne.'
      ],
      [
        'Réalise les achats éligibles',
        'Nombre, montant minimum et délai indiqués dans l’application ; jeux d’argent et cartes cadeaux exclus.'
      ]
    ]
  },

  fortuneo: {
    bonus: '150 €',
    notice:
      'Offres bancaires du 01/11 au 30/11/2026. ' +
      'Primes non cumulables entre produits.',
    officialUrl: 'https://www.fortuneo.fr/parrainage',
    steps: [
      [
        'Choisis ton premier produit Fortuneo',
        '+80 € avec Fosfo ou +150 € avec Gold Mastercard pour le filleul.'
      ],
      [
        'Renseigne le code parrain à la souscription',
        'Le parrain doit détenir au moins 300 € d’encours global.'
      ],
      [
        'Verse 300 € dans les 6 jours suivant l’ouverture',
        'Condition applicable aux offres bancaires Fosfo et Gold.'
      ],
      [
        'Découvre les alternatives Bourse et assurance-vie',
        'Jusqu’à 80 € en Bourse ou 120 € en assurance-vie, avec 1 000 € de versement initial.'
      ]
    ]
  },

  'pass-culture': {
    bonus: '150 €',
    notice:
      'Crédit culturel selon l’âge : 50 € à 17 ans, 150 € à 18 ans, bonus possible de 50 €.',
    officialUrl:
      'https://pass.culture.fr/le-pass-culture-cest-quoi',
    steps: [
      [
        'Vérifie ton âge et ton éligibilité',
        'Crédit individuel à partir de 17 ans, sous conditions de résidence.'
      ],
      [
        'Crée ton compte pass Culture',
        'Inscription et vérification de ton identité dans l’application.'
      ],
      [
        'Profite de ton crédit culturel',
        '50 € à 17 ans ou 150 € à 18 ans pour les offres éligibles.'
      ],
      [
        'Vérifie ton droit au bonus supplémentaire',
        '+50 € possibles sous conditions de ressources ou de handicap.'
      ]
    ]
  },

  'aide-mobili-jeune': {
    bonus: '100 €/mois',
    notice:
      'Aide de 10 à 100 € par mois, plafonnée à 1 100 € par année de formation.',
    officialUrl:
      'https://www.actionlogement.fr/l-aide-mobili-jeune',
    steps: [
      [
        'Vérifie ton éligibilité',
        'Moins de 30 ans, alternance dans le privé non agricole et salaire brut jusqu’à 120 % du SMIC.'
      ],
      [
        'Vérifie les conditions liées au logement',
        'Loyer, distance et autres critères définis par Action Logement.'
      ],
      [
        'Dépose ton dossier auprès d’Action Logement',
        'Joins ton contrat, tes justificatifs de logement et les pièces demandées.'
      ],
      [
        'Obtiens une aide sur ton reste à charge',
        'De 10 à 100 € par mois après déduction des aides au logement, sous conditions.'
      ]
    ]
  }
};

for (const [slug, details] of Object.entries(
  REFERRAL_VERIFIED_UPDATES
)) {
  const offer = REFERRAL_OFFERS[`┃${slug}`];
  if (!offer) continue;

if (['boursobank', 'fortuneo', 'revolut'].includes(slug)) {
  continue;
}
  Object.assign(offer, {
    ...details,
    verifiedAt: '10/11/2026',
    draft: false
  });
}


const BANK_RESEARCH_UPDATES = {
  boursobank: {
    bonus: null,
    notice: 'Programme de parrainage soumis à des campagnes limitées. La dernière offre détaillée retrouvée a expiré le 04/11/2026.',
    officialUrl: 'https://www.boursobank.com/bon-plan/parrainage-boursobank',
    steps: [
      ['Vérifie la campagne en cours', 'Le montant dépend de la période et des conditions de ton invitation.'],
      ['Ouvre ton premier compte bancaire éligible', 'Utilise l’invitation et respecte les conditions de premier versement.'],
      ['Effectue les opérations demandées', 'Certaines campagnes prévoient des paiements par carte sur 3 mois.'],
      ['Vérifie les conditions EasyMove', 'La mobilité bancaire peut donner droit à une prime distincte ; une reprise des primes est possible en cas de clôture anticipée.']
    ]
  },

  fortuneo: {
    bonus: '150 €',
    notice: 'Montant maximal de la campagne bancaire renseignée pour novembre 2026 ; à confirmer avec le règlement de l’invitation.',
    officialUrl: 'https://www.fortuneo.fr/parrainage',
    steps: [
      ['Choisis une carte bancaire éligible', 'Fosfo : 80 € ; Gold Mastercard : jusqu’à 150 € selon la campagne.'],
      ['Saisis le code parrain pendant la souscription', 'Le code doit être renseigné dans le parcours de souscription.'],
      ['Effectue le versement demandé', 'Versement de 300 € dans les 6 jours suivant l’ouverture selon les conditions publiées.'],
      ['Respecte les conditions de conservation', 'Vérifie la durée minimale de détention et les éventuelles restrictions de cumul.']
    ]
  },

  revolut: {
    bonus: null,
    notice: 'Prime définie dans l’invitation personnelle. Parrainage réservé aux contacts consentants ; marketing de masse interdit.',
    officialUrl: 'https://www.revolut.com/fr-FR/legal/referrals-terms/',
    steps: [
      ['Reçois une invitation personnelle', 'Le parrain doit avoir reçu une campagne éligible dans son application.'],
      ['Ouvre ton premier compte Revolut', 'Inscription via le lien et vérification d’identité.'],
      ['Réalise les étapes indiquées dans la campagne', 'Approvisionnement, commande de carte et achats selon les exigences de l’invitation.'],
      ['Respecte la date limite', 'Les récompenses sont normalement versées sous 10 jours ouvrables après validation des étapes.']
    ]
  }
};

for (const [slug, details] of Object.entries(BANK_RESEARCH_UPDATES)) {
  const offer = REFERRAL_OFFERS[`┃${slug}`];
  if (!offer) {
    console.warn(`Fiche bancaire introuvable : ${slug}`);
    continue;
  }
  if (['boursobank', 'fortuneo', 'revolut'].includes(slug)) {
  continue;
}

  Object.assign(offer, {
    ...details,
    verifiedAt: '10/11/2026',
draft: slug !== 'revolut'
  });
}


const INVESTMENT_RESEARCH_UPDATES = {
  'trade-republic': {
    bonus: '70 € en actions',
notice: "Le montant de la récompense et les conditions de participation sont personnalisés dans l'application Trade Republic. Le filleul doit utiliser le lien personnel, enregistrer son numéro de téléphone puis ouvrir son compte avec ce même numéro. Les opérations et délais nécessaires dépendent de l'offre affichée. Les liens diffusés publiquement peuvent être exclus du programme.",
officialUrl: 'https://support.traderepublic.com/fr-lu/463-Comment-puis-je-participer-au-programme-Parrainer-un-ami',

    steps: [
      [
        'Reçois une invitation personnelle',
        'Le parrain doit être éligible au programme ; le montant et les conditions figurent dans son application.'
      ],
      [
        'Inscris ton numéro de téléphone via le lien',
        'Utilise ensuite le même numéro pour ouvrir ton compte Trade Republic.'
      ],
      [
        'Ouvre ton compte et remplis les conditions',
        'Une première transaction ou un investissement programmé peut être demandé selon la campagne.'
      ],
      [
        'Vérifie la validation de la récompense',
        'Les conditions et échéances personnalisées sont disponibles dans l’application.'
      ]
    ]
  },

  trading212: {
    
bonus: null,
displayStatus: 'suspended',
notice: "La dernière campagne de parrainage officielle retrouvée s'est terminée le 03/11/2026. Elle proposait des fractions d'actions d'une valeur comprise entre 8 € et 100 €, sous conditions de vérification du compte et de dépôt. Aucune nouvelle campagne n'est confirmée à cette date.",
officialUrl: 'https://helpcentre.trading212.com/hc/en-us/articles/360007291258-Invite-Your-Friends-Get-Free-Fractional-Shares',
steps: [
      [
        'Vérifie si une nouvelle campagne est ouverte',
        'La dernière campagne identifiée allait du 21/09 au 03/11/2026.'
      ],
      [
        'Inscris-toi avec une invitation éligible',
        'Le pays de résidence et le type de compte doivent être acceptés.'
      ],
      [
        'Remplis les conditions de la campagne',
        'Lors de la dernière offre, les conditions devaient être satisfaites dans les 10 jours suivant la création du compte.'
      ],
      [
        'Reçois une action fractionnée si tu es éligible',
        'La précédente campagne attribuait des actions aléatoires de 8 à 100 €, avec un maximum de 5 récompenses par campagne.'
      ]
    ]
  },

  finary: {
    bonus: '1 mois Premium',
notice: "Le programme officiel prévoit un mois de Finary Premium offert au parrain pour chaque filleul inscrit avec son lien ou code et ayant synchronisé deux établissements financiers distincts. Aucun avantage systématique pour le filleul n'est confirmé par ce règlement. Les mois offerts sont soumis aux conditions d'abonnement et de facturation.",
officialUrl: 'https://help.finary.com/fr/articles/8907933-le-programme-de-parrainage',

    steps: [
      [
        'Inscris-toi avec un lien ou code Finary',
        'Le parrainage doit être enregistré au moment de la création du compte.'
      ],
      [
        'Connecte deux établissements différents',
        'Deux établissements synchronisés sont nécessaires pour valider le parrainage.'
      ],
      [
        'Débloque ton mois de Premium',
        'Le filleul bénéficie d’un mois de Premium ; le parrain reçoit également un mois offert.'
      ],
      [
        'Vérifie l’application de la récompense',
        'Pour un abonnement Web existant, le mois offert peut prendre la forme d’une réduction. Les abonnements via les stores sont soumis à des restrictions.'
      ]
    ]
  }
};

for (const [slug, details] of Object.entries(
  INVESTMENT_RESEARCH_UPDATES
)) {
  const offer = REFERRAL_OFFERS[`┃${slug}`];

  if (!offer) {
    console.warn(`Fiche investissement introuvable : ${slug}`);
    continue;
  }
if (['boursobank', 'fortuneo', 'revolut'].includes(slug)) {
  continue;
}
  Object.assign(offer, {
    ...details,
    verifiedAt: '10/11/2026',
draft: slug === 'trading212'
  });
}



const CRYPTO_RESEARCH_UPDATES = {
  coinbase: {
    bonus: null,
    notice: "Le montant du bonus dépend du pays et de l'offre personnelle de parrainage. Le filleul doit créer son premier compte Coinbase avec le lien d'invitation et effectuer un achat de cryptomonnaie éligible dans les 90 jours suivant la vérification de son identité. Les achats Coinbase Advanced et Coinbase Prime sont exclus. Récompense soumise aux conditions et à l'éligibilité de chaque participant.",
officialUrl: 'https://help.coinbase.com/fr/coinbase/getting-started/getting-started-with-coinbase/new-customer-incentive/simple-referral',
    steps: [
      [
        'Inscris-toi via un lien de parrainage Coinbase',
        'Crée ton premier compte et termine la vérification d’identité.'
      ],
      [
        'Vérifie les conditions de ton invitation',
        'Le montant de la prime et le minimum d’achat sont précisés dans l’offre.'
      ],
      [
        'Effectue un achat de cryptos éligible',
        'Achat sur Coinbase classique par carte ou virement, dans les 60 jours après vérification selon le programme EEE. Coinbase Advanced et les stablecoins sont exclus.'
      ],
      [
        'Reçois ta récompense après validation',
        'Prime en cryptomonnaie selon les conditions affichées. Le parrainage exclut certaines autres offres de bienvenue.'
      ]
    ]
  },

  swissborg: {
    
bonus: '50 €',
notice: "Jusqu'à 50 € en Bitcoin pour le parrain et le filleul. Le filleul doit être un nouvel utilisateur SwissBorg, créer son compte via l'invitation, confirmer le code de parrainage et terminer le défi affiché dans l'application. Le défi varie selon le pays et la récompense proposée. Une récompense fixe ou un coupon bonus peut être disponible. Les 50 € constituent un plafond, pas un gain garanti.",
officialUrl: 'https://help.swissborg.com/hc/fr-fr/articles/360010649897-Programme-de-parrainage-SwissBorg',

    steps: [
      [
        'Inscris-toi sur SwissBorg avec un code parrain',
        'Saisis et confirme le code pendant la création du compte, puis vérifie ton identité.'
      ],
      [
        'Réalise le défi de parrainage classique',
        'Effectue un premier échange de 100 € pour débloquer la récompense standard.'
      ],
      [
        'Participe à la campagne Bitcoin de fin d’année',
        'Achète au moins 250 € de cryptos avant le 31/12/2026 pour participer à la cagnotte collective.'
      ],
      [
        'Débloque les récompenses sous conditions',
        'Jusqu’à 50 € chacun via le programme classique. La cagnotte ajoute 20 € chacun seulement si 150 parrainages qualifiés sont atteints.'
      ]
    ]
  }
};

for (const [slug, details] of Object.entries(
  CRYPTO_RESEARCH_UPDATES
)) {
  const offer = REFERRAL_OFFERS[`┃${slug}`];

  if (!offer) {
    console.warn(`Fiche crypto introuvable : ${slug}`);
    continue;
  }
if (['boursobank', 'fortuneo', 'revolut'].includes(slug)) {
  continue;
}
  Object.assign(offer, {
    ...details,
    verifiedAt: '10/11/2026',
    draft: false
  });
}




const CASHBACK_RESEARCH_UPDATES = {
  igraal: {
    
bonus: '5 €',
notice: "Un bonus de bienvenue de 5 € pour le filleul est annoncé dans les relevés récents, sous conditions d'achat éligible au cashback, mais son montant doit être confirmé sur la page d'invitation. Le parrain reçoit 3 € lorsque son filleul cumule au moins 1 € de cashback validé dans les 365 jours, ainsi que 10 % de ses cashbacks éligibles sur cette période.",
officialUrl: 'https://intercom-help.eu/fr-igraal/fr/articles/471530-quels-sont-les-avantages-lies-au-parrainage',
    draft: true,
    steps: [
      ['Vérifie le bonus de parrainage iGraal', 'Consulte les conditions affichées dans ton espace personnel avant de t’inscrire.'],
      ['Crée ton premier compte iGraal', 'Utilise une invitation éligible si un programme est disponible.'],
      ['Active un cashback chez un marchand partenaire', 'Lis les exclusions, les éventuels seuils d’achat et les conditions de suivi.'],
      ['Attends la validation de ton cashback', 'La récompense de parrainage éventuelle dépend des conditions du programme en vigueur.']
    ]
  },

 
  joko: {
    
bonus: '5 €',
notice: "Le filleul reçoit 5 € de bonus après avoir collecté 5 € de cashback éligible. Le bonus doit être collecté dans l'application. Le parrain reçoit 10 € à la validation du parrainage, puis 10 % des cashbacks éligibles du filleul pendant un an. Le filleul doit saisir le code du parrain pendant son inscription : ouvrir simplement le lien ne suffit pas. Limite de 20 parrainages par parrain hors programme Ambassadeur.",
officialUrl: 'https://support.joko.com/fr/articles/200502-comment-fonctionne-le-parrainage',

    steps: [
      ['Installe Joko et saisis ton code parrain', 'Le code doit être renseigné pendant l’inscription ; le simple téléchargement ne suffit pas.'],
      ['Active les offres de cashback Joko', 'Utilise les offres en ligne, les offres liées à une carte ou les bons d’achat éligibles.'],
      ['Collecte au moins 5 € de cashback', 'Le seuil de 5 € déclenche la validation du parrainage.'],
      ['Récupère tes 5 € de bienvenue', 'Le parrain reçoit 10 € puis 10 % du cashback éligible pendant un an. Limite habituelle de 20 filleuls.']
    ]
  }
};

for (const [slug, details] of Object.entries(
  CASHBACK_RESEARCH_UPDATES
)) {
  const offer = REFERRAL_OFFERS[`┃${slug}`];

  if (!offer) {
    console.warn(`Fiche cashback introuvable : ${slug}`);
    continue;
  }
if (['boursobank', 'fortuneo', 'revolut'].includes(slug)) {
  continue;
}


Object.assign(offer, {
  ...details,
  verifiedAt: details.verifiedAt ?? null,
  draft: details.draft ?? true
});
}



const AID_RESEARCH_UPDATES = {
  'pass-culture': {
    bonus: '150 €',
    notice: 'Crédit culturel : 50 € à 17 ans, 150 € à 18 ans et 50 € supplémentaires possibles sous conditions. Ce n’est pas une somme retirable.',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34959',
    steps: [
      ['Vérifie ton âge et ton éligibilité', 'Le dispositif individuel concerne principalement les jeunes de 17 et 18 ans.'],
      ['Crée ton compte pass Culture', 'Inscris-toi avec une pièce d’identité et les justificatifs de résidence demandés.'],
      ['Débloque ton crédit culturel', '50 € à 17 ans ou 150 € à 18 ans ; bonus de 50 € possible selon la situation.'],
      ['Réserve tes activités et achats éligibles', 'Crédit utilisable jusqu’à la veille des 21 ans, avec des restrictions selon les catégories.']
    ]
  },

  'prime-activité': {
    bonus: null,
    notice: 'Complément de revenus versé par la CAF ou la MSA. Montant variable selon les revenus et la composition du foyer.',
    officialUrl: 'https://www.caf.fr/',
    steps: [
      ['Vérifie ton droit à la prime d’activité', 'Tu dois notamment avoir au moins 18 ans, exercer une activité professionnelle et respecter les conditions de résidence.'],
      ['Effectue une simulation officielle', 'Renseigne tes revenus et ta situation familiale sur le simulateur CAF ou MSA.'],
      ['Dépose ta demande en ligne', 'Vérifie les ressources préremplies et complète les informations demandées.'],
      ['Actualise ta situation régulièrement', 'La prime est calculée selon tes ressources ; une déclaration trimestrielle reste nécessaire.']
    ]
  },

  'contrat-engagement-jeune': {
    bonus: '566,17 €/mois',
    notice: 'Allocation maximale pour certains majeurs, selon les ressources. Accompagnement intensif obligatoire.',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F32700',
    steps: [
      ['Vérifie ton éligibilité au CEJ', '16 à 25 ans, ou jusqu’à 29 ans en situation de handicap, avec des conditions de situation professionnelle.'],
      ['Contacte France Travail ou une Mission locale', 'Un conseiller étudie ton projet et les possibilités d’accompagnement.'],
      ['Signe ton contrat d’engagement', 'Participe aux activités, formations et démarches prévues dans ton parcours.'],
      ['Perçois une allocation si tu es éligible', 'Jusqu’à 566,17 € par mois pour certains majeurs ; les revenus et allocations peuvent réduire le montant.']
    ]
  },

  'rsa-jeune-actif': {
    bonus: '651,69 €/mois',
    notice: 'Montant forfaitaire de référence pour une personne seule, avant prise en compte des ressources et du logement.',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F286',
    steps: [
      ['Vérifie les conditions du RSA jeune actif', 'Pour les moins de 25 ans, il faut généralement justifier de 3 214 heures de travail sur les 3 dernières années.'],
      ['Effectue une simulation de tes droits', 'Le montant dépend de la composition du foyer, des ressources et des aides au logement.'],
      ['Dépose ta demande auprès de la CAF ou MSA', 'Prépare les justificatifs d’activité professionnelle et de ressources.'],
      ['Respecte les obligations de suivi', 'Déclaration trimestrielle, inscription à France Travail et contrat d’engagement selon les règles applicables.']
    ]
  },

  'aides-logement': {
    bonus: null,
    notice: 'APL, ALS ou ALF selon le logement, les ressources et la situation du foyer. Montant calculé individuellement.',
    officialUrl: 'https://www.caf.fr/',
    steps: [
      ['Vérifie si ton logement est éligible', 'Location, colocation, résidence étudiante ou autre logement admissible selon le dispositif.'],
      ['Simule tes droits auprès de la CAF', 'Le loyer, les ressources, la zone géographique et la composition du foyer sont pris en compte.'],
      ['Dépose ta demande d’aide au logement', 'Fournis ton bail, les informations du bailleur et les justificatifs nécessaires.'],
      ['Déclare tout changement de situation', 'Un déménagement, un changement de revenus ou de foyer peut modifier le montant.']
    ]
  },

  'aides-étudiantes': {
    bonus: '7 602 €/an',
    notice: 'Montant maximal de la bourse sur critères sociaux selon l’échelon. D’autres aides étudiantes peuvent s’ajouter.',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F32456',
    steps: [
      ['Vérifie ton éligibilité aux bourses', 'Les ressources familiales, la formation et la situation personnelle sont prises en compte.'],
      ['Constitue ton Dossier social étudiant', 'Effectue la demande auprès du CROUS dans le calendrier prévu.'],
      ['Explore les aides complémentaires', 'Aide au mérite, mobilité Parcoursup, aides d’urgence, restauration et logement selon ton profil.'],
      ['Transmets les justificatifs nécessaires', 'La décision et le montant dépendent de l’instruction du dossier et de ton échelon.']
    ]
  },

  'aide-mobili-jeune': {
    bonus: '100 €/mois',
    notice: 'De 10 à 100 € par mois, jusqu’à 1 100 € par année de formation, sur deux années maximum.',
    officialUrl: 'https://www.actionlogement.fr/l-aide-mobili-jeune',
    steps: [
      ['Vérifie ton éligibilité à MOBILI-JEUNE', 'Moins de 30 ans, contrat d’alternance éligible et conditions de salaire et de logement.'],
      ['Calcule ton reste à charge de loyer', 'L’aide tient compte du loyer et des aides au logement déjà perçues.'],
      ['Dépose ton dossier sur Action Logement', 'Transmets le contrat, les justificatifs de logement et les documents demandés.'],
      ['Déclenche les versements avec tes justificatifs', 'Le montant varie de 10 à 100 € par mois, dans la limite annuelle prévue.']
    ]
  },

  'fonds-aide-jeunes': {
    bonus: null,
    notice: 'Aide départementale destinée aux jeunes en difficulté. Montant, âge limite et critères variables selon le département.',
    officialUrl: 'https://www.service-public.gouv.fr/',
    steps: [
      ['Renseigne-toi sur le Fonds d’aide aux jeunes', 'Le dispositif est généralement destiné aux jeunes de 18 à 25 ans en difficulté.'],
      ['Contacte une Mission locale ou un service social', 'Les modalités dépendent du conseil départemental compétent.'],
      ['Présente ton besoin et tes ressources', 'Alimentation, mobilité, logement ou insertion peuvent être concernés selon le règlement local.'],
      ['Fais instruire ta demande', 'Le montant et la forme de l’aide dépendent de la décision de l’organisme compétent.']
    ]
  },

  'service-civique': {
    bonus: '619,83 €/mois',
    notice: 'Indemnité totale de référence en métropole : 504,98 € et prestation minimale de 114,85 €. Majoration sociale possible.',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F13278',
    steps: [
      ['Vérifie ton éligibilité au service civique', 'Accessible principalement de 16 à 25 ans, et jusqu’à 30 ans en situation de handicap.'],
      ['Recherche une mission d’intérêt général', 'Choisis une association ou un organisme agréé proposant une mission adaptée.'],
      ['Signe ton contrat de service civique', 'Mission de 6 à 12 mois avec une durée hebdomadaire minimale généralement fixée à 24 heures.'],
      ['Perçois ton indemnité mensuelle', '619,83 € au total en métropole, avec supplément possible de 114,95 € sous conditions sociales.']
    ]
  },

  'aides-mobilité': {
    bonus: null,
    notice: 'Aides aux déplacements, à la formation et à l’insertion. Montants variables selon l’organisme et la région.',
    officialUrl: 'https://www.francetravail.fr/',
    steps: [
      ['Identifie le motif de ton déplacement', 'Entretien, reprise d’emploi, formation ou déplacement lié aux études.'],
      ['Vérifie les aides de ton organisme', 'France Travail, région, Mission locale, établissement de formation ou employeur.'],
      ['Prépare tes justificatifs', 'Convocation, devis, billets de transport ou documents de formation selon le dispositif.'],
      ['Dépose ta demande dans les délais', 'Le remboursement ou la prise en charge dépend des critères et plafonds applicables.']
    ]
  },

  'aides-permis': {
    bonus: null,
    notice: 'Aides au financement du permis selon l’âge, le statut et le territoire. Certaines sont des prêts, pas des subventions.',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F38575',
    steps: [
      ['Identifie les dispositifs auxquels tu peux prétendre', 'Permis à un euro par jour, aides locales ou aides liées à l’insertion professionnelle.'],
      ['Vérifie les conditions de ton profil', 'Âge, revenus, statut professionnel et lieu de résidence peuvent être déterminants.'],
      ['Prépare ton devis d’auto-école', 'Les organismes peuvent demander un devis, un contrat ou des justificatifs de ressources.'],
      ['Demande le financement avant de t’engager', 'Vérifie si le dispositif est une subvention, un remboursement ou un prêt à rembourser.']
    ]
  },

  'autres-aides': {
    bonus: null,
    notice: 'Répertoire d’aides complémentaires selon la situation personnelle : santé, énergie, logement, formation et insertion.',
    officialUrl: 'https://www.mesdroitssociaux.gouv.fr/',
    steps: [
      ['Effectue un bilan de tes droits sociaux', 'Utilise le portail officiel Mes droits sociaux pour identifier les prestations possibles.'],
      ['Explore les aides nationales et locales', 'CAF, Assurance maladie, CROUS, collectivités et organismes spécialisés.'],
      ['Vérifie les conditions de chaque dispositif', 'Ressources, résidence, âge, situation professionnelle et règles de cumul.'],
      ['Dépose tes demandes auprès des organismes concernés', 'Chaque aide possède ses propres justificatifs, délais et modalités de versement.']
    ]
  }
};

for (const [slug, details] of Object.entries(AID_RESEARCH_UPDATES)) {
  const offer = REFERRAL_OFFERS[`┃${slug}`];

  if (!offer) {
    console.warn(`Fiche d’aide introuvable : ${slug}`);
    continue;
  }
  if (['boursobank', 'fortuneo', 'revolut'].includes(slug)) {
  continue;
}

  Object.assign(offer, {
    ...details,
    verifiedAt: '10/11/2026',
    draft: false
  });
}

// ==========================
// REVOLUT — CAMPAGNE NOVEMBRE 2026
// ==========================

Object.assign(REFERRAL_OFFERS['┃revolut'], {
  bonus: '60 € pour le filleul',
  verifiedAt: '10/11/2026',
  draft: false,

  notice:
    'Offre de partage de prime proposée par le parrain : ' +
    '50 € reversés au filleul après validation du parrainage, ' +
    'ou 60 € si le bonus Épargne est également obtenu. ' +
    'Ce versement est effectué par le parrain, et non par Revolut. ' +
    'Offre valable jusqu’au 17/11/2026 à 20h59 UTC, ' +
    'sous réserve des conditions de la campagne.',

  steps: [
    [
      'Inscris-toi sur Revolut avec le lien',
      'Crée ton compte et vérifie ton identité avant la date limite.'
    ],
    [
      'Ajoute de l’argent sur ton compte',
      'Effectue un approvisionnement par carte de débit ou virement bancaire.'
    ],
    [
      'Effectue 3 achats de 5 € minimum chacun',
      'Les jeux d’argent, cartes cadeaux et virements ne sont pas éligibles.'
    ],
    [
      'Commande une carte physique',
      'Ajoute-la à Apple Pay ou Google Pay. ' +
      'Une fois la prime de 100 € reçue par le parrain, ' +
      '50 € te sont reversés. Si tu ouvres également un compte Épargne ' +
      'et y déposes au moins 100 €, un bonus de 20 € peut être obtenu ' +
      'par le parrain, portant ton reversement total à 60 €.'
    ]
  ]
});



Object.assign(REFERRAL_OFFERS['┃trade-republic'], {
  bonus: '10 € en actions',
  verifiedAt: '10/11/2026',
  draft: false,
  notice: 'Le filleul reçoit un bonus de bienvenue dont le montant est précisé dans son invitation. Le parrain reçoit 10 € en actions lorsque les conditions sont remplies.',
  steps: [
    [
      'Accepte ton invitation Trade Republic',
      'Inscris-toi en utilisant notre lien de parrainage.'
    ],
    [
      'Ouvre et vérifie ton compte',
      'Finalise ton inscription et la vérification de ton identité.'
    ],
    [
      'Verse 100 € et réalise 3 investissements',
      'Ces deux conditions doivent être remplies dans les 21 premiers jours.'
    ],
    [
      'Reçois ton bonus de bienvenue',
      'Le montant de ta récompense est indiqué dans ton invitation. Le parrain reçoit 10 € en actions.'
    ]
  ]
});


Object.assign(REFERRAL_OFFERS['┃finary'], {
  bonus: '1 mois de Finary Premium',
  referralCode: null,
  verifiedAt: '10/11/2026',
  draft: false,
  notice: 'Le filleul reçoit 1 mois de Finary Premium après inscription et synchronisation de 2 comptes. Le parrain bénéficie d’une prolongation de 1 mois de son abonnement, sous réserve d’éligibilité. Les abonnements souscrits via iOS ou Android ne sont pas éligibles aux mois gratuits.',
  steps: [
    [
      'Accepte ton invitation Finary',
      'Inscris-toi en utilisant notre lien de parrainage.'
    ],
    [
      'Crée ton compte gratuitement',
      'Termine ton inscription sur Finary.'
    ],
    [
      'Synchronise 2 comptes',
      'Connecte deux comptes financiers pour remplir les conditions du parrainage.'
    ],
    [
      'Profite de 1 mois de Premium offert',
      'Découvre les fonctionnalités Premium, notamment les analyses et les synchronisations illimitées.'
    ]
  ]
});


Object.assign(REFERRAL_OFFERS['┃coinbase'], {
  bonus: '20 € en bitcoin offerts',
  verifiedAt: '10/11/2026',
  draft: false,
  notice: 'Offre réservée aux nouveaux clients Coinbase résidant en France. Première transaction éligible de 20 € minimum. Le filleul et le parrain reçoivent chacun 20 € en BTC, sous réserve des conditions de Coinbase. Récompense annoncée environ 48 h après la transaction. Maximum 10 parrainages récompensés. Les cryptomonnaies présentent un risque de perte en capital.',
  steps: [
    [
      'Accepte ton invitation Coinbase',
      'Inscris-toi via notre lien de parrainage personnel.'
    ],
    [
      'Crée et vérifie ton compte',
      'Termine la vérification de ton identité. Offre réservée aux nouveaux clients résidant en France.'
    ],
    [
      'Effectue une transaction de 20 € minimum',
      'Achète une cryptomonnaie éligible sur Coinbase avec un moyen de paiement accepté.'
    ],
    [
      'Reçois 20 € en bitcoin',
      'Le filleul et le parrain reçoivent chacun 20 € en BTC, généralement sous environ 48 heures selon l’offre affichée.'
    ]
  ]
});


Object.assign(REFERRAL_OFFERS['┃swissborg'], {
  bonus: "Jusqu'à 50 € en BTC",
  referralCode: null,
  verifiedAt: '10/11/2026',
  draft: false,
  notice: "Le parrain et le filleul peuvent recevoir chacun jusqu'à 50 € en BTC après un échange éligible de 100 € minimum. Montant variable, non garanti. Une campagne supplémentaire de 20 € chacun est proposée jusqu'au 31/12/2026 après 250 € d'achats éligibles, uniquement si la cagnotte collective atteint 150 parrainages qualifiés. Les crypto-actifs présentent un risque de perte en capital.",
  steps: [
    [
      'Accepte ton invitation SwissBorg',
      'Inscris-toi via notre lien et confirme le code de parrainage.'
    ],
    [
      'Crée et vérifie ton compte',
      "Termine l'inscription et la vérification de ton identité."
    ],
    [
      'Échange au moins 100 €',
      "Effectue un échange éligible de 100 € minimum, ou l'équivalent dans une devise acceptée."
    ],
    [
      'Débloque ta récompense en BTC',
      "Le parrain et le filleul reçoivent chacun un coupon bonus pouvant atteindre 50 € en bitcoin."
    ]
  ]
});


Object.assign(REFERRAL_OFFERS['┃igraal'], {
  bonus: '11 € offerts au filleul',
  verifiedAt: '11/11/2026',
  draft: false,
  notice: "Le filleul reçoit 11 € de bonus après inscription via le lien de parrainage et validation d'un achat éligible de 8,33 € minimum dans les 90 jours. Le parrain reçoit 11 € après validation de 1 € de cashback cumulé par le filleul, ainsi que 10 % du cashback de ce dernier pendant 365 jours. Offre soumise aux conditions iGraal.",
  steps: [
    [
      'Accepte ton invitation iGraal',
      'Inscris-toi gratuitement via notre lien de parrainage.'
    ],
    [
      'Effectue un achat chez un partenaire',
      "Réalise un achat éligible d'au moins 8,33 € dans les 90 jours suivant ton inscription."
    ],
    [
      'Cumule 1 € de cashback validé',
      'Attends la validation de ton cashback pour remplir les conditions de parrainage.'
    ],
    [
      'Débloque tes 11 € de bienvenue',
      'Profite de ton bonus de parrainage selon les conditions iGraal.'
    ]
  ]
});


Object.assign(REFERRAL_OFFERS['┃joko'], {
  bonus: '5 € offerts au filleul',
  referralCode: null,
  verifiedAt: '11/11/2026',
  draft: false,
  notice: "Le code de parrainage doit être saisi lors de l'inscription.",
  steps: [
    [
      'Télécharge Joko avec notre lien',
      "Ouvre le lien d'invitation pour installer l'application Joko."
    ],
    [
      'Inscris-toi avec le code de parrainage',
      "Saisis le code de parrainage pendant l'inscription et vérifie ton adresse e-mail."
    ],
    [
      'Cumule 5 € de cashback',
      "Effectue des achats éligibles et cumule 5 € de cashback dans les 90 jours. Les bonus ne sont pas comptabilisés."
    ],
    [
      'Récupère tes 5 € de bonus',
      "Une fois les conditions validées, collecte ta récompense dans l'application Joko."
    ]
  ]
});


Object.assign(REFERRAL_OFFERS['┃pass-culture'], {
  bonus: 'Jusqu’à 200 € de crédit culturel',
  verifiedAt: '11/11/2026',
  draft: false,
  notice: "Dispositif public gratuit, sans parrainage. Offres gratuites à 15-16 ans, 50 € à 17 ans et 150 € à 18 ans. Bonus supplémentaire de 50 € sous conditions. Les crédits sont cumulables et utilisables jusqu'à la veille des 21 ans. Activation du crédit dans les délais d'âge requis.",
  steps: [
    [
      'Vérifie ton éligibilité',
      "Tu dois notamment respecter les conditions d'âge et de résidence en France."
    ],
    [
      'Inscris-toi sur pass Culture',
      "Crée ton compte sur l'application ou le site officiel."
    ],
    [
      'Active ton crédit culturel',
      "Vérifie ton identité et débloque le crédit correspondant à ton âge."
    ],
    [
      'Réserve tes activités culturelles',
      "Utilise ton crédit pour des livres, des concerts, des séances de cinéma et d'autres offres éligibles."
    ]
  ]
});


/* ============================================================
   CATÉGORIE AIDES — 12 FICHES OFFICIELLES
   Vérification : 11/11/2026
   Aucun lien personnel, aucune commission, aucun parrainage
   ============================================================ */

const PUBLIC_AID_UPDATES = {

  // 01 — PASS CULTURE
  '┃pass-culture': {
    bonus: '200 €',
    officialUrl: 'https://pass.culture.fr/',
    notice: "Dispositif public gratuit, sans parrainage. Crédit de 50 € à 17 ans et de 150 € à 18 ans. Un bonus de 50 € peut porter le crédit de 18 ans à 200 €, sous conditions de ressources ou de handicap. Les montants ne sont pas garantis à tous les bénéficiaires. Conditions d'âge, de résidence et d'activation applicables.",
    steps: [
      [
        "Vérifie ton âge et ta résidence",
        "Consulte les critères d'accès au pass Culture."
      ],
      [
        "Crée ton compte",
        "Télécharge l'application officielle et inscris-toi."
      ],
      [
        "Vérifie ton identité",
        "Active le crédit correspondant à ton âge si tu es éligible."
      ],
      [
        "Réserve tes offres culturelles",
        "Profite des livres, concerts, spectacles, cinémas et autres activités éligibles."
      ]
    ]
  },

  // 02 — PRIME D'ACTIVITÉ
  '┃prime-activité': {
    bonus: 'Complément de revenus',
    officialUrl: 'https://www.caf.fr/',
    notice: "Aide versée par la CAF ou la MSA aux travailleurs éligibles de 18 ans ou plus. Le montant dépend des revenus, de la composition du foyer et de la situation personnelle. Les étudiants et apprentis sont soumis à des conditions spécifiques. Déclaration trimestrielle des ressources nécessaire.",
    steps: [
      [
        "Vérifie ton éligibilité",
        "Tu dois notamment avoir au moins 18 ans et exercer une activité professionnelle."
      ],
      [
        "Simule tes droits",
        "Utilise le simulateur de prime d'activité de la CAF ou de la MSA."
      ],
      [
        "Dépose ta demande",
        "Renseigne ta situation familiale, professionnelle et tes ressources."
      ],
      [
        "Actualise tes ressources",
        "Effectue les déclarations trimestrielles nécessaires au maintien de tes droits."
      ]
    ]
  },

  // 03 — CONTRAT D'ENGAGEMENT JEUNE
  '┃contrat-engagement-jeune': {
    bonus: '566,17 €/mois',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F32700',
    notice: "Allocation du Contrat d'engagement jeune (CEJ) : jusqu'à 566,17 € par mois pour un majeur fiscalement autonome ou rattaché à un foyer non imposable. Le montant dépend de l'âge, des ressources et de la situation fiscale. Le dispositif s'adresse aux jeunes de 16 à 25 ans, ou jusqu'à 29 ans en situation de handicap, sous conditions. Un engagement dans un parcours d'accompagnement est obligatoire.",
    steps: [
      [
        "Vérifie les conditions",
        "Consulte les critères d'âge, de formation et de situation professionnelle."
      ],
      [
        "Contacte un conseiller",
        "Adresse-toi à France Travail ou à ta Mission locale."
      ],
      [
        "Construis ton parcours",
        "Définis un programme personnalisé d'accompagnement vers l'emploi."
      ],
      [
        "Participe aux activités",
        "Respecte les engagements du parcours pour bénéficier de l'accompagnement et, si éligible, de l'allocation."
      ]
    ]
  },

  // 04 — RSA JEUNE ACTIF
  '┃rsa-jeune-actif': {
    bonus: 'Revenu minimum sous conditions',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F286',
    notice: "Le RSA jeune actif concerne certains jeunes de moins de 25 ans. Sauf exception, notamment pour les parents isolés, il faut justifier d'au moins 3 214 heures de travail au cours des 3 dernières années. Le montant dépend des ressources et du foyer. Les bénéficiaires sont soumis à des obligations d'accompagnement.",
    steps: [
      [
        "Vérifie ton activité passée",
        "Contrôle tes périodes travaillées et les exceptions éventuelles."
      ],
      [
        "Estime tes droits",
        "Utilise le simulateur RSA de la CAF ou de la MSA."
      ],
      [
        "Dépose ta demande",
        "Transmets les justificatifs de ressources et d'activité nécessaires."
      ],
      [
        "Respecte ton accompagnement",
        "Effectue tes déclarations et participe aux actions prévues par ton contrat d'engagement."
      ]
    ]
  },

  // 05 — AIDES AU LOGEMENT
  '┃aides-logement': {
    bonus: 'Réduction du loyer variable',
    officialUrl: 'https://www.caf.fr/',
    notice: "Les aides personnelles au logement comprennent l'APL, l'ALF et l'ALS. Elles ne sont pas cumulables entre elles. Leur attribution et leur montant dépendent notamment du logement, des ressources et de la composition du foyer. Certaines conditions particulières s'appliquent aux étudiants.",
    steps: [
      [
        "Vérifie ton logement",
        "Contrôle les conditions liées à ta location et à ta résidence."
      ],
      [
        "Simule ton aide",
        "Utilise le simulateur logement de la CAF ou de la MSA."
      ],
      [
        "Dépose ta demande",
        "Renseigne ton bail, ton loyer et tes ressources."
      ],
      [
        "Suis ton dossier",
        "Consulte les versements et déclare tout changement de situation."
      ]
    ]
  },

  // 06 — AIDES ÉTUDIANTES
  '┃aides-étudiantes': {
    bonus: '7 602 €/an',
    officialUrl: 'https://www.etudiant.gouv.fr/', 
notice: "Bourse CROUS sur critères sociaux : jusqu'à 6 335 € pour l'année universitaire 2026-2027 sur 10 mois, ou 7 602 € avec maintien pendant les grandes vacances pour les étudiants éligibles à l'échelon 7. Le montant dépend des ressources familiales, de la situation et de l'échelon attribué. Les autres aides étudiantes ont leurs propres conditions.",
    steps: [
      [
        "Identifie les aides disponibles",
        "Consulte les dispositifs proposés par le CROUS et les organismes compétents."
      ],
      [
        "Vérifie les critères",
        "Prends en compte tes ressources, ton cursus et ta situation familiale."
      ],
      [
        "Constitue ton dossier",
        "Complète ton Dossier social étudiant lorsque celui-ci est requis."
      ],
      [
        "Suis tes demandes",
        "Consulte les notifications et fournis les justificatifs complémentaires."
      ]
    ]
  },

  // 07 — MOBILI-JEUNE
  '┃aide-mobili-jeune': {
    bonus: '100 €/mois',
    officialUrl: 'https://www.actionlogement.fr/l-aide-mobili-jeune',
    notice: "Aide Action Logement destinée principalement aux alternants de moins de 30 ans du secteur privé non agricole, sous conditions de salaire et de logement. Montant de 10 à 100 € par mois, plafonné à 1 100 € par année de formation sur 11 mensualités. Calcul après déduction des aides au logement.",
    steps: [
      [
        "Vérifie ton alternance",
        "Contrôle ton âge, ton contrat, ton salaire et les conditions de mobilité."
      ],
      [
        "Vérifie ton logement",
        "Renseigne ton loyer et les aides au logement déjà perçues."
      ],
      [
        "Dépose ta demande",
        "Crée ton espace Action Logement et fournis les justificatifs."
      ],
      [
        "Transmets tes justificatifs",
        "Dépose tes quittances et bulletins de salaire pour obtenir les versements."
      ]
    ]
  },

  // 08 — FONDS D'AIDE AUX JEUNES
  '┃fonds-aide-jeunes': {
    bonus: '1 000 €',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F13609',
    notice: "Le Fonds d'aide aux jeunes (FAJ) accompagne les jeunes de 18 à 25 ans en difficulté. Le portail Mes aides de France Travail présente un montant pouvant atteindre 1 000 €. Ce plafond est indicatif : les montants, conditions et décisions d'attribution dépendent du département et du dossier. La demande s'effectue généralement avec un référent social ou une Mission locale.",
    steps: [
      [
        "Vérifie ton éligibilité",
        "Renseigne-toi sur les conditions du FAJ dans ton département."
      ],
      [
        "Contacte la Mission locale",
        "Explique ta situation et les dépenses pour lesquelles tu recherches une aide."
      ],
      [
        "Prépare les justificatifs",
        "Rassemble les documents demandés pour l'étude de ton dossier."
      ],
      [
        "Attends la décision",
        "Le montant et la forme de l'aide dépendent de l'évaluation locale."
      ]
    ]
  },

  // 09 — SERVICE CIVIQUE
  '┃service-civique': {
    bonus: '619,83 € / mois',
    officialUrl: 'https://www.service-civique.gouv.fr/',
    notice: "Le Service Civique est un engagement volontaire d'intérêt général, généralement accessible de 16 à 25 ans et jusqu'à 30 ans en situation de handicap. Une mission dure de 6 à 12 mois. Indemnisation de base totale de 619,83 € par mois, comprenant 504,98 € versés par l'État et 114,85 € apportés par l'organisme en argent ou en nature. Majoration possible sous conditions.",
    steps: [
      [
        "Recherche une mission",
        "Consulte les missions disponibles sur le site officiel du Service Civique."
      ],
      [
        "Dépose ta candidature",
        "Choisis une mission correspondant à tes intérêts et à ta disponibilité."
      ],
      [
        "Signe ton engagement",
        "Finalise ton dossier avec l'organisme d'accueil."
      ],
      [
        "Réalise ta mission",
        "Participe aux activités prévues et perçois ton indemnisation si ton dossier est validé."
      ]
    ]
  },

  // 10 — AIDES À LA MOBILITÉ
  '┃aides-mobilité': {
    bonus: '5 200 €/an',
    officialUrl: 'https://www.francetravail.fr/candidat/en-formation/les-dispositifs/jentre-en-formation---laide-au-d.html',
    notice: "Aide à la mobilité de France Travail : jusqu'à 5 200 € de remboursement sur 12 mois glissants, pour les frais éligibles de déplacement, repas et hébergement. Elle s'adresse principalement aux demandeurs d'emploi peu ou non indemnisés, sous conditions de distance et de situation. Les aides régionales et étudiantes sont distinctes et possèdent leurs propres plafonds.",
    steps: [
      [
        "Identifie ton besoin",
        "Précise s'il s'agit de transport, d'un entretien, d'une formation ou d'un déménagement."
      ],
      [
        "Recherche les dispositifs",
        "Consulte 1jeune1solution, France Travail et les aides de ta région."
      ],
      [
        "Vérifie les conditions",
        "Contrôle les plafonds, les justificatifs et les délais de demande."
      ],
      [
        "Dépose ton dossier",
        "Effectue la demande auprès de l'organisme compétent avant les dépenses si nécessaire."
      ]
    ]
  },

  // 11 — AIDES AU PERMIS
  '┃aides-permis': {
    bonus: '1 200 € de prêt à taux zéro',
    officialUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F13609',
    notice: "Le permis à 1 € par jour est un prêt à taux zéro, et non une prime gratuite, destiné sous conditions aux jeunes de 15 à 25 ans. Des aides locales et certains financements CPF peuvent également exister. Les anciennes aides nationales de 500 € pour les apprentis et de France Travail ont été supprimées en 2026.",
    steps: [
      [
        "Recherche les aides disponibles",
        "Consulte les dispositifs nationaux et ceux proposés dans ta commune ou ta région."
      ],
      [
        "Vérifie ton éligibilité",
        "Contrôle ton âge, ton projet de permis et les conditions de financement."
      ],
      [
        "Choisis une auto-école",
        "Demande un devis et vérifie les organismes partenaires du dispositif."
      ],
      [
        "Constitue ton dossier",
        "Dépose ta demande de financement auprès de l'organisme concerné."
      ]
    ]
  },

  // 12 — AUTRES AIDES
  '┃autres-aides': {
    bonus: null,
    officialUrl: 'https://www.1jeune1solution.gouv.fr/',
    notice: "Cette fiche regroupe les autres dispositifs susceptibles d'aider les jeunes : emploi, formation, santé, logement, alimentation, mobilité et accompagnement social. L'éligibilité, les montants et les démarches dépendent de chaque aide. Aucun versement n'est garanti.",
    steps: [
      [
        "Décris ta situation",
        "Précise ton âge, ton statut, tes ressources et tes besoins."
      ],
      [
        "Recherche tes droits",
        "Consulte les aides disponibles sur les plateformes officielles."
      ],
      [
        "Compare les conditions",
        "Vérifie les critères, les justificatifs et les possibilités de cumul."
      ],
      [
        "Effectue tes demandes",
        "Contacte les organismes compétents et suis l'avancement de tes dossiers."
      ]
    ]
  }

};

// Appliquer les 12 fiches aux offres existantes du catalogue.
for (const [key, update] of Object.entries(PUBLIC_AID_UPDATES)) {
  const offer = REFERRAL_OFFERS[key];

  if (!offer) {
    console.warn(`[AIDES] Offre introuvable : ${key}`);
    continue;
  }

  Object.assign(offer, {
    ...update,
    verifiedAt: '11/11/2026',
    draft: false,
    referralCode: null,
    signupUrl: null,
    url: null
  });
}

console.log('[AIDES] Configurations des 12 fiches chargées.');






const REFERRAL_EMOJI_ALIASES = {
  'trade-republic': 'traderepublic',
  'pass-culture': 'passculture',

  // Aides de l'État
  'prime-activité': 'primeactivite',
  'contrat-engagement-jeune': 'contratengagementjeune',
  'rsa-jeune-actif': 'rsajeuneactif',
  'aides-logement': 'aideslogement',
  'aides-étudiantes': 'aidesetudiantes',
  'aide-mobili-jeune': 'aidemobilijeune',
  'fonds-aide-jeunes': 'fondsaidejeunes',
  'service-civique': 'servicecivique',
  'aides-mobilité': 'aidesmobilite',
  'aides-permis': 'aidespermis',
  'autres-aides': 'autresaides'
};

function normalizeReferralEmojiName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
}

function getReferralEmoji(guild, offer) {
  const slug = offer.slug;

  const expectedName = normalizeReferralEmojiName(
    REFERRAL_EMOJI_ALIASES[slug] || slug
  );

const emoji = findAvailableEmoji(
  guild,
  e => normalizeReferralEmojiName(e.name) === expectedName
);

  if (!emoji) {
    console.warn(
      `[PARRAINAGES] Emoji introuvable : ${slug} (${expectedName})`
    );
    return '';
  }

  return `${emoji.toString()} `;
}


const REFERRAL_CONFIRMED_AMOUNTS = {
  'rsa-jeune-actif': {
    bonus: '651,69 €/mois',
    notice: 'Montant forfaitaire de référence pour une personne seule, avant déduction des ressources et du forfait logement. Conditions spécifiques aux jeunes actifs.'
  },
  'service-civique': {
    bonus: '619,83 €/mois',
    notice: 'Indemnité et prestation mensuelles de base en métropole. Une majoration est possible sous conditions sociales.'
  }
};

for (const [slug, update] of Object.entries(REFERRAL_CONFIRMED_AMOUNTS)) {
  const offer = REFERRAL_OFFERS[`┃${slug}`];
  if (!offer) continue;

  Object.assign(offer, update);
  offer.verifiedAt = '12/11/2026';
  offer.draft = false;
}




function getReferralTitle(offer) {
  const name = String(offer.title || '').trim();
  const bonus = String(offer.bonus ?? '').trim();

  if (!bonus) return name;

  const normalized = bonus.replace(/\s+/g, ' ').trim();

    if (offer.category === 'aides') {
    return `${name} — ${normalized}`;
  }

  // Conserver les précisions indispensables.
  const specialBonus =
    /réduction|remise|bon d'achat|freebets|bonusbets|ticket bonus|prêt|crédit culturel|reversés|pour le filleul|en actions|en bitcoin|en BTC/i;

  if (specialBonus.test(normalized)) {
    return `${name} — ${normalized}`;
  }

  // Ne pas transformer les avantages variables en montants.
  if (!/\d/.test(normalized)) {
    return `${name} — ${normalized}`;
  }

  // Montant simple en euros, éventuellement mensuel ou annuel.
  const match = normalized.match(
    /^(\d[\d\s\u00a0\u202f.,]*)\s*€\s*(\/\s*(?:mois|an))?$/i
  );

  if (match) {
    const amount = Number(
      match[1]
        .replace(/[\s\u00a0\u202f]/g, '')
        .replace(',', '.')
    );

    if (Number.isFinite(amount)) {
      const unit = match[2]
        ? match[2].replace(/\s/g, '').toLowerCase()
        : '';

      return `${name} — Jusqu'à ${amount.toLocaleString('fr-FR')} €${unit}`;
    }
  }

  // Préserver le libellé d'origine lorsqu'il est plus précis.
  return `${name} — ${normalized}`;
}


const REFERRAL_EDIT_FIELDS = {
  identity: {
    title: 'Titre et récompense',
    fields: [
      ['title', 'Nom de la plateforme'],
      ['bonus', 'Montant de la récompense']
    ]
  },

  information: {
    title: 'Conditions et date',
    fields: [
      ['notice', 'Conditions et informations', true],
      ['verifiedAt', 'Date de vérification']
    ]
  },

  steps: {
    title: 'Étapes du tutoriel',
    fields: [
      ['steps', 'Une étape par ligne : titre | détail', true]
    ]
  },

  links: {
    title: 'Liens et code parrain',
    fields: [
      ['url', 'Lien de parrainage'],
      ['referralCode', 'Code de parrainage'],
      ['signupUrl', 'Lien d’inscription'],
      ['officialUrl', 'Site officiel'],
      ['referralTermsUrl', 'Conditions du parrainage']
    ]
  },

  status: {
    title: 'Statut de l’offre',
    fields: [
      ['displayStatus', 'available / suspended / coming_soon / auto']
    ]
  },

  availability: {
    title: 'Disponibilités',
    fields: [
      ['remainingSlots', 'Places restantes : nombre, ∞ ou vide']
    ]
  }
};


async function getReferralEditableOffer(slug) {

  const key = `┃${slug}`;
  const baseOffer = REFERRAL_OFFERS[key];

  if (!baseOffer) return null;

  const links = await getConfigValue(
    'referralCustomLinks', {}
  );

  const codes = await getConfigValue(
    'referralCustomCodes', {}
  );

  const overrides = await getConfigValue(
    `referralOverrides_${slug}`, {}
  );

  return {
    ...baseOffer,
    url: links[key] || baseOffer.url,
    referralCode: codes[key] || baseOffer.referralCode,
    ...overrides
  };
}


function buildReferralEditor(offer) {

  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR);

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# Modification — ${offer.title}\n` +
      '-# Modifie les informations et la disponibilité de cette offre.'
    )
  );

  container.addSeparatorComponents(
    new SeparatorBuilder()
      .setSpacing(SeparatorSpacingSize.Small)
  );

  const groups = [
    ['identity', 'information'],
    ['steps', 'links'],
    ['status', 'availability']
  ];

  for (const group of groups) {

    const buttons = group
      .filter(key =>
        key !== 'availability' ||
        offer.category !== 'aides'
      )
      .map(key =>
        new ButtonBuilder()
          .setCustomId(
            `refedit_field_${key}_${offer.slug}`
          )
          .setLabel(REFERRAL_EDIT_FIELDS[key].title)
          .setStyle(ButtonStyle.Secondary)
      );

    if (buttons.length) {
      container.addActionRowComponents(
        new ActionRowBuilder()
          .addComponents(...buttons)
      );
    }
  }

  return container;
}


function buildReferralEditModal(offer, group) {

  const config = REFERRAL_EDIT_FIELDS[group];

  const modal = new ModalBuilder()
    .setCustomId(
      `refedit_save_${group}_${offer.slug}`
    )
    .setTitle(config.title);

  for (const [key, label, paragraph] of config.fields) {

    let value = offer[key];

    if (key === 'steps') {
      value = (value || [])
        .map(([title, detail]) =>
          `${title || ''} | ${detail || ''}`
        )
        .join('\n');
    }

    const input = new TextInputBuilder()
      .setCustomId(key)
      .setLabel(label)
      .setStyle(
        paragraph
          ? TextInputStyle.Paragraph
          : TextInputStyle.Short
      )
      .setRequired(key === 'title')
      .setMaxLength(paragraph ? 4000 : 500);

    if (value !== null && value !== undefined) {
      const text = String(value);

      if (text.length) {
        input.setValue(text);
      }
    }

    modal.addComponents(
      new ActionRowBuilder()
        .addComponents(input)
    );
  }

  return modal;
}


function buildReferralContainer(offer) {
  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR);

  const separator = () =>
    new SeparatorBuilder()
      .setSpacing(SeparatorSpacingSize.Small);

  const isAid = offer.category === 'aides';
  const emoji = offer.emojiText || '';

  const slots = offer.remainingSlots;

const slotGreen = '<a:status_active:1577264308415504465>';
const slotYellow = '<a:status_pause:1577264319924801617>';
const slotRed = '<a:status_red:1579535958875836496>';
const slotBlue = '<a:status_blue:1579535972117520494>';

let availabilityText = null;

if (!isAid) {

  if (slots === '∞') {

    availabilityText =
      `${slotGreen} Parrainages illimités`;

  } else if (slots === 0) {

    availabilityText =
      `${slotRed} Limite de parrainage atteinte`;

  } else if (
    Number.isInteger(slots) &&
    slots > 0
  ) {

    const indicator =
      slots <= 2 ? slotYellow : slotGreen;

    availabilityText =
      `${indicator} ${slots} place${slots > 1 ? 's' : ''} ` +
      `de parrainage disponible${slots > 1 ? 's' : ''}`;

  } else {

    availabilityText =
      `${slotBlue} Disponibilité non renseignée`;

  }
}

  const isPending =
    offer.displayStatus === 'coming_soon' ||
    offer.displayStatus === 'suspended';

  if (isPending) {
  const label =
  'L’offre est temporairement suspendue ou indisponible, réessaie plus tard !';

    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `# ${emoji}${offer.title}`
      )
    );

    container.addSeparatorComponents(separator());

    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(`-# ${label}`)
    );



    return container;
  }

  const lines = [
    `# ${emoji}${getReferralTitle(offer)}`
  ];

if (offer.draft) {
  lines.push('-# Informations non vérifiées');
}



container.addTextDisplayComponents(
  new TextDisplayBuilder().setContent(lines.join('\n'))
);

  const steps = (offer.steps || [])
    .filter(([title, detail]) => title || detail);

  if (steps.length) {
    container.addSeparatorComponents(separator());

    steps.forEach(([title, detail], index) => {
      const instruction = String(title || '').trim();
      const description = String(detail || '').trim();

      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          [
            `**${instruction}**`,
            description ? `-# ${description}` : ''
          ].filter(Boolean).join('\n')
        )
      );

      if (index < steps.length - 1) {
        container.addSeparatorComponents(separator());
      }
    });
  }

  if (!isAid && offer.referralCode) {
    container.addSeparatorComponents(separator());
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `**Code de parrainage :** \`${offer.referralCode}\``
      )
    );
  }

const footerLines = [];

if (availabilityText) {
  footerLines.push(`-# ${availabilityText}`);
}

if (offer.notice && !offer.draft) {
  footerLines.push(`-# ${offer.notice}`);
}

if (footerLines.length) {
  container.addSeparatorComponents(separator());

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      footerLines.join('\n')
    )
  );
}

  const buttons = [];

  const personalUrl = !isAid
    ? (offer.url || offer.signupUrl)
    : null;

  const mainUrl = personalUrl ||
    (isAid ? offer.officialUrl : null);

  if (mainUrl && !offer.draft) {
    buttons.push(
      new ButtonBuilder()
        .setLabel(isAid ? 'Faire ma demande' : 'Lien de parrainage')
        .setStyle(ButtonStyle.Link)
        .setURL(mainUrl)
    );
  }

  if (offer.referralTermsUrl) {
    buttons.push(
      new ButtonBuilder()
        .setLabel('Conditions du parrainage')
        .setStyle(ButtonStyle.Link)
        .setURL(offer.referralTermsUrl)
    );
  }

  
if (!isAid && offer.officialUrl && !offer.referralTermsUrl) {
  buttons.push(
    new ButtonBuilder()
      .setLabel('Conditions générales')
      .setStyle(ButtonStyle.Link)
      .setURL(offer.officialUrl)
  );
}


  buttons.push(
    new ButtonBuilder()
      .setLabel("Besoin d'aide ?")
      .setStyle(ButtonStyle.Secondary)
      .setCustomId(`open_referral_ticket_${offer.slug}`)
  );

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(...buttons)
  );

  return container;
}


const referralSyncLocks = new Map();

async function syncReferralPanels(guild, slug = null) {
  const previous = referralSyncLocks.get(guild.id) ||
    Promise.resolve();

  const syncPromise = previous
    .catch(() => {})
    .then(() => performReferralPanelSync(guild, slug));

  referralSyncLocks.set(guild.id, syncPromise);

  try {
    return await syncPromise;
  } finally {
    if (referralSyncLocks.get(guild.id) === syncPromise) {
      referralSyncLocks.delete(guild.id);
    }
  }
}

async function performReferralPanelSync(guild, slug = null) {
  const offersToSync = Object.entries(REFERRAL_OFFERS)
    .filter(([, offer]) => !slug || offer.slug === slug);

  if (!offersToSync.length) return;
  await guild.emojis.fetch().catch(error => {
  console.warn(
    '[PARRAINAGES] Impossible d’actualiser les emojis :',
    error.message
  );
});
const configKey = 'referralPanelMessages';

const filterActiveOffers = data =>
  Object.fromEntries(
    Object.entries(data || {}).filter(
      ([key]) => Object.hasOwn(REFERRAL_OFFERS, key)
    )
  );

const overrideKeys = offersToSync.map(
  ([, offer]) => `referralOverrides_${offer.slug}`
);

const [saved, rawLinks, rawCodes, overrideDocs] =
  await Promise.all([
    getConfigValue(configKey, {}),
    getConfigValue('referralCustomLinks', {}),
    getConfigValue('referralCustomCodes', {}),
    Config.find({ key: { $in: overrideKeys } }).lean()
  ]);

const messageIds = { ...saved };
const savedLinks = filterActiveOffers(rawLinks);
const savedCodes = filterActiveOffers(rawCodes);

const overridesByKey = new Map(
  overrideDocs.map(doc => [doc.key, doc.value])
);

if (Object.keys(rawLinks || {}).length !== Object.keys(savedLinks).length) {
  await setConfigValue('referralCustomLinks', savedLinks);
}

if (Object.keys(rawCodes || {}).length !== Object.keys(savedCodes).length) {
  await setConfigValue('referralCustomCodes', savedCodes);
}


  for (const [channelName, baseOffer] of offersToSync) {
    
const isAid = baseOffer.category === 'aides';


const overrides =
  overridesByKey.get(`referralOverrides_${baseOffer.slug}`) ?? {};

const offer = {
  ...baseOffer,
  draft: baseOffer.draft,
  url: isAid
    ? null
    : (savedLinks[channelName] || baseOffer.url),
  referralCode: isAid
    ? null
    : (savedCodes[channelName] || baseOffer.referralCode),
  ...overrides
};


const hasPersonalOffer = Boolean(
  offer.url || offer.referralCode
);





offer.displayStatus =
  offer.displayStatus === 'suspended'
    ? 'suspended'
    : offer.displayStatus === 'coming_soon'
      ? 'coming_soon'
      : offer.displayStatus === 'available'
        ? 'available'
        : offer.draft === true
          ? 'coming_soon'
          : !isAid && !hasPersonalOffer
            ? 'coming_soon'
            : 'available';



          offer.emojiText = getReferralEmoji(guild, offer);


    const channel = guild.channels.cache.find(
      ch => ch.name === channelName && ch.type === ChannelType.GuildText
    );

    if (!channel) {
      console.warn(`Salon de parrainage introuvable : ${channelName}`);
      continue;
    }

if (
  baseOffer.category === 'bookmakers' &&
  channel.parentId !== REFERRALS_CATEGORY_ID
) {
      console.warn(
        `Salon bookmaker hors catégorie : ${channelName}`
      );
      continue;
    }


    try {
      
const payload = {
  components: [buildReferralContainer(offer)],
  flags: MessageFlags.IsComponentsV2,
  allowedMentions: { parse: [] }
};


      let message = null;

      if (messageIds[channel.id]) {
        message = await channel.messages
          .fetch(messageIds[channel.id])
          .catch(() => null);
      }




      if (!message || message.author.id !== client.user.id) {
        const recentMessages = await channel.messages
          .fetch({ limit: 100 })
          .catch(() => null);

        if (recentMessages) {
          const hasTicketButton = (components = []) =>
            components.some(component =>
              component.customId ===
                `open_referral_ticket_${offer.slug}` ||
              hasTicketButton(component.components || [])
            );

   const hasOfferTitle = (components = []) =>
  components.some(component => {
    const content = component.content || '';

    const title = content
      .split('\n')[0]
      .replace(/<a?:\w+:\d+>/g, '')
      .replace(/^#+\s*/, '')
      .trim();

    return title === offer.title ||
      hasOfferTitle(component.components || []);
  });

message = recentMessages.find(msg =>
  msg.author.id === client.user.id &&
  msg.flags.has(MessageFlags.IsComponentsV2) &&
  (
    hasTicketButton(msg.components) ||
    hasOfferTitle(msg.components)
  )
) || null;
        }
      }


      if (message && message.author.id === client.user.id) {
        
await message.edit({
  components: payload.components,
  attachments: [],
  allowedMentions: payload.allowedMentions
});

      } else {
        message = await channel.send(payload);
      }

      if (messageIds[channel.id] !== message.id) {
        messageIds[channel.id] = message.id;
        await setConfigValue(configKey, messageIds);
      }

      console.log(`✅ Fiche synchronisée : ${channelName}`);
    } catch (error) {
      console.error(`❌ Erreur fiche ${channelName}:`, error);
    }
  }
}


function buildFeedbackContainer(content) {
  const icons = {
    '✅': '<a:status_active:1577264308415504465>',
    '❌': '<a:status_red:1579535958875836496>',
    '⛔': '<a:status_red:1579535958875836496>',
    '⚠️': '<a:status_pause:1577264319924801617>',
    '⏳': '<a:status_pause:1577264319924801617>',
    '🔄': '<a:status_blue:1579535972117520494>'
  };

  const text = String(content).replace(
    /^(✅|❌|⛔|⚠️|⏳|🔄)\s*/,
    (_, icon) => icons[icon] + ' '
  );

  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        text.split('\n').map(line =>
          line && !line.startsWith('-# ')
            ? '-# ' + line
            : line
        ).join('\n')
      )
    );
}

function simpleReply(interaction, content) {
  return interaction.reply({
    components: [buildFeedbackContainer(content)],
    allowedMentions: { parse: [] },
    flags:
      MessageFlags.Ephemeral |
      MessageFlags.IsComponentsV2
  });
}

function simpleEditReply(interaction, content) {
  return interaction.editReply({
    content: null,
    components: [buildFeedbackContainer(content)],
    allowedMentions: { parse: [] },
    flags: MessageFlags.IsComponentsV2
  });
}




// Charger uniquement les joueurs visibles : les stats restent indépendantes du cache,
// mais les rôles de rang doivent être récupérés depuis Discord.
async function fetchLeaderboardPageMembers(guild, sorted, page = 0) {
  if (!guild) return;
  const ids = sorted.slice(Math.max(0, page) * 10, (Math.max(0, page) + 1) * 10)
    .map(([id]) => id);
  await Promise.all(ids.map(async id => {
    if (guild.members.cache.has(id)) return;
await guild.members.fetch(id).catch(err => {
  // Membre introuvable sur le serveur : aucune alerte nécessaire.
  if (err.code === 10007) return;

  // Conserver les autres erreurs pour le diagnostic.
  console.warn(`⚠️ Rang indisponible pour ${id} : ${err.message}`);
});
  }));
}

// ── Embed Leaderboard ──
const PP_CASHPRIZE_EMOJI =
  '<:Cashprize:1469100224289968242>';

  async function resolvePPCashprizeEmoji(guild, value) {
  const input = String(value ?? '').trim();

  if (!input) return PP_CASHPRIZE_EMOJI;

  const id = /^\d{17,20}$/.test(input)
    ? input
    : input.match(/^<a?:[a-zA-Z0-9_]+:(\d{17,20})>$/)?.[1];

  if (!id) return null;

  if (id === '1469100224289968242') {
    return PP_CASHPRIZE_EMOJI;
  }

  let emoji = findAvailableEmoji(
    guild,
    item => item.id === id
  );

  if (!emoji) {
    await Promise.allSettled([
      guild.emojis.fetch(),
      guild.client.application.emojis.fetch()
    ]);

    emoji = findAvailableEmoji(
      guild,
      item => item.id === id
    );
  }

  if (!emoji || emoji.available === false) return null;

  return `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>`;
}

function formatPPCashprizeInput(emoji, prize) {
  const id = String(emoji || '')
    .match(/:(\d{17,20})>$/)?.[1] || '';

  const text = String(prize || '');

  return id ? `${id} | ${text}` : text;
}

async function parsePPCashprizeInput(
  guild,
  value,
  fallbackEmoji = ''
) {
  const input = String(value || '').trim();
  const separator = input.indexOf('|');

  const emojiInput = separator === -1
    ? ''
    : input.slice(0, separator).trim();

  const prize = separator === -1
    ? input
    : input.slice(separator + 1).trim();

  const emoji = emojiInput
    ? await resolvePPCashprizeEmoji(guild, emojiInput)
    : fallbackEmoji;

  if (emoji === null || prize.length > 80) {
    return null;
  }

  return { emoji, prize };
}

function formatPPCashprize(value) {
  const cleaned = String(value ?? '').trim();

  return cleaned
    ? escapeMarkdown(cleaned)
        .replace(/@/g, '＠')
        .replace(/</g, '＜')
        .replace(/>/g, '＞')
    : 'À définir';
}

// Count validated matches once per game (not the sum of player appearances).
// The journal stores UTC ISO strings; the leaderboard rolls over at Paris midnight.
function getPPMonthStartIso(monthKey) {
  const utcMidnight = new Date(`${monthKey}-01T00:00:00.000Z`);
  const offset = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Paris',
    timeZoneName: 'longOffset'
  }).formatToParts(utcMidnight).find(part => part.type === 'timeZoneName').value;
  return new Date(`${monthKey}-01T00:00:00${offset === 'GMT' ? '+00:00' : offset.slice(3)}`).toISOString();
}

function getPPMonthRange(now = new Date()) {
  const monthKey = getParisMonthKey(now);
  const [year, month] = monthKey.split('-').map(Number);
  const nextMonthKey = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7);
  return { $gte: getPPMonthStartIso(monthKey), $lt: getPPMonthStartIso(nextMonthKey) };
}

async function getPPMonthMatchCount(now = new Date()) {
  return Config.countDocuments({
    key: /^matchPointsApplied_/,
    'value.appliedAt': getPPMonthRange(now)
  });
}

async function buildLeaderboardContainer({
  sorted,
  guildMembersCache,
  playerCount,
  matchCount,
  seasonLabel = 'Saison 1',
  page = 0,
  ephemeralPagination = false
}) {

  const now = new Date();
  const cashprizes = await getConfigValue(
    `ppCashprize_${getParisMonthKey(now)}`,
    {}
  );
  if (matchCount === undefined) {
    try {
      matchCount = await getPPMonthMatchCount(now);
    } catch (error) {
      console.warn('Compteur des parties indisponible :', error.message);
      matchCount = null;
    }
  }

  const cashprizeItems = [
  {
    emoji: cashprizes.leaderboardEmoji || PP_CASHPRIZE_EMOJI,
    prize: cashprizes.leaderboard
  },
  {
    emoji: cashprizes.secondEmoji,
    prize: cashprizes.secondPrize
  },
  {
    emoji: cashprizes.thirdEmoji,
    prize: cashprizes.thirdPrize
  }
]
  .filter(({ prize }) => String(prize ?? '').trim())
  .map(({ emoji, prize }) =>
    `${emoji ? emoji + ' ' : ''}${formatPPCashprize(prize)}`
);

const cashprizeLine =
  cashprizeItems.join('\u00A0\u00A0·\u00A0\u00A0');

  const maxRR = Math.max(
  1,
  ...sorted.map(([, player]) => Math.max(0, player.rr || 0))
);
const playersPerPage = 10;
const barLength = 8;
const totalPages = Math.max(
  1,
  Math.ceil(sorted.length / playersPerPage)
);

page = Math.max(
  0,
  Math.min(page, totalPages - 1)
);

const startIndex = page * playersPerPage;

const pagePlayers = sorted.slice(
  startIndex,
  startIndex + playersPerPage
);

const lines = pagePlayers.map(([id, data], idx) => {

  const globalIndex = startIndex + idx;

  // ── BARRE RR ──
  const rawBars =
  (Math.max(0, Number(data.rr) || 0) / maxRR) * barLength;

  const filledBars = Math.max(
    0,
    Math.min(
      barLength,
      Math.round(rawBars)
    )
  );

  const bar =
    PARALLELOGRAM_FULL.repeat(filledBars) +
    PARALLELOGRAM_EMPTY.repeat(
      barLength - filledBars
    );

  // ── RANK ──
  const member =
    guildMembersCache?.get(id) || null;

  const rankEmoji =
    getRankEmojiFromMember(member);

const podiumEmojis = [
  cashprizes.leaderboardEmoji || PP_CASHPRIZE_EMOJI,
  cashprizes.secondEmoji,
  cashprizes.thirdEmoji
];

const positionDisplay =
  podiumEmojis[globalIndex] || `#${globalIndex + 1}`;

return (
  `### ${positionDisplay} ` +
  `${rankEmoji ? `${rankEmoji} ` : ''}` +
  `<@${id}>${getPPCommunityBadge(member)} ` +
  `${bar} ` +
  `**${data.rr || 0}** <:rr_gold:1497395194289455114>` +
  `\u00A0\u00A0\u00A0\u00A0\u2063`
);
});

  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)

    .addSectionComponents(
  new SectionBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `## ${EMOJIS.ORGANIZER} LEADERBOARD ${getLeaderboardMonthLabel(now)}\n` +
        `-# ᴅᴇʀɴɪᴇʀᴇ ᴍɪꜱᴇ ᴀ ᴊᴏᴜʀ : <t:${Math.floor(Date.now() / 1000)}:R>\n` +
`-# \`${playerCount}\` ᴊᴏᴜᴇᴜʀ${playerCount === 1 ? '' : 'ꜱ'} ʀᴇᴘᴀʀᴛɪ${playerCount === 1 ? '' : 'ꜱ'} ꜱᴜʀ \`${matchCount ?? '—'}\` ᴘᴀʀᴛɪᴇ${matchCount === 1 ? '' : 'ꜱ'}` +
(cashprizeLine
  ? `\n-# ${cashprizeItems.length === 1 ? 'ᴄᴀꜱʜᴘʀɪᴢᴇ' : 'ᴄᴀꜱʜᴘʀɪᴢᴇꜱ'} : ${cashprizeLine}`
  : '')

      )
    )
    .setThumbnailAccessory(
  new ThumbnailBuilder()
    .setURL('attachment://leaderboard-icon.png')
)
)

    .addSeparatorComponents(
  new SeparatorBuilder()
    .setSpacing(SeparatorSpacingSize.Large)
);

  if (!lines.length) {
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        '-# Aucun joueur classé ce mois-ci.'
      )
    );
  }

  for (let i = 0; i < lines.length; i++) {
  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(lines[i])
  );

  // Séparateur uniquement entre les joueurs
  if (i < lines.length - 1) {
  container.addSeparatorComponents(
    new SeparatorBuilder()
      .setSpacing(SeparatorSpacingSize.Large)
  );
}
}

container.addSeparatorComponents(
  new SeparatorBuilder()
    .setSpacing(SeparatorSpacingSize.Large)
);

const paginationRow = new ActionRowBuilder().addComponents(

  new ButtonBuilder()
    .setCustomId(
      ephemeralPagination
        ? `leaderboard_page_${page - 1}`
        : 'leaderboard_public_previous'
    )
    .setEmoji({ id: EMOJIS.LEADERBOARD_NEXT_ID })
    .setStyle(ButtonStyle.Secondary)
    .setDisabled(page <= 0),

  new ButtonBuilder()
    .setCustomId(
      ephemeralPagination
        ? `leaderboard_page_${page + 1}`
        : 'leaderboard_public_next'
    )
    .setEmoji({ id: EMOJIS.LEADERBOARD_PREVIOUS_ID })
    .setStyle(ButtonStyle.Secondary)
    .setDisabled(page >= totalPages - 1)

);

if (!ephemeralPagination) {
  paginationRow.addComponents(
new ButtonBuilder()
  .setCustomId('leaderboard_clips')
  .setEmoji({ id: '1493378552941252788' })
  .setLabel('Clips du mois')
  .setStyle(ButtonStyle.Secondary)
  );
}

container.addActionRowComponents(paginationRow);

  return container;
}

async function buildClipsLeaderboardContainer(guild) {
  const monthKey =
    getParisMonthKey();

  const monthLabel =
    getParisMonthLabel();

    const smallMonthLabel =
  toSmallCaps(monthLabel);

  const clips =
    await Clip.find({
      guildId: guild.id,
      monthKey
    }).lean();

    const participantCount =
  new Set(
    clips.map(
      clip => clip.authorId
    )
  ).size;


  const sortedClips =
    clips
      .sort(
        (a, b) =>
          (b.likes?.length || 0) -
          (a.likes?.length || 0)
      )
      .slice(0, 10);

  const lines = sortedClips.map(
  (clip, index) => {

    const position =
      index === 0
? EMOJIS.CLIP_OF_MONTH
        : `#${index + 1}`;

    const likes =
      clip.likes?.length || 0;

    const clipUrl =
      `https://discord.com/channels/` +
      `${clip.guildId}/` +
      `${clip.channelId}/` +
      `${clip.messageId}`;

    const isPhoto =
      clip.mediaType?.startsWith('image/');

    const mediaLabel =
      isPhoto
        ? 'Voir la photo'
        : 'Voir le clip';

    return (
  `### ${position} <@${clip.authorId}>  ` +
  `${EMOJIS.LIKE} **${likes} like${likes > 1 ? 's' : ''}**  ` +
  `[${mediaLabel} ↗](${clipUrl})`
);
  }
);
const headerSection =
  new SectionBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `## ${EMOJIS.ORGANIZER} CLIPS DU MOIS ${smallMonthLabel}\n` +
        `-# ᴅᴇʀɴɪᴇʀᴇ ᴍɪꜱᴇ ᴀ ᴊᴏᴜʀ : <t:${Math.floor(Date.now() / 1000)}:R>\n` +
        `-# ᴊᴏᴜᴇᴜʀꜱ ᴘᴀʀᴛɪᴄɪᴘᴀɴᴛꜱ : \`${participantCount}\``
      )
    )
    .setThumbnailAccessory(
      new ThumbnailBuilder()
        .setURL(
          'attachment://leaderboard-icon.png'
        )
    );
const container =
  new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)
    .addSectionComponents(headerSection)

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setSpacing(SeparatorSpacingSize.Large)
    );

if (!lines.length) {

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      '-# Aucun clip ou photo enregistré ce mois-ci'
    )
  );

} else {

  for (let i = 0; i < lines.length; i++) {

    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        lines[i]
      )
    );

    if (i < lines.length - 1) {
      container.addSeparatorComponents(
        new SeparatorBuilder()
          .setSpacing(
            SeparatorSpacingSize.Large
          )
      );
    }
  }
}

return container;
}

// ===== Commandes contextuelles =====
// ===== Commandes contextuelles =====
const commands = [
  {
    name: 'Modifier la fiche',
    type: 3,
    default_member_permissions: '0'
  },
  {
    name: 'Gérer le classement',
    type: 3,
    default_member_permissions:
      PermissionFlagsBits.Administrator.toString()
  },
  {
    name: 'Configurer le cashprize',
    type: 3,
    default_member_permissions:
      PermissionFlagsBits.Administrator.toString()
  },
  {
    name: 'Rééquilibrer',
    type: 3,
    default_member_permissions: '0'
  }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands })
  .then(() => console.log('✅ Slash commands enregistrées'))
  .catch(console.error);



async function syncServerTagRole(userId, user = null) {
  try {
    const guild = client.guilds.cache.get(SERVER_TAG_GUILD_ID);
    if (!guild) return;

    const member =
      guild.members.cache.get(userId) ||
      await guild.members.fetch(userId).catch(() => null);

    if (!member) return;

    const freshUser =
      user ||
      await client.users.fetch(userId, { force: true }).catch(() => null);

    if (!freshUser) return;

    const pg = freshUser.primaryGuild;

    const hasServerTag =
      pg?.identityEnabled === true &&
      pg?.identityGuildId === SERVER_TAG_GUILD_ID;

    const hasRole = member.roles.cache.has(SERVER_TAG_ROLE_ID);

if (hasServerTag && !hasRole) {
  await member.roles.add(
    SERVER_TAG_ROLE_ID,
    'Tag serveur actif'
  );

  const avatar = await getPermanentAvatar(member.user);

  const tagEnabledContainer = new ContainerBuilder()
    .setAccentColor(0x242429)
    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${EMOJIS.SERVER_TAG} TAG DU SERVEUR ACTIVÉ\n` +
            `-# **${member.user.tag}** (<@${member.id}>)\n` +
            `-# Représente désormais notre communauté avec le **tag du serveur**`
          )
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder().setURL(
            avatar.url
          )
        )
    );

  await sendActivityMessage(guild, {
    components: [tagEnabledContainer],
    ...(avatar.file ? { files: [avatar.file] } : {}),
    flags: MessageFlags.IsComponentsV2
  });
}

if (!hasServerTag && hasRole) {
  await member.roles.remove(
    SERVER_TAG_ROLE_ID,
    'Tag serveur retiré'
  );

  const avatar = await getPermanentAvatar(member.user);

  const tagRemovedContainer = new ContainerBuilder()
    .setAccentColor(0x242429)
    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${EMOJIS.TAG_ALT} TAG DU SERVEUR RETIRÉ\n` +
            `-# **${member.user.tag}** (<@${member.id}>)\n` +
            `-# N'utilise plus le **tag du serveur**`
          )
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder().setURL(
            avatar.url
          )
        )
    );

  await sendActivityMessage(guild, {
    components: [tagRemovedContainer],
    ...(avatar.file ? { files: [avatar.file] } : {}),
    flags: MessageFlags.IsComponentsV2
  });
}

  } catch (err) {
    console.error('Erreur syncServerTagRole :', err);
  }
}

async function getMonthlyAnnouncementStatus(monthKey) {
  return await getConfigValue(
    `monthlyAnnouncements_${monthKey}`,
    {
      rr: null,
      clip: null
    }
  );
}

async function markMonthlyAnnouncementSent(
  monthKey,
  category,
  message
) {
  const key = `monthlyAnnouncements_${monthKey}`;

  await Config.updateOne(
    { key },
    {
      $set: {
        [`value.${category}`]: {
          messageId: message.id,
          channelId: message.channelId,
          sentAt: new Date().toISOString()
        }
      }
    },
    { upsert: true }
  );
}


async function saveMonthlySnapshot(guild, monthKey) {

    const activeMonth =
    (await getConfigValue('leaderboardData', {})).monthKey;

  if (!activeMonth || activeMonth !== monthKey) {
    throw new Error(
      `Snapshot refusé : période active ${activeMonth || 'inconnue'}, ` +
      `période demandée ${monthKey}`
    );
  }
  const key = `monthlySnapshot_${monthKey}`;

  const existing = await getConfigValue(key, null);

  // Ne jamais écraser une sauvegarde déjà figée.
  if (existing) return existing;

const [players, clips] = await Promise.all([
  Points.find({}).lean(),
  Clip.find({
    guildId: guild.id,
    monthKey
  }).lean()
]);

  const snapshot = {
    monthKey,
    guildId: guild.id,
    createdAt: new Date().toISOString(),

    players: players.map(p => ({
      userId: p.userId,
      rr: p.rr ?? 0,
      games: p.games ?? 0,
      wins: p.wins ?? 0,
      timeouts: p.timeouts ?? 0
    })),

    clips: clips.map(c => ({
      clipId: String(c._id),
      authorId: c.authorId,
      guildId: c.guildId,
      channelId: c.channelId,
      messageId: c.messageId,
      mediaType: c.mediaType,
      likes: c.likes ?? []
    }))
  };

  if (
  !Array.isArray(snapshot.players) ||
  !Array.isArray(snapshot.clips)
) {
  throw new Error(
    `Snapshot mensuel invalide : ${monthKey}`
  );
}

  // Création sans écrasement, même si deux appels arrivent ensemble.
  await Config.updateOne(
    { key },
    {
      $setOnInsert: {
        key,
        value: snapshot
      }
    },
    { upsert: true }
  );

  console.log(`💾 Snapshot mensuel enregistré : ${monthKey}`);

  return await getConfigValue(key);
}

let monthlyWinnersRunning = false;

async function getPendingMonthlyClosure(leaderboardData = null) {
  if (!leaderboardData) {
    leaderboardData = await getConfigValue('leaderboardData', {});
  }

  const currentMonth = getParisMonthKey();

  if (!leaderboardData.monthKey) {
    return null;
  }

  if (leaderboardData.monthKey >= currentMonth) {
    return null;
  }

  const lastAnnouncement =
    await getConfigValue(
      'monthlyWinnersLastAnnouncement',
      null
    );

  if (lastAnnouncement === leaderboardData.monthKey) {
    return null;
  }

  return {
    monthKey: leaderboardData.monthKey,
    currentMonth
  };
}

async function announceMonthlyWinners(
  guild,
  forcedMonthKey = null
) {
  if (monthlyWinnersRunning) return;
  try {
    const now = new Date();

    // Heure française, DST automatiquement gérée
    const parisParts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Paris',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    })
      .formatToParts(now)
      .reduce((acc, part) => {
        if (part.type !== 'literal') {
          acc[part.type] = part.value;
        }
        return acc;
      }, {});

    const year = Number(parisParts.year);
    const month = Number(parisParts.month);
    const day = Number(parisParts.day);
    const hour = Number(parisParts.hour);
    const minute = Number(parisParts.minute);

    // Dernier jour du mois
    const lastDayOfMonth =
      new Date(Date.UTC(year, month, 0)).getUTCDate();

    // Fenêtre d'annonce : dernière minute du dernier jour du mois
if (
  day === lastDayOfMonth &&
  hour === 23 &&
  minute === 59
) {
  console.log(
    `🏆 Fenêtre de clôture mensuelle atteinte : ${year}-${String(month).padStart(2, '0')}`
  );
}

    if (!forcedMonthKey && (
      day !== lastDayOfMonth ||
      hour !== 23 ||
      minute !== 59
    )) {
      return;
    }

    monthlyWinnersRunning = true;

    const monthKey = forcedMonthKey ||
      `${year}-${String(month).padStart(2, '0')}`;

    // Sécurité : empêche une double annonce
    const lastAnnouncement =
      await getConfigValue('monthlyWinnersLastAnnouncement', null);

      const leaderboardData =
  await getConfigValue('leaderboardData', {});

if (
  leaderboardData.monthKey &&
  leaderboardData.monthKey !== monthKey
) {
  console.warn(
    `⚠️ Annonce refusée : classement ${leaderboardData.monthKey}, ` +
    `période attendue ${monthKey}`
  );
  return;
}

    if (lastAnnouncement === monthKey) {
      return;
    }

        const monthlySnapshot =
      await saveMonthlySnapshot(guild, monthKey);

    if (!monthlySnapshot) {
      throw new Error(
        `Snapshot mensuel introuvable : ${monthKey}`
      );
    }

        const announcementStatus =
      await getMonthlyAnnouncementStatus(monthKey);


    // ==============================
    // LEADERBOARD
    // ==============================

const pointsData = Object.fromEntries(
  monthlySnapshot.players.map(player => [
    player.userId,
    {
      rr: player.rr,
      games: player.games,
      wins: player.wins,
      timeouts: player.timeouts
    }
  ])
);

const sorted = sortLeaderboardPlayers(pointsData);

    const leaderboardWinner =
  sorted.find(([, player]) =>
    (player.rr ?? 0) > 0 &&
    (player.games ?? 0) > 0
  ) || null;

      if (!leaderboardWinner) {
      console.log(
        `ℹ️ Aucun joueur éligible au titre RR pour ${monthKey}`
      );
    }

    // ==============================
// CLIP DU MOIS
// ==============================

const monthlyClips =
  monthlySnapshot.clips;

const clipWinner =
  monthlyClips
    .filter(
      clip =>
        guild.members.cache.has(clip.authorId) &&
        (clip.likes?.length || 0) > 0
    )
    .sort(
      (a, b) =>
        (b.likes?.length || 0) -
        (a.likes?.length || 0)
    )[0] || null;

  

    const [seasonYear, seasonMonth] =
      monthKey.split('-').map(Number);

    const monthLabel = new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris',
      month: 'long',
      year: 'numeric'
    }).format(
      new Date(Date.UTC(seasonYear, seasonMonth - 1, 15))
    );

    // ==============================
    // MESSAGE TOP LEADERBOARD
    // ==============================

    if (leaderboardWinner && !announcementStatus.rr) {
      const [winnerId, winnerData] = leaderboardWinner;

      const winnerMember =
  guild.members.cache.get(winnerId) ||
  await guild.members.fetch(winnerId).catch(() => null);

const winnerUser =
  winnerMember?.user ||
  await client.users.fetch(winnerId).catch(() => null);

        const winnerAvatar = winnerUser
  ? await getPermanentAvatar(winnerUser)
  : null;
  

        const seasonLabel =
  monthLabel.charAt(0).toUpperCase() +
  monthLabel.slice(1);

await saveSeasonChampion({
  seasonKey: monthKey,
  seasonLabel,
  userId: winnerId
});

if (
  winnerMember &&
  !winnerMember.roles.cache.has(WINNER_ROLE_ID)
) {
  await winnerMember.roles.add(
    WINNER_ROLE_ID,
    `Vainqueur — ${seasonLabel}`
  ).catch(() => {});
}

      const games = winnerData.games || 0;
      const wins = winnerData.wins || 0;

      const winrate = games
        ? Math.round((wins / games) * 100)
        : 0;

      const leaderboardWinnerContainer =
        new ContainerBuilder()
          .setAccentColor(EMBED_COLOR)

          .addSectionComponents(
            new SectionBuilder()
              .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                  `## ${BADGES.TOP1} VAINQUEUR DU MOIS\n` +
`-# **${winnerUser?.tag || 'Utilisateur inconnu'}** (<@${winnerId}>)\n` +
`-# Termine la saison à la **1re place** avec **${winnerData.rr || 0}${EMOJIS.TEAM}**`
                )
              )

              .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    winnerAvatar?.url ||
    guild.iconURL({
      size: 256
    })
  )
)
          );

      const leaderboardWinnerMessage = await sendValorantActivityMessage(guild, {
  components: [leaderboardWinnerContainer],
  ...(winnerAvatar?.file ? { files: [winnerAvatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});


if (!leaderboardWinnerMessage) {
  throw new Error('Impossible d’envoyer l’annonce du vainqueur mensuel');
}

await markMonthlyAnnouncementSent(
  monthKey,
  'rr',
  leaderboardWinnerMessage
);

    }

// ==============================
// MESSAGE CLIP DU MOIS
// ==============================

if (clipWinner && !announcementStatus.clip) {

  const clipMember =
    guild.members.cache.get(
      clipWinner.authorId
    );

  const clipAvatar =
    clipMember
      ? await getPermanentAvatar(
          clipMember.user
        )
      : null;

  const likes =
    clipWinner.likes?.length || 0;

  const isImage =
    clipWinner.mediaType?.startsWith(
      'image/'
    );

  const mediaType =
    isImage
      ? 'IMAGE'
      : 'CLIP';

  const mediaUrl =
    `https://discord.com/channels/` +
    `${clipWinner.guildId}/` +
    `${clipWinner.channelId}/` +
    `${clipWinner.messageId}`;

  const clipWinnerContainer =
    new ContainerBuilder()
      .setAccentColor(EMBED_COLOR)

      .addSectionComponents(
        new SectionBuilder()

          .addTextDisplayComponents(
            new TextDisplayBuilder()
              .setContent(
                `## ${EMOJIS.CLIP_OF_MONTH} ${mediaType} DU MOIS\n` +
                `-# **${clipMember?.user.tag || 'Utilisateur inconnu'}** (<@${clipWinner.authorId}>)\n` +
                `-# Termine le mois avec **${likes} like${likes > 1 ? 's' : ''}**`
              )
          )

          .setThumbnailAccessory(
            new ThumbnailBuilder()
              .setURL(
                clipAvatar?.url ||
                guild.iconURL({
                  size: 256
                })
              )
          )
      )

      .addActionRowComponents(
        new ActionRowBuilder()
          .addComponents(
            new ButtonBuilder()
              .setLabel(
                isImage
                  ? 'Voir la photo'
                  : 'Voir le clip'
              )
              .setStyle(
                ButtonStyle.Link
              )
              .setURL(
                mediaUrl
              )
          )
      );

const clipWinnerMessage =
    await sendValorantActivityMessage(
      guild,
      {
        components: [
          clipWinnerContainer
        ],

        ...(clipAvatar?.file
          ? {
              files: [
                clipAvatar.file
              ]
            }
          : {}),

        flags:
          MessageFlags.IsComponentsV2
      }
    );

  if (!clipWinnerMessage) {
    throw new Error(
      'Impossible d’envoyer l’annonce du clip du mois'
    );
  }

    await markMonthlyAnnouncementSent(
    monthKey,
    'clip',
    clipWinnerMessage
  );



    }
if (!leaderboardWinner && !clipWinner) {
  console.log(
    `ℹ️ Aucun gagnant éligible pour ${monthKey} — clôture autorisée`
  );
}
    const finalStatus =
      await getMonthlyAnnouncementStatus(monthKey);

const allSent =
  (!leaderboardWinner || !!finalStatus.rr) &&
  (!clipWinner || !!finalStatus.clip);

    if (!allSent) {
      console.warn(
        `⚠️ Annonces incomplètes pour ${monthKey}. ` +
        'Une nouvelle tentative sera nécessaire.'
      );
      return;
    }

    await setConfigValue(
      'monthlyWinnersLastAnnouncement',
      monthKey
    );

    console.log(
      `🏆 Gagnants mensuels annoncés pour ${monthKey}`
    );

  } catch (err) {
  console.error(
    'Erreur annonce gagnants mensuels :',
    err
  );
} finally {
  monthlyWinnersRunning = false;
}
}

async function migrateExistingPPPlayers(guild) {
  const migrationKey = `ppRoleMigrationV1_${guild.id}`;

  if (await getConfigValue(migrationKey, false)) return;

  const role = await guild.roles.fetch(ROLE_VALORANT);

  if (!role) {
    throw new Error('Rôle Section VALORANT introuvable.');
  }

  const riotUsers = await RiotUser.find({}).lean();
  const members = await guild.members.fetch();

  let migrated = 0;
  let errors = 0;

  for (const riotUser of riotUsers) {
    const member = members.get(riotUser.userId);

    if (!member || member.user.bot) continue;
if (!member.roles.cache.has(ROLE_VERIFIE)) continue;
if (!riotUser.pseudo?.trim()) continue;
    if (!getMemberRankKey(member)) continue;
if (member.roles.cache.has(ROLE_VALORANT)) continue;

    try {
   await member.roles.add(
  ROLE_VALORANT,
  'Migration des anciens joueurs VALORANT'
);

      migrated++;
    } catch (err) {
      errors++;

      console.error(
        `❌ Migration PP impossible pour ${member.id} :`,
        err.message
      );
    }
  }

  if (errors === 0) {
    await setConfigValue(migrationKey, true);
  }

  console.log(
    `✅ Migration PP : ${migrated} joueurs migrés, ${errors} erreurs`
  );
}

client.once(Events.ClientReady, async () => {

  const colors = {
    reset: '\x1b[0m', bright: '\x1b[1m', red: '\x1b[31m', green: '\x1b[32m',
    yellow: '\x1b[33m', blue: '\x1b[34m', magenta: '\x1b[35m', cyan: '\x1b[36m'
  };

  console.log(`${colors.cyan}${colors.bright}=== BOOMBOT — VERSION 3.0.0 (Dev by Jegouzão) ===${colors.reset}`);

  const guild = client.guilds.cache.get(process.env.GUILD_ID);
  if (!guild) return;

  try {
  
await initMongo();
dotWidgetService.start();

try {
  await restoreBpmVoicePanels(guild);
} catch (error) {
  console.error(
    '[VOCAUX] Restauration :',
    error
  );
}

try {
  await migrateExistingPPPlayers(guild);
} catch (err) {
  console.error('❌ Migration des joueurs PP :', err);
}


try {
  await testTmdbConnection();
await publishLetterboxdPanel(guild);
await restoreLetterboxdVoices(guild);
} catch (error) {
  console.error(
    '❌ Initialisation Letterboxd :',
    error.message
  );
}
try {
  await initializeBPMSpaces(guild);
await publishPersonalizationPanel(guild);
} catch (error) {
  console.error(
    '❌ Initialisation personnalisation :',
    error.message
  );
}

try {
  await publishMusicPanel(guild);
} catch (error) {
  console.error(
    '❌ Initialisation espace musical :',
    error.message
  );
}

try {
  await publishPromoPanel(guild);
} catch (error) {
  console.error(
    '❌ Initialisation Promocode Tracker :',
    error.message
  );
}



try {
  await publishWatchPublicPanel(guild);
  console.log('✅ Surveillance — Panneau synchronisé');
} catch (error) {
  console.error(
    '❌ Initialisation du panneau de surveillance :',
    error.message
  );
}

await watchCleanupMissingChannels();

await cleanupOldWatchManagementPanels();

startWatchScheduler();


const storedGames = await getAllGames();

await guild.channels.fetch();

gamesData.games = storedGames.filter(game => {
  const channelIds = [
    game.waitingVC,
    game.attVC,
    game.defVC
  ].filter(Boolean);

  return channelIds.some(id => {
    const channel = guild.channels.cache.get(id);

    return (
      channel &&
      channel.isVoiceBased() &&
      channel.id !== SERVER.WAITING_ROOM_ID
    );
  });
});

console.log(
  `[PP] ${storedGames.length - gamesData.games.length} anciennes parties ignorées.`
);

console.log(
  `[PP] ${gamesData.games.length} parties actives restaurées.`
);
  console.log(`✅ ${gamesData.games.length} parties chargées depuis MongoDB`);
} catch (err) {
  console.error('❌ Impossible de démarrer MongoDB :', err);
  return;
}

for (const game of gamesData.games) {
  if (game.attackers?.length || game.defenders?.length) {
    continue;
  }

  const prep = guild.channels.cache.get(game.waitingVC);

  if (!prep) continue;

  game.players = [...new Set(game.players || [])]
    .filter(id => prep.members.has(id))
    .filter(id => isEligiblePPMember(prep.members.get(id)));

  game.changeMapVotes = (game.changeMapVotes || [])
    .filter(id => game.players.includes(id));

  await saveGame(game);

  scheduleRegistrationUpdate(guild, game);
}
ppReadyGuilds.add(guild.id);
await dispatchPPWaitingQueue(guild).catch(error =>
  
  console.error('❌ Restauration file FIFO :', error)
);

try {
  const pendingClosure = await getPendingMonthlyClosure();

  if (pendingClosure) {
    console.warn(
      `⚠️ Clôture mensuelle en attente : ` +
      `${pendingClosure.monthKey} → ${pendingClosure.currentMonth}`
    );

await announceMonthlyWinners(
  guild,
  pendingClosure.monthKey
);

await checkMonthlyLeaderboardRollover(guild);

  }
} catch (err) {
  console.error(
    '❌ Vérification de clôture impossible :',
    err
  );
}



    const guildInvites = await guild.invites.fetch().catch(err => {
  console.error('❌ Initialisation des invitations impossible :', err);
  return null;
});

const allInvites = new Map();

if (!guildInvites) {
  console.warn(
    '⚠️ Cache invitations non initialisé : attribution suspendue.'
  );
}

if (guildInvites) {
  guildInvites.forEach(inv => {
    allInvites.set(inv.code, {
      code: inv.code,
      inviter: inv.inviter || null,
      uses: inv.uses ?? 0,
      maxAge: inv.maxAge,
      temporary: inv.temporary
    });
  });
}


  if (guildInvites) {
  invitesCache.set(guild.id, allInvites);
} else {
  invitesCache.delete(guild.id);
}


const initialVanityUses = await fetchVanityUses(guild);

if (initialVanityUses !== null) {
  vanityCache.set(guild.id, initialVanityUses);

  console.log(
    `Lien public initialisé : ${initialVanityUses} utilisations`
  );
} else {
  vanityCache.delete(guild.id);
}


  console.log(`${colors.green}✅ Invites initialisées en cache (y compris temporaires)${colors.reset}`);
  console.log(`${colors.green}✅ ${colors.bright}${client.user.tag}${colors.reset}${colors.green} est maintenant en ligne !${colors.reset}`);
  console.log(`${colors.blue}✅ Connecté sur le serveur: ${colors.bright}${guild.name}${colors.reset}`);
  console.log(`${colors.blue}✅ ${colors.bright}${guild.memberCount}${colors.reset}${colors.blue} membres${colors.reset}`);

  let lastMemberCount = null;

const updateBureauPresence = () => {
  const guild = client.guilds.cache.get(process.env.GUILD_ID);
  if (!guild) return;

  const memberCount = guild.memberCount;

  if (memberCount === lastMemberCount) return;

  client.user.setPresence({
    activities: [{
      name: `${memberCount.toLocaleString('fr-FR')} citoyens enregistrés`,
      type: 1,
      url: 'https://www.twitch.tv/jegouzao'
    }],
    status: 'online'
  });

  lastMemberCount = memberCount;
};

updateBureauPresence();

setInterval(updateBureauPresence, 1000);
  console.log(`${colors.magenta}✅ Statut du bot défini${colors.reset}`);

  try {
    let staffRole = guild.roles.cache.find(r => r.name === 'Administrateur');
    if (!staffRole) {
      staffRole = await guild.roles.create({
        name: 'Administrateur',
        color: 0xFF4655,
        permissions: [
          PermissionsBitField.Flags.ManageMessages,
          PermissionsBitField.Flags.ManageChannels,
          PermissionsBitField.Flags.KickMembers,
          PermissionsBitField.Flags.BanMembers,
          PermissionsBitField.Flags.ModerateMembers
        ],
        reason: 'Création automatique du rôle Administrateur pour le système de tickets'
      });
      console.log(`✅ Rôle Administrateur créé automatiquement`);
    }

    let ticketCategory = await guild.channels
  .fetch(SERVER.TICKET_CATEGORY_ID)
  .catch(() => null);

if (!ticketCategory || ticketCategory.type !== ChannelType.GuildCategory) {
  throw new Error('Catégorie TICKETS EN COURS introuvable ou invalide.');
}


  } catch (error) {
    console.error(`${colors.red}❌ Erreur lors de la création automatique:${colors.reset}`, error);
  }

  try {
  await client.application.fetch();
  await client.application.emojis.fetch();

  console.log('✅ Emojis d’application chargés');
} catch (error) {
  console.error(
    '❌ Chargement des emojis d’application :',
    error.message
  );
}

await syncReferralPanels(guild);

// Initialisation du classement VALORANT
if (SERVER.LEADERBOARD_CHANNEL_ID) {
  try {
    await initializeLeaderboard(guild);
  } catch (error) {
    console.error(
      '❌ Initialisation du classement :',
      error.message
    );
  }
}

await updateleaderboardEmbed();

console.log(
  `${colors.yellow}🚀 Leaderboard initialisé au démarrage${colors.reset}`
);
let monthlyCheckRunning = false;
// Vérifie régulièrement pendant la dernière minute du mois.
// Le verrou mensuel empêche toute double annonce.
setInterval(async () => {
  if (monthlyCheckRunning) return;
  monthlyCheckRunning = true;

  try {
    
const leaderboardData = await getConfigValue('leaderboardData', {});
const pendingClosure = await getPendingMonthlyClosure(leaderboardData);

if (pendingClosure) {
  await announceMonthlyWinners(
    guild,
    pendingClosure.monthKey
  );
} else {
  await announceMonthlyWinners(guild);
}

if (leaderboardData.monthKey !== getParisMonthKey()) {
  await checkMonthlyLeaderboardRollover(guild);
}

  } catch (err) {
    console.error('❌ Erreur vérification mensuelle :', err);
  } finally {
    monthlyCheckRunning = false;
  }
}, 15000);

console.log(
  `${colors.green}✅ Annonce mensuelle des gagnants activée${colors.reset}`
);
});

client.on(Events.UserUpdate, async (oldUser, newUser) => {
  await syncServerTagRole(newUser.id, newUser);
});

function sortLeaderboardPlayers(pointsData) {
  return Object.entries(pointsData)
    .filter(([, data]) => Number(data.games || 0) > 0)
    .sort(([idA, a], [idB, b]) => {

      // 1. Plus de RR
      const rrDiff = (b.rr || 0) - (a.rr || 0);
      if (rrDiff !== 0) return rrDiff;

      // 2. Meilleur winrate
      const winrateA = (a.games || 0)
        ? (a.wins || 0) / a.games
        : 0;

      const winrateB = (b.games || 0)
        ? (b.wins || 0) / b.games
        : 0;

      const winrateDiff = winrateB - winrateA;
      if (winrateDiff !== 0) return winrateDiff;

      // 3. Moins de timeouts
      const timeoutDiff =
        (a.timeouts || 0) - (b.timeouts || 0);

      if (timeoutDiff !== 0) return timeoutDiff;

      // 4. Ordre stable
      return idA.localeCompare(idB);
    });
}


async function getMonthlyRolloverState(monthKey) {
  return await getConfigValue(
    `leaderboardRollover_${monthKey}`,
    null
  );
}

async function saveMonthlyRolloverState(monthKey, state) {
  const key = `leaderboardRollover_${monthKey}`;

  await Config.updateOne(
    { key },
    {
      $set: {
        value: {
          ...state,
          monthKey,
          updatedAt: new Date().toISOString()
        }
      }
    },
    { upsert: true }
  );
}

let leaderboardRolloverRunning = false;

async function checkMonthlyLeaderboardRollover(guild) {
  if (leaderboardRolloverRunning) return;
  leaderboardRolloverRunning = true;

  try {
    const monthKey = getParisMonthKey();
    const data = await getConfigValue('leaderboardData', {});

    if (!data?.channelId || !data?.messageId) return;

    if (!data.monthKey) {
      await setConfigValue('leaderboardData', {
        ...data,
        monthKey
      });

      console.log(`📅 Leaderboard associé à ${monthKey}`);
      return;
    }

    if (data.monthKey === monthKey) return;

    if (data.monthKey > monthKey) {
      throw new Error('Mois du leaderboard situé dans le futur');
    }

    const sourceMonth = data.monthKey;

    const winnersMonth = await getConfigValue(
      'monthlyWinnersLastAnnouncement',
      null
    );

    if (winnersMonth !== sourceMonth) {
      console.warn(
        `⚠️ Rotation suspendue : gagnants de ${sourceMonth} non annoncés`
      );
      return;
    }

    const channel =
      guild.channels.cache.get(data.channelId) ||
      await guild.channels.fetch(data.channelId).catch(() => null);

    if (!channel?.isTextBased() || !channel.messages?.fetch) {
      throw new Error('Salon leaderboard inaccessible');
    }

    const backupKey = `leaderboardBackup_${sourceMonth}`;
    const marker = `rotation:${guild.id}:${sourceMonth}:${monthKey}`;
    const stateKey = `leaderboardRollover_${sourceMonth}`;

    let state = await getMonthlyRolloverState(sourceMonth);

    if (
      state &&
      (
        state.targetMonth !== monthKey ||
        (state.marker && state.marker !== marker)
      )
    ) {
      throw new Error('Rotation déjà préparée pour une autre destination');
    }

    if (state?.status === 'manual_review') {
      throw new Error('Rotation bloquée : vérification manuelle nécessaire');
    }

    
await withPointsLock(async () => {

  // 1. Sauvegarde des statistiques avant réinitialisation.
  const playersBackup = await Points.find({}).lean();


    await Config.updateOne(
      { key: backupKey },
      {
        $setOnInsert: {
          key: backupKey,
          value: {
            monthKey: sourceMonth,
            createdAt: new Date().toISOString(),
            players: playersBackup.map(p => ({
              userId: p.userId,
              rr: p.rr || 0,
              games: p.games || 0,
              wins: p.wins || 0,
              timeouts: p.timeouts || 0
            }))
          }
        }
      },
      { upsert: true }
    );

    const backup = await getConfigValue(backupKey);

    if (
      !backup ||
      backup.monthKey !== sourceMonth ||
      !Array.isArray(backup.players)
    ) {
      throw new Error('Sauvegarde mensuelle invalide');
    }


const normalizePlayers = players =>
  players
    .map(p => ({
      userId: String(p.userId),
      rr: p.rr ?? 0,
      games: p.games ?? 0,
      wins: p.wins ?? 0,
      timeouts: p.timeouts ?? 0
    }))
    .sort((a, b) => a.userId.localeCompare(b.userId));

const savedPlayers = normalizePlayers(backup.players);
const currentPlayers = normalizePlayers(playersBackup);

if (JSON.stringify(savedPlayers) !== JSON.stringify(currentPlayers)) {
  await saveMonthlyRolloverState(sourceMonth, {
    ...(state || {}),
    status: 'manual_review',
    targetMonth: monthKey,
    backupKey,
    marker,
    reason: 'backup_mismatch'
  });

  throw new Error(
    `Rotation ${sourceMonth} suspendue : ` +
    'sauvegarde différente des statistiques actuelles.'
  );
}

console.log(
  `✅ Sauvegarde ${sourceMonth} vérifiée : ` +
  `${savedPlayers.length} joueurs`
);





    // 2. Journal de rotation.
    if (!state) {
      state = {
        status: 'pending',
        targetMonth: monthKey,
        backupKey,
        previousMessageId: data.messageId,
        marker,
        channelId: channel.id
      };

      await saveMonthlyRolloverState(sourceMonth, state);
    }

    // 3. Retrouver le message Discord en cas de reprise.
    let msg = null;

    if (state.messageId) {
      msg = await channel.messages.fetch(state.messageId)
        .catch(() => null);

      if (!msg) {
        throw new Error(
          'Message de rotation enregistré mais introuvable'
        );
      }
    } else {
      const history = await channel.messages.fetch({
        limit: 100
      });

      msg = history.find(m =>
        m.author?.id === client.user.id &&
        JSON.stringify(m.components || []).includes(marker)
      ) || null;

      if (!msg && state.status !== 'pending') {
        throw new Error(
          'Publication Discord incertaine : vérification manuelle requise'
        );
      }

      if (!msg) {
        state = {
          ...state,
          status: 'sending'
        };

        await saveMonthlyRolloverState(sourceMonth, state);

        const container = await buildLeaderboardContainer({
          sorted: [],
          guildMembersCache: guild.members.cache,
          playerCount: 0,
          matchCount: 0
        });

        container.addTextDisplayComponents(
          new TextDisplayBuilder().setContent(`-# ${marker}`)
        );

        msg = await channel.send({
          components: [container],
          files: [{
            attachment: path.join(
              __dirname,
              'assets',
              'images',
              'leaderboard-icon.png'
            ),
            name: 'leaderboard-icon.png'
          }],
          flags: MessageFlags.IsComponentsV2
        });
      }

      state = {
        ...state,
        status: 'published',
        messageId: msg.id
      };

      await saveMonthlyRolloverState(sourceMonth, state);
    }

    
// 4. Transaction MongoDB : remise à zéro + nouveau mois.

const session = await mongoose.startSession();


  try {
    await session.withTransaction(async () => {

        const configDoc = await Config.findOne({
          key: 'leaderboardData'
        }).session(session);

        if (
          !configDoc ||
          configDoc.value?.monthKey !== sourceMonth ||
          configDoc.value?.messageId !== data.messageId
        ) {
          throw new Error(
            'Leaderboard modifié pendant la rotation'
          );
        }

        await Points.updateMany(
          {},
          {
            $set: {
              rr: 0,
              games: 0,
              wins: 0,
              timeouts: 0
            }
          },
          { session }
        );

        configDoc.value = {
          channelId: channel.id,
          messageId: msg.id,
          monthKey
        };

        configDoc.markModified('value');

        await configDoc.save({ session });

        await Config.updateOne(
          { key: stateKey },
          {
            $set: {
              value: {
                ...state,
                status: 'completed',
                messageId: msg.id,
                updatedAt: new Date().toISOString(),
                monthKey: sourceMonth
              }
            }
          },
          { session }
        );
      });
    
  } finally {
    await session.endSession();
  }
});

await updateleaderboardEmbed();


    console.log(
      `✅ Rotation ${sourceMonth} → ${monthKey} terminée`
    );

  } catch (err) {
    console.error(
      '❌ Rotation mensuelle suspendue :',
      err
    );
  } finally {
    leaderboardRolloverRunning = false;
  }
}

let leaderboardInitializationPromise = null;

async function initializeLeaderboard(guild) {
  if (leaderboardInitializationPromise) {
    return leaderboardInitializationPromise;
  }

  leaderboardInitializationPromise =
    performLeaderboardInitialization(guild);

  try {
    return await leaderboardInitializationPromise;
  } finally {
    leaderboardInitializationPromise = null;
  }
}

async function performLeaderboardInitialization(guild) {
  const saved = await getConfigValue(
    'leaderboardData',
    {}
  );

  // Ne pas interférer avec une clôture mensuelle en attente.
  if (
    saved.monthKey &&
    saved.monthKey !== getParisMonthKey()
  ) {
    return;
  }

  const channel = await guild.channels.fetch(
    saved.channelId || SERVER.LEADERBOARD_CHANNEL_ID
  );

  if (!channel?.isTextBased()) {
    throw new Error('Salon classement introuvable.');
  }

  if (saved.messageId && saved.channelId) {
    try {
      const existing = await channel.messages.fetch(
        saved.messageId
      );

      if (existing.author.id !== client.user.id) {
        throw new Error(
          'Le message du classement n’appartient pas à Boombot.'
        );
      }

      return;

    } catch (error) {
      // Recréer uniquement si Discord confirme
      // que le message n'existe plus.
      if (Number(error.code) !== 10008) {
        throw error;
      }
    }
  }

  const pointsData = await getAllPoints();

  const sorted = sortLeaderboardPlayers(pointsData);

  const playerCount = Object.values(pointsData)
    .filter(data => (data.games || 0) > 0)
    .length;

  await fetchLeaderboardPageMembers(
    guild,
    sorted,
    0
  );

const container = await buildLeaderboardContainer({    sorted,
    guildMembersCache: guild.members.cache,
    playerCount,
    page: 0
  });

  const message = await channel.send({
    components: [container],
    allowedMentions: { parse: [] },

    files: [{
      attachment: path.join(
        __dirname,
        'assets',
        'images',
        'leaderboard-icon.png'
      ),
      name: 'leaderboard-icon.png'
    }],

    flags: MessageFlags.IsComponentsV2
  });

  await setConfigValue('leaderboardData', {
    ...saved,
    messageId: message.id,
    channelId: channel.id,
    monthKey: saved.monthKey || getParisMonthKey()
  });

  console.log('✅ VALORANT — Classement publié ou restauré');
}

let leaderboardUpdateQueue = Promise.resolve();

function updateleaderboardEmbed() {
  const operation = leaderboardUpdateQueue
    .catch(() => {})
    .then(() => performLeaderboardUpdate());

  leaderboardUpdateQueue = operation;

  return operation;
}

async function performLeaderboardUpdate() {
  try {
    console.log('🔎 LEADERBOARD — Entrée dans la fonction');
    let leaderboardData = await getConfigValue('leaderboardData', {});

    const currentMonth = getParisMonthKey();

    if (
      leaderboardData.monthKey &&
      leaderboardData.monthKey !== currentMonth
    ) {
      console.warn(
        `⚠️ Leaderboard ${leaderboardData.monthKey} : ` +
        `actualisation suspendue, mois courant ${currentMonth}.`
      );
      return;
    }

    console.log('🔄 Update leaderboard demandé');
    console.log('Leaderboard config :', leaderboardData);

    if (!leaderboardData.messageId || !leaderboardData.channelId) {
      console.log('❌ leaderboardData incomplet');
      return;
    }

    const channel =
      client.channels.cache.get(leaderboardData.channelId) ||
      await client.channels.fetch(leaderboardData.channelId).catch(() => null);

    if (!channel) {
      console.log('❌ Salon leaderboard introuvable');
      return;
    }

    let msg;

    try {
      msg = await channel.messages.fetch(
        leaderboardData.messageId
      );
    } catch (error) {
      if (Number(error.code) !== 10008) {
        throw error;
      }

      await initializeLeaderboard(channel.guild);
      return;
    }

    if (msg.author.id !== client.user.id) {
      throw new Error('Le leaderboard n’appartient pas à Boombot.');
    }

    const pointsData = await getAllPoints();

    const guild = channel.guild;
const sorted = sortLeaderboardPlayers(pointsData);

    const playerCount = Object.entries(pointsData)
  .filter(([id, data]) =>
    (data.games || 0) > 0
  )
  .length;
console.log('🔎 LEADERBOARD — Avant récupération des membres');
    await fetchLeaderboardPageMembers(guild, sorted, 0);
    console.log('✅ LEADERBOARD ÉTAPE 1 terminée');
console.log('🔎 LEADERBOARD ÉTAPE 2 — Construction du container');
    const container = await buildLeaderboardContainer({
      sorted,
      guildMembersCache: guild.members.cache,
      playerCount,
      page: 0
    });

    if (getParisMonthKey() !== currentMonth) return;

    if (!msg.flags.has(MessageFlags.IsComponentsV2)) {
      console.warn('Leaderboard ancien format : aucune suppression automatique.');
      return;
    }

    
const leaderboardIconName = 'leaderboard-icon.png';

const existingAttachments = [...msg.attachments.values()];

const hasLeaderboardIcon = existingAttachments.some(
  file => file.name === leaderboardIconName
);

const editPayload = {
  components: [container],
  allowedMentions: {
    parse: [],
    users: sorted.slice(0, 10).map(([id]) => id)
  },
  attachments: existingAttachments.map(file => ({
    id: file.id
  }))
};

if (!hasLeaderboardIcon) {
  const iconPath = path.join(
    __dirname,
    'assets',
    'images',
    leaderboardIconName
  );

editPayload.files = [
  new AttachmentBuilder(iconPath, {
    name: leaderboardIconName
  })
];
}




await msg.edit(editPayload);

    console.log('✅ Leaderboard mis à jour');

  } catch (err) {
    console.error('❌ ERREUR UPDATE LEADERBOARD :', err);
  }
}

// ── Embed "Annonce Custom" (partie créée / inscription) ──
function buildAnnounceContainer({
  waitingVCId,
  mode,
  code,
  organisateur,
  remaining,
  votes,
  needed,
  playersText,
  mapName,
  mapImage,
  footerIcon
}) {

  const container = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)

    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
`## ${EMOJIS.ORGANIZER} PRÉPARATION${/^[A-Z0-9]{6}$/i.test(String(code || '')) ? ` \`${String(code).toUpperCase()}\`` : ''}${mapName ? ` ${mapName}` : ''}\n` +
`-# Partie organisée par **${organisateur}** - <@&${ROLE_NOTIF_PP}>\n` +
`-# \`${remaining}\` place${remaining !== 1 ? 's' : ''} restante${remaining !== 1 ? 's' : ''}` +
(remaining > 0
  ? ` - Recrute dans <#734895135019761733>`
  : '') +
`\n-# \`${votes}/${needed}\` votes pour changer la map`
          )
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder()
            .setURL(footerIcon)
        )
    )

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setSpacing(SeparatorSpacingSize.Large)
    )

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `-# En attente de participants...\n` +
        `${playersText || '-# ᴀᴜᴄᴜɴ'}`
      )
    )

.addSeparatorComponents(
  new SeparatorBuilder()
    .setSpacing(SeparatorSpacingSize.Large)
);

  if (mapImage) {
  container.addMediaGalleryComponents(
    new MediaGalleryBuilder()
      .addItems(
        new MediaGalleryItemBuilder()
          .setURL(`attachment://${mapImage}`)
      )
  );
}

  return container;
}

function getParisDayKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

async function getPPHistoricalStats(
  playerIds,
  now = new Date()
) {
  const today = getParisDayKey(now);
  const currentMonth = getParisMonthKey(now);
  const currentYear = currentMonth.slice(0, 4);

  const stats = new Map(
    playerIds.map(id => [
      id,
      {
        totalGames: 0,
        knownWins: 0,
        yearlyGames: 0,
        dailyGames: 0,
        monthlyGames: 0,
        winStreak: 0,
        lastPlayedAt: null,
        playedDays: new Set(),
        playedMonths: new Set(),
        monthlyDays: new Set()
      }
    ])
  );

  const records = await Config.find({
    key: /^matchPointsApplied_/,
    'value.players': { $in: playerIds }
  })
    .select('value')
    .lean();

  const history = records
    .map(record => record.value)
    .filter(record =>
      record &&
      Array.isArray(record.players) &&
      Number.isFinite(Date.parse(record.appliedAt)) &&
Date.parse(record.appliedAt) <= now.getTime()
    )
    .sort((a, b) =>
      Date.parse(a.appliedAt) -
      Date.parse(b.appliedAt)
    );

  for (const match of history) {
    const date = new Date(match.appliedAt);
    const matchDay = getParisDayKey(date);
    const matchMonth = getParisMonthKey(date);
    const matchYear = matchMonth.slice(0, 4);

    const results = new Map(
      (Array.isArray(match.results) ? match.results : [])
        .map(result => [result.userId, result])
    );

    for (const id of new Set(match.players)) {
      const player = stats.get(id);

      if (!player) continue;

      player.totalGames++;
      player.lastPlayedAt = date.getTime();

      player.playedDays.add(matchDay);
      player.playedMonths.add(matchMonth);

      if (matchYear === currentYear) {
        player.yearlyGames++;
      }

      if (matchMonth === currentMonth) {
        player.monthlyGames++;
        player.monthlyDays.add(matchDay);
      }

      if (matchDay === today) {
        player.dailyGames++;
      }

      const result = results.get(id);

      if (result?.isWinner === true) {
        player.knownWins++;
        player.winStreak++;
      } else {
        player.winStreak = 0;
      }
    }
  }

  return stats;
}

const PP_ANNOTATION_MEMORY = 10;
const PP_ANNOTATION_EMOJIS = {
  BOOSTER: '<:booster:1488545490189549629>',
  SERVER_TAG: '<:server_tag:1497390943928586300>',
  OG: '<:og:1544365215565619360>'
};

function getPPCommunityBadge(member) {
  if (member?.premiumSince) {
    return ` ${PP_ANNOTATION_EMOJIS.BOOSTER}`;
  }

  if (member?.roles?.cache?.has(SERVER_TAG_ROLE_ID)) {
    return ` ${PP_ANNOTATION_EMOJIS.SERVER_TAG}`;
  }

  if (member?.roles?.cache?.has(OG_ROLE_ID)) {
    return ` ${PP_ANNOTATION_EMOJIS.OG}`;
  }

  return '';
}
const PP_ANNOTATION_WEIGHTS = {
  PRIORITY: 100,
  NORMAL: 65,
  OCCASIONAL: 30,
  RARE: 10
};

const ppAnnotationQueues = new Map();

function ppOrdinal(number) {
  return number === 1 ? '1ʳᵉ' : `${number}ᵉ`;
}

function ppDayOffset(date, offset) {
  const copy = new Date(date);
  copy.setUTCDate(copy.getUTCDate() + offset);
  return getParisDayKey(copy);
}

function ppMonthName(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);

  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    month: 'long'
  }).format(
    new Date(Date.UTC(year, month - 1, 15))
  );
}

function ppWeightedSelection(candidates) {
  const total = candidates.reduce(
    (sum, candidate) => sum + candidate.weight,
    0
  );

  if (!total) return null;

  let random = Math.random() * total;

  for (const candidate of candidates) {
    random -= candidate.weight;

    if (random < 0) {
      return candidate;
    }
  }

  return candidates[candidates.length - 1] || null;
}

async function getPPPlayerAnnotations(
  guild,
  playerIds,
  game
) {
  if (!game?.id) return new Map();

  const previous =
    ppAnnotationQueues.get(guild.id) ||
    Promise.resolve();

  const operation = previous
    .catch(() => {})
    .then(() =>
      generatePPPlayerAnnotations(
        guild,
        playerIds,
        game
      )
    );

  ppAnnotationQueues.set(guild.id, operation);

  try {
    return await operation;
  } finally {
    if (
      ppAnnotationQueues.get(guild.id) === operation
    ) {
      ppAnnotationQueues.delete(guild.id);
    }
  }
}

async function generatePPPlayerAnnotations(
  guild,
  playerIds,
  game
) {
  const now = new Date();
  const monthKey = getParisMonthKey(now);
  const yearKey = monthKey.slice(0, 4);
  const today = getParisDayKey(now);

  const ids = [...new Set(playerIds)];

  const matchKey =
    `ppAnnotations_${guild.id}_${game.id}`;

  const memoryKeys = ids.map(
    id => `ppAnnotationMemory_${guild.id}_${id}`
  );

  const [
    points,
    champions,
    history,
    storedAnnotations,
    memoryDocs
  ] = await Promise.all([
    getAllPoints(),
    getSeasonChampions(),
    getPPHistoricalStats(ids),
    getConfigValue(matchKey, {}),
    Config.find({
      key: { $in: memoryKeys }
    }).lean()
  ]);

  const memories = new Map(
    memoryDocs.map(doc => [
      doc.key,
      Array.isArray(doc.value) ? doc.value : []
    ])
  );

const leaderboard = sortLeaderboardPlayers(points);

  const positions = new Map(
    leaderboard.map(([id], index) => [
      id,
      index + 1
    ])
  );

  const activityRanking = Object.entries(points)
    .filter(([, stats]) => stats.games > 0)
    .sort((a, b) =>
      b[1].games - a[1].games
    );

  const members = await Promise.all(
    ids.map(async id =>
      guild.members.cache.get(id) ||
      await guild.members.fetch(id).catch(() => null)
    )
  );

  const memberMap = new Map(
    members
      .filter(Boolean)
      .map(member => [member.id, member])
  );

  const allMembers = [...guild.members.cache.values()]
    .filter(member =>
      !member.user.bot &&
      member.joinedTimestamp
    )
    .sort((a, b) =>
      a.joinedTimestamp - b.joinedTimestamp
    );

  const completeMemberCache =
    guild.members.cache.size >= guild.memberCount;

  const oldestMembers = new Map(
    allMembers.map((member, index) => [
      member.id,
      index + 1
    ])
  );

  const oldestParticipant = members
    .filter(member => member?.joinedTimestamp)
    .sort((a, b) =>
      a.joinedTimestamp - b.joinedTimestamp
    )[0]?.id;

  const bestRankedParticipant =
    leaderboard.find(([id]) => ids.includes(id))?.[0];

  const annotations = new Map();

  const usedFamilies = new Set(
    Object.values(storedAnnotations)
      .map(annotation => annotation?.family)
      .filter(Boolean)
  );

  const orderedIds = [...ids].sort((a, b) => {
    if (a === game.creatorId) return -1;
    if (b === game.creatorId) return 1;
    return 0;
  });

  for (const id of orderedIds) {
    const member = memberMap.get(id);

    if (id === game.creatorId) {
      storedAnnotations[id] = {
        text: 'Directeur de la rencontre',
        family: 'director',
        category: 'organization'
      };

      annotations.set(
        id,
        'Directeur de la rencontre'
      );

      continue;
    }

// Conserver et normaliser l'annotation pendant toute la PP.
if (storedAnnotations[id]?.text) {
  const stored = storedAnnotations[id];

  if (stored.family === 'boost_advantage') {
    stored.text = "Dispose de l'avantage Boost de serveur";
  } else if (stored.family === 'tag_advantage') {
    stored.text = "Dispose de l'avantage Tag de serveur";
  }

stored.text = stored.text
  .replaceAll(PP_ANNOTATION_EMOJIS.BOOSTER, '')
  .replaceAll(PP_ANNOTATION_EMOJIS.SERVER_TAG, '')
  .replaceAll(PP_ANNOTATION_EMOJIS.OG, '')
  .trim();
  annotations.set(id, stored.text);

  continue;
}

    if (!member) continue;

    const candidates = [];

    function add(
      text,
      family,
      category,
      weight = PP_ANNOTATION_WEIGHTS.NORMAL,
      priority = false
    ) {

candidates.push({
  text,
  family,
  category,
  weight,
  priority
});
    }

    const W = PP_ANNOTATION_WEIGHTS;

    const stats = points[id] || {};
    const historical = history.get(id) || {};

    const games = stats.games || 0;
    const wins = stats.wins || 0;
    const rr = stats.rr || 0;

    const totalGames =
      historical.totalGames || 0;

    const dailyGames =
      historical.dailyGames || 0;

    const yearlyGames =
      historical.yearlyGames || 0;

    const winStreak =
      historical.winStreak || 0;

const position = positions.get(id) || 0;

    const titles = champions
      .filter(champion => champion.userId === id)
      .sort((a, b) =>
        b.seasonKey.localeCompare(a.seasonKey)
      );

    const yearlyTitles = titles.filter(
      title => title.seasonKey.startsWith(yearKey)
    );

    const joinedDays = member.joinedTimestamp
      ? Math.floor(
          (now.getTime() - member.joinedTimestamp) /
          86400000
        )
      : null;

    const absenceDays = historical.lastPlayedAt
      ? Math.floor(
          (now.getTime() - historical.lastPlayedAt) /
          86400000
        )
      : 0;

    // ========================================
    // INTÉGRATION
    // ========================================

    if (
      joinedDays !== null &&
      joinedDays < 7 &&
      totalGames === 0 &&
      games === 0
    ) {
      add(
        'Nouveau membre',
        'new_member',
        'integration',
        W.PRIORITY,
        true
      );
    }

    if (totalGames === 0 && games === 0) {
      add(
        'Première rencontre enregistrée',
        'first_match',
        'integration',
        W.PRIORITY,
        true
      );
    }

    if (games === 0) {
      add(
        'Première partie du mois',
        'first_month',
        'integration',
        W.PRIORITY,
        true
      );
    }

    if (
      totalGames > 0 &&
      yearlyGames === 0 &&
      games === 0
    ) {
      add(
        "Première rencontre de l'année",
        'first_year',
        'integration',
        W.PRIORITY,
        true
      );
    }

    // ========================================
    // ANCIENNETÉ
    // ========================================

    if (joinedDays !== null) {
      const years = Math.floor(
        joinedDays / 365.25
      );

      const months = Math.floor(
        joinedDays / 30.44
      );

      if (years >= 1) {
        add(
          `Membre depuis ${years} an${years > 1 ? 's' : ''}`,
          'seniority',
          'seniority',
          W.OCCASIONAL
        );
      } else if (months >= 1) {
        add(
          `Membre depuis ${months} mois`,
          'seniority',
          'seniority',
          W.OCCASIONAL
        );
      }
    }

    const oldestPosition =
      oldestMembers.get(id);

    if (
      completeMemberCache &&
      oldestPosition &&
      oldestPosition <= 10
    ) {
      add(
        oldestPosition <= 5
          ? 'Parmi les 5 plus anciens du serveur'
          : 'Parmi les 10 plus anciens du serveur',
        'oldest_members',
        'seniority',
        W.RARE
      );
    }

    if (
      ids.length >= 5 &&
      id === oldestParticipant
    ) {
      add(
        'Plus ancien membre de la rencontre',
        'oldest_participant',
        'seniority',
        W.RARE
      );
    }

    // ========================================
    // PARTICIPATION
    // ========================================

    if (games >= 4) {
      add(
        `${ppOrdinal(games + 1)} partie du mois`,
        'monthly_games',
        'activity',
        W.RARE
      );
    }

    if (dailyGames >= 2) {
      add(
        `${ppOrdinal(dailyGames + 1)} partie de la journée`,
        'daily_games',
        'activity',
        W.OCCASIONAL
      );
    }

    const monthlyDays =
      historical.monthlyDays || new Set();

    const daysThisMonth = new Set([
      ...monthlyDays,
      today
    ]).size;

    if (daysThisMonth >= 3) {
      add(
        `${daysThisMonth} jours de participation ce mois-ci`,
        'monthly_days',
        'activity'
      );
    }

    const playedDays = new Set([
      ...(historical.playedDays || []),
      today
    ]);

    let dayStreak = 0;

    while (
      playedDays.has(
        ppDayOffset(now, -dayStreak)
      )
    ) {
      dayStreak++;
    }

    if (dayStreak >= 3) {
      add(
        `Actif depuis ${dayStreak} jours consécutifs`,
        'day_streak',
        'regularity'
      );
    }

    const playedMonths = new Set([
      ...(historical.playedMonths || []),
      monthKey
    ]);

    let monthStreak = 0;
    let checkedMonth = monthKey;

    while (playedMonths.has(checkedMonth)) {
      monthStreak++;

      checkedMonth =
        getPreviousMonthKey(checkedMonth);
    }

    if (monthStreak >= 2) {
      add(
        `${monthStreak} mois consécutifs de participation`,
        'month_streak',
        'regularity'
      );
    }

    const activityPosition =
      activityRanking.findIndex(
        ([userId]) => userId === id
      ) + 1;

    if (games >= 10 && activityPosition === 1) {
      add(
        'Joueur le plus actif du mois',
        'activity_ranking',
        'activity'
      );
    } else if (
      games >= 10 &&
      activityPosition >= 2 &&
      activityPosition <= 5
    ) {
      add(
        'Parmi les 5 joueurs les plus actifs du mois',
        'activity_ranking',
        'activity'
      );
    }

    // ========================================
    // PERFORMANCES
    // ========================================

    if (games >= 10) {
      const winrate = Math.round(
        wins / games * 100
      );

      if (winrate >= 60) {
        add(
          `${winrate} % de victoires ce mois-ci`,
          'winrate',
          'performance'
        );
      }
    }

    if (winStreak >= 3) {
      add(
        `Win streak ×${winStreak}`,
        'win_streak',
        'performance',
        W.PRIORITY
      );
    }

    if (wins >= 5) {
      add(
        `${wins} victoires ce mois-ci`,
        'monthly_wins',
        'performance',
        W.RARE
      );
    }

    // ========================================
    // CLASSEMENT MENSUEL
    // ========================================

    if (position >= 1 && position <= 25) {
      add(
        `${position === 1 ? '1ᵉʳ' : `${position}ᵉ`} du classement mensuel`,
        'monthly_ranking',
        'ranking'
      );
    }

    const podiumRR = leaderboard[2]?.[1]?.rr;
    const leaderRR = leaderboard[0]?.[1]?.rr;

    if (
      position > 3 &&
      Number.isFinite(podiumRR)
    ) {
      const gap = podiumRR - rr;

      if (gap > 0 && gap <= 60) {
        add(
          `À ${gap} RR du podium`,
          'podium_gap',
          'ranking'
        );
      }
    }

    if (
      position > 1 &&
      Number.isFinite(leaderRR)
    ) {
      const gap = leaderRR - rr;

      if (gap > 0 && gap <= 90) {
        add(
          `À ${gap} RR de la première place`,
          'leader_gap',
          'ranking'
        );
      }
    }

    if (
      ids.length >= 5 &&
      id === bestRankedParticipant
    ) {
      add(
        'Mieux classé du mois parmi les joueurs',
        'best_ranked_participant',
        'ranking',
        W.OCCASIONAL
      );
    }

    // ========================================
    // PALMARÈS
    // ========================================

    for (const title of titles) {
      add(
        `Champion de ${title.seasonLabel.toLowerCase()}`,
        'champion_season',
        'titles'
      );
    }

    if (titles.length >= 2) {
      const text =
        titles.length === 2
          ? 'Double champion'
          : titles.length === 3
            ? 'Triple champion'
            : `${titles.length} titres de champion`;

      add(
        text,
        'champion_count',
        'titles'
      );
    }

    if (yearlyTitles.length >= 2) {
      add(
        yearlyTitles.length === 2
          ? 'Champion à deux reprises cette année'
          : `Champion à ${yearlyTitles.length} reprises cette année`,
        'yearly_champion',
        'titles'
      );
    }

    // ========================================
    // AVANTAGES COMMUNAUTAIRES
    // ========================================

if (member.premiumSince) {
add(
  "Dispose de l'avantage Boost de serveur",
  'boost_advantage',
  'advantages',
  W.PRIORITY
);

  const boostMonths = Math.floor(
    (
      now.getTime() -
      member.premiumSince.getTime()
    ) / (30.44 * 86400000)
  );

  if (boostMonths >= 1) {
    const duration = boostMonths >= 12
      ? `${Math.floor(boostMonths / 12)} an${boostMonths >= 24 ? 's' : ''}`
      : `${boostMonths} mois`;

    add(
      `Boost le serveur depuis ${duration}`,
      'boost_seniority',
      'advantages',
      W.OCCASIONAL
    );
  }
} else if (
  member.roles.cache.has(SERVER_TAG_ROLE_ID)
) {
add(
  "Dispose de l'avantage Tag de serveur",
  'tag_advantage',
  'advantages',
  W.PRIORITY
);
}
    // ========================================
    // RETOURS
    // ========================================

    if (absenceDays >= 7) {
      let duration;

      if (absenceDays >= 365) {
        const years = Math.floor(
          absenceDays / 365.25
        );

        duration =
          `${years} an${years > 1 ? 's' : ''}`;

      } else if (absenceDays >= 30) {
        duration =
          `${Math.floor(absenceDays / 30)} mois`;

      } else {
        duration = `${absenceDays} jours`;
      }

      add(
        `De retour après ${duration}`,
        'return',
        'return',
        W.PRIORITY,
        true
      );

      const lastMonth = getParisMonthKey(
        new Date(historical.lastPlayedAt)
      );

      if (lastMonth !== monthKey) {
        const lastYear = lastMonth.slice(0, 4);

        add(
          `Première rencontre depuis ${ppMonthName(lastMonth)}${lastYear !== yearKey ? ` ${lastYear}` : ''}`,
          'return',
          'return',
          W.PRIORITY,
          true
        );
      }

      const lastMonthNumber = Number(
        lastMonth.slice(5, 7)
      );

      if (
        lastMonthNumber >= 6 &&
        lastMonthNumber <= 8 &&
        absenceDays >= 60
      ) {
        add(
          "Première rencontre depuis l'été",
          'return',
          'return',
          W.PRIORITY,
          true
        );
      }
    }

    // ========================================
    // ROTATION INTELLIGENTE
    // ========================================

    const memoryKey =
      `ppAnnotationMemory_${guild.id}_${id}`;

    const memory = (
      memories.get(memoryKey) || []
    )
      .filter(entry => entry.gameId !== game.id)
      .slice(-PP_ANNOTATION_MEMORY);

    const recentFamilies = new Set(
      memory.map(entry => entry.family)
    );

    const recentCategories = memory
      .slice(-3)
      .map(entry => entry.category);

    // Éliminer les familles récemment affichées.
    let available = candidates.filter(
      candidate =>
        !recentFamilies.has(candidate.family)
    );

    // Assouplir progressivement la mémoire si nécessaire.
for (
  let depth = memory.length - 1;
  !available.length && depth >= 0;
  depth--
) {
  const excluded = new Set(
    (depth > 0 ? memory.slice(-depth) : [])
      .map(entry => entry.family)
  );

  available = candidates.filter(
    candidate => !excluded.has(candidate.family)
  );
}

    // Priorité au nouveau membre.
    const newMember = available.find(
      candidate => candidate.family === 'new_member'
    );

    const firstMatch = available.find(
      candidate => candidate.family === 'first_match'
    );

    const firstYear = available.find(
      candidate => candidate.family === 'first_year'
    );

    const firstMonth = available.find(
      candidate => candidate.family === 'first_month'
    );



let selected =
  newMember ||
  firstMatch ||
  firstYear ||
  firstMonth ||
  null;

    if (!selected) {
      const priorityCandidates =
        available.filter(
          candidate => candidate.priority
        );

      if (priorityCandidates.length) {
        available = priorityCandidates;
      }

      const grouped = new Map();

      for (const candidate of available) {
        if (!grouped.has(candidate.family)) {
          grouped.set(candidate.family, []);
        }

        grouped.get(candidate.family).push(candidate);
      }

      // Une famille ne gagne pas artificiellement
      // en probabilité grâce à ses synonymes.
      available = [...grouped.values()].map(group => {
        const candidate =
          group[Math.floor(Math.random() * group.length)];

        let weight = candidate.weight;

        if (
          recentCategories.includes(candidate.category)
        ) {
          weight *= 0.25;
        }

        if (usedFamilies.has(candidate.family)) {
          weight *= 0.2;
        }

        return {
          ...candidate,
          weight
        };
      });

      selected = ppWeightedSelection(available);
    }

if (!selected) {
  let fallbackText;

  if (joinedDays !== null && joinedDays >= 1) {
    const years = Math.floor(joinedDays / 365.25);
    const months = Math.floor(joinedDays / 30.44);

    if (years >= 1) {
      fallbackText =
        `Membre depuis ${years} an${years > 1 ? 's' : ''}`;
    } else if (months >= 1) {
      fallbackText = `Membre depuis ${months} mois`;
    } else {
      fallbackText =
        `Membre depuis ${joinedDays} jour${joinedDays > 1 ? 's' : ''}`;
    }

    selected = {
      text: fallbackText,
      family: 'seniority',
      category: 'seniority'
    };
  } else {
    selected = {
      text: `${ppOrdinal(games + 1)} partie du mois`,
      family: 'monthly_games',
      category: 'activity'
    };
  }
}

    storedAnnotations[id] = {
      text: selected.text,
      family: selected.family,
      category: selected.category
    };

    usedFamilies.add(selected.family);

    annotations.set(
      id,
      selected.text
    );
  }

  await setConfigValue(
    matchKey,
    storedAnnotations
  );

  return annotations;
}

function getPPRankingMovement(
  previousPosition,
  position,
  preferRanking
) {
  if (
    !Number.isInteger(position) ||
    position < 1
  ) {
    return null;
  }

  const moved = (text, family) => ({
    text,
    family,
    category: 'ranking'
  });

  // Première entrée dans le classement
  if (previousPosition === 0) {

    if (position === 1) {
      return moved(
        '1ᵉʳ du classement mensuel',
        'monthly_ranking'
      );
    }

    if (position <= 3 || preferRanking) {
      return moved(
        `Entre au classement à la ${position}ᵉ place`,
        'ranking_entry'
      );
    }

    return null;
  }

  if (
    !Number.isInteger(previousPosition) ||
    previousPosition < 1
  ) {
    return null;
  }

  const gained = previousPosition - position;

  // Nouveau premier
  if (position === 1 && previousPosition > 1) {
    return moved(
      'Nouveau leader du classement',
      'leader_entry'
    );
  }

  // Entrée dans le podium
  if (position <= 3 && previousPosition > 3) {
    return moved(
      'Intègre le podium',
      'podium_entry'
    );
  }

  // Sortie du podium
  if (position > 3 && previousPosition <= 3) {
    return moved(
      'Quitte le podium',
      'podium_exit'
    );
  }

  // Évolution à l'intérieur du podium
  if (position <= 3 && gained !== 0) {
    return moved(
      gained > 0
        ? `Monte à la ${position}ᵉ place`
        : `Recule à la ${position}ᵉ place`,
      'ranking_progress'
    );
  }

  if (!preferRanking) return null;

  if (position === 1) {
    return moved(
      'Conserve la tête du classement',
      'leader_retained'
    );
  }

  if (position <= 3) {
    return moved(
      'Reste sur le podium',
      'podium_retained'
    );
  }

  if (gained > 0) {
    return moved(
      gained === 1
        ? '1 place gagnée'
        : `${gained} places gagnées`,
      'ranking_progress'
    );
  }

  if (gained < 0) {
    const lost = Math.abs(gained);

    return moved(
      lost === 1
        ? '1 place perdue'
        : `${lost} places perdues`,
      'ranking_regression'
    );
  }

  return null;
}

async function refreshPPResultAnnotations(
  guild,
  game,
  playerIds
) {
  const matchKey =
    `ppAnnotations_${guild.id}_${game.id}`;

const [stored, matchResult] = await Promise.all([
  getConfigValue(matchKey, {}),
  getConfigValue(`matchPointsApplied_${game.id}`, null)
]);

const matchDate = Number.isFinite(
  Date.parse(matchResult?.appliedAt)
)
  ? new Date(matchResult.appliedAt)
  : new Date();

const history = await getPPHistoricalStats(
  playerIds,
  matchDate
);

const hasSnapshot = Boolean(
  matchResult?.pointsAfter &&
  matchResult?.rankingBefore &&
  matchResult?.rankingAfter
);

const points = hasSnapshot
  ? matchResult.pointsAfter
  : await getAllPoints();

  const leaderboard = sortLeaderboardPlayers(points);

  const positions = new Map(
    leaderboard.map(([id], index) => [id, index + 1])
  );

  const activityRanking = Object.entries(points)
    .filter(([, stats]) => stats.games > 0)
    .sort((a, b) => b[1].games - a[1].games);

  const podiumRR = leaderboard[2]?.[1]?.rr;
  const leaderRR = leaderboard[0]?.[1]?.rr;

  const bestParticipant = leaderboard.find(
    ([id]) => playerIds.includes(id)
  )?.[0];


const annotations = new Map();

  for (const id of new Set(playerIds)) {
const annotation = id === game.creatorId
  ? {
      text: 'Directeur de la rencontre',
      family: 'director',
      category: 'organization'
    }
  : stored[id]?.text
    ? stored[id]
    : {
        text: '',
        family: 'monthly_ranking',
        category: 'ranking'
      };

    const stats = points[id] || {};
    const historical = history.get(id) || {};

    const rr = stats.rr || 0;
    const games = stats.games || 0;
    const wins = stats.wins || 0;
const previousPosition = hasSnapshot
  ? matchResult.rankingBefore[id] || 0
  : 0;

const position = hasSnapshot
  ? matchResult.rankingAfter[id] || 0
  : positions.get(id) || 0;

    let text = annotation.text;
    let family = annotation.family;
    let category = annotation.category;

    const rankingText = position
      ? `${position === 1 ? '1ᵉʳ' : `${position}ᵉ`} du classement mensuel`
      : '';

    function useRanking() {
      text = rankingText;
      family = 'monthly_ranking';
      category = 'ranking';
    }

switch (family) {

  case 'first_match':
  case 'new_member':
    if (
      games !== 1 ||
      historical.totalGames !== 1
    ) {
      useRanking();
    }
    break;

  case 'first_month':
    if (games !== 1) {
      useRanking();
    }
    break;

  case 'first_year':
    if (historical.yearlyGames !== 1) {
      useRanking();
    }
    break;

case 'podium_gap': {
  const gap = podiumRR - rr;

  if (position >= 1 && position <= 3) {
    useRanking();

  } else if (
    position > 3 &&
    Number.isFinite(gap) &&
    gap > 0 &&
    gap <= 60
  ) {
    text = `À ${gap} RR du podium`;

  } else {
    useRanking();
  }

  break;
}

case 'leader_gap': {
  const gap = leaderRR - rr;

  if (position === 1) {
    useRanking();

  } else if (
    position > 1 &&
    Number.isFinite(gap) &&
    gap > 0 &&
    gap <= 90
  ) {
    text = `À ${gap} RR de la première place`;

  } else {
    useRanking();
  }

  break;
}

      case 'monthly_ranking':
        useRanking();
        break;

      case 'best_ranked_participant':
        if (id !== bestParticipant) {
          useRanking();
        }
        break;

      case 'winrate': {
        const winrate = games
          ? Math.round(wins / games * 100)
          : 0;

        if (games >= 10 && winrate >= 60) {
          text = `${winrate} % de victoires ce mois-ci`;
        } else {
          useRanking();
        }

        break;
      }

      case 'win_streak': {
        const streak = historical.winStreak || 0;

        if (streak >= 3) {
          text = `Win streak ×${streak}`;
        } else {
          useRanking();
        }

        break;
      }

      case 'monthly_wins':
        text = `${wins} victoires ce mois-ci`;
        break;

      case 'monthly_games':
        text = `${ppOrdinal(games)} partie du mois`;
        break;

      case 'daily_games':
        if (historical.dailyGames > 0) {
          text =
            `${ppOrdinal(historical.dailyGames)} partie de la journée`;
        }
        break;

      case 'monthly_days':
        if (historical.monthlyDays?.size) {
          text =
            `${historical.monthlyDays.size} jours de participation ce mois-ci`;
        }
        break;

      case 'activity_ranking': {
        const activityPosition =
          activityRanking.findIndex(
            ([userId]) => userId === id
          ) + 1;

        if (activityPosition === 1) {
          text = 'Joueur le plus actif du mois';

        } else if (
          activityPosition >= 2 &&
          activityPosition <= 5
        ) {
          text =
            'Parmi les 5 joueurs les plus actifs du mois';

        } else {
          useRanking();
        }

        break;
      }
    }

// Priorité aux changements majeurs du podium.
if (hasSnapshot && family !== 'director') {

  const movement = getPPRankingMovement(
    previousPosition,
    position,
    annotation.category === 'ranking'
  );

  if (movement) {
    ({ text, family, category } = movement);
  }
}

// Ne pas réutiliser un ancien événement
// lorsqu'aucune évolution n'est vérifiable.

if (
  annotation.category === 'ranking' &&
  !hasSnapshot &&
  [
    'ranking_entry',
    'leader_entry',
    'leader_retained',
    'podium_entry',
    'podium_exit',
    'podium_retained',
    'ranking_progress',
    'ranking_regression'
  ].includes(family)
) {
  useRanking();
}

    if (!text) {
      text = `${ppOrdinal(games)} partie du mois`;
      family = 'monthly_games';
      category = 'activity';
    }

    stored[id] = {
      text,
      family,
      category
    };

    annotations.set(id, text);
  }

  await setConfigValue(matchKey, stored);

  return annotations;
}

async function commitPPAnnotationHistory(
  guild,
  game,
  playerIds
) {
  const matchKey =
    `ppAnnotations_${guild.id}_${game.id}`;

  const annotations =
    await getConfigValue(matchKey, {});

  for (const id of new Set(playerIds)) {
    const annotation = annotations[id];

    const memoryKey =
      `ppAnnotationMemory_${guild.id}_${id}`;

    const stored = await getConfigValue(
      memoryKey,
      []
    );

    const memory = (
      Array.isArray(stored) ? stored : []
    ).filter(
      entry => entry.gameId !== game.id
    );

    memory.push({
      gameId: game.id,
      family: annotation?.family || null,
      category: annotation?.category || null,
      text: annotation?.text || '',
      date: new Date().toISOString()
    });

    await setConfigValue(
      memoryKey,
      memory.slice(-PP_ANNOTATION_MEMORY)
    );
  }
}

const RANK_VALUES_BY_ID = {
  [RANK_ROLES.Radiant]: 70,

  [RANK_ROLES.Immortal3]: 61,
  [RANK_ROLES.Immortal2]: 55,
  [RANK_ROLES.Immortal1]: 46,

  [RANK_ROLES.Ascendant3]: 44,
  [RANK_ROLES.Ascendant2]: 36,
  [RANK_ROLES.Ascendant1]: 32,

  [RANK_ROLES.Diamond3]: 30,
  [RANK_ROLES.Diamond2]: 29,
  [RANK_ROLES.Diamond1]: 28,

  [RANK_ROLES.Platinum3]: 27,
  [RANK_ROLES.Platinum2]: 25,
  [RANK_ROLES.Platinum1]: 23,

  [RANK_ROLES.Gold3]: 22,
  [RANK_ROLES.Gold2]: 21,
  [RANK_ROLES.Gold1]: 20,

  [RANK_ROLES.Silver3]: 19,
  [RANK_ROLES.Silver2]: 18,
  [RANK_ROLES.Silver1]: 18,

  [RANK_ROLES.Bronze3]: 17,
  [RANK_ROLES.Bronze2]: 17,
  [RANK_ROLES.Bronze1]: 16,

  [RANK_ROLES.Iron3]: 14,
  [RANK_ROLES.Iron2]: 12,
  [RANK_ROLES.Iron1]: 10
};

const PP_RANK_TOLERANCE = 2;
const PP_RIVALRY_MAX_GAP = 30;

async function getPPBalancePlayers(guild, ids) {
  let leaderboard = new Map();

  try {
    await withPointsLock(async () => {
      const month = getParisMonthKey();

      const config = await getConfigValue(
        'leaderboardData',
        {}
      );

      if (config.monthKey !== month) return;

      const sorted = sortLeaderboardPlayers(
        await getAllPoints()
      );

      if (getParisMonthKey() !== month) return;

      leaderboard = new Map(
        sorted.map(([id, data], index) => [
          id,
          {
            rr: Number(data.rr ?? 0),
            position: index + 1
          }
        ])
      );
    });

  } catch (error) {
    console.error(
      '[PP] Lecture du classement impossible :',
      error
    );
  }

  return ids.map(id => {
    const member = guild.members.cache.get(id);
    const stats = leaderboard.get(id);

    return {
      id,
      member,

      rankValue: member
        ? Math.max(
            0,
            ...member.roles.cache.map(
              role => RANK_VALUES_BY_ID[role.id] || 0
            )
          )
        : 0,

      rr: Number.isFinite(stats?.rr)
        ? stats.rr
        : null,

      position: stats?.position ?? null
    };
  });
}

function balancePPTeams(
  players,
  { previous = [], duo = [] } = {}
) {
  players = [...players].sort(
    (a, b) => b.rankValue - a.rankValue
  );

  const sum = team => team.reduce(
    (n, p) => n + p.rankValue,
    0
  );

  if (
    TEST_MODE &&
    players.length !== 10 &&
    !previous.length &&
    !duo.length
  ) {
    const attackers = [];
    const defenders = [];

    for (const p of players) {
      (
        sum(attackers) <= sum(defenders)
          ? attackers
          : defenders
      ).push(p);
    }

    return {
      attackers,
      defenders,
      diff: Math.abs(
        sum(attackers) - sum(defenders)
      )
    };
  }

  if (
    players.length !== 10 ||
    new Set(players.map(p => p.id)).size !== 10
  ) {
    throw new Error(
      'Dix joueurs distincts sont nécessaires.'
    );
  }

  const old = new Set(previous);
  const candidates = [];

  for (let mask = 0; mask < 1024; mask++) {

    const attackers = players.filter(
      (_, i) => mask & (1 << i)
    );

    if (attackers.length !== 5) continue;

    const ids = new Set(
      attackers.map(p => p.id)
    );

    // Exclure les équipes précédentes et leur inversion.
    if (
      old.size && (
        attackers.every(p => old.has(p.id)) ||
        attackers.every(p => !old.has(p.id))
      )
    ) continue;

    // Respecter les duos sélectionnés manuellement.
    if (
      duo.length === 2 &&
      ids.has(duo[0]) !== ids.has(duo[1])
    ) continue;

    const defenders = players.filter(
      p => !ids.has(p.id)
    );

    const diff = Math.abs(
      sum(attackers) - sum(defenders)
    );

    let equalTop10 = 0;
    let equalRR = 0;
    let rivalry = 0;

    // Évaluer les rivalités entre les deux équipes.
    for (const a of attackers) {
      for (const b of defenders) {

        if (a.rr == null || b.rr == null) continue;

        const gap = Math.abs(a.rr - b.rr);

        const top10 =
          a.position <= 10 &&
          b.position <= 10;

        // Priorité aux joueurs à égalité.
        if (gap === 0) {
          equalRR++;

          if (top10) {
            equalTop10++;
          }
        }

        // Plus les RR sont proches,
        // plus la confrontation est intéressante.
        if (gap <= PP_RIVALRY_MAX_GAP) {
          rivalry += (
            PP_RIVALRY_MAX_GAP + 1 - gap
          ) * (top10 ? 2 : 1);
        }
      }
    }

    candidates.push({
      attackers,
      defenders,
      diff,
      equalTop10,
      equalRR,
      rivalry
    });
  }

  if (!candidates.length) {
    throw new Error(
      'Aucun nouvel équilibrage possible.'
    );
  }

  // Déterminer le meilleur équilibre des ranks.
  const bestDiff = Math.min(
    ...candidates.map(c => c.diff)
  );

  // Ne retenir que les compositions suffisamment équilibrées.
  const eligible = candidates
    .filter(c =>
      c.diff <= bestDiff + PP_RANK_TOLERANCE
    )
    .sort((a, b) =>
      b.equalTop10 - a.equalTop10 ||
      b.equalRR - a.equalRR ||
      b.rivalry - a.rivalry ||
      a.diff - b.diff
    );

  const best = eligible[0];

  // Varier les équipes lorsque plusieurs
  // compositions sont strictement équivalentes.
  const ties = eligible.filter(c =>
    c.equalTop10 === best.equalTop10 &&
    c.equalRR === best.equalRR &&
    c.rivalry === best.rivalry &&
    c.diff === best.diff
  );

  return ties[
    Math.floor(Math.random() * ties.length)
  ];
}

function canRebalancePP(game) {
  if (
    !game?.manageMessageId ||
    game.attackers?.length !== 5 ||
    game.defenders?.length !== 5
  ) return false;

  const started = Number(
    (BigInt(game.manageMessageId) >> 22n) +
    1420070400000n
  );

  return Date.now() - started < 180_000;
}

async function rebalancePP(interaction, game, duo) {
  const guild = interaction.guild;

  const oldA = game.attackers;
  const oldB = game.defenders;

  const playerIds = [...oldA, ...oldB].map(p => p.id);

  if (
    duo.length &&
    (
      duo.length !== 2 ||
      new Set(duo).size !== 2 ||
      duo.some(id => !playerIds.includes(id))
    )
  ) {
    throw new Error('Duo invalide.');
  }

  const att = await guild.channels.fetch(game.attVC);
  const def = await guild.channels.fetch(game.defVC);

  const channel = await guild.channels.fetch(game.channelId);
  const message = await channel.messages.fetch(game.manageMessageId);

  for (const [team, vc] of [[oldA, att], [oldB, def]]) {
    for (const p of team) {
      if (
        guild.members.cache.get(p.id)?.voice.channelId !== vc.id
      ) {
        throw new Error(
          'Les dix joueurs doivent être dans leurs vocaux respectifs.'
        );
      }
    }
  }

  const balanced = balancePPTeams(
    await getPPBalancePlayers(guild, playerIds),
    {
      previous: oldA.map(p => p.id),
      duo
    }
  );

  // Conserver le container et ses informations.
  const original = message.components[0].toJSON();
  const panel = structuredClone(original);

  const teamBlocks = [
    PP_TEAM_EMOJIS.ATTACK,
    PP_TEAM_EMOJIS.DEFENSE
  ].map(emoji =>
    panel.components.find(c =>
      c.type === 10 &&
      c.content?.startsWith('-# ' + emoji)
    )
  );

  if (teamBlocks.some(c => !c)) {
    throw new Error('Affichage des équipes introuvable.');
  }

  const lines = teamBlocks.flatMap(
    c => c.content.split('\n')
  );

  const lineById = new Map(
    lines.map(line => [
      line.match(/<@(\d+)>/)?.[1],
      line
    ])
  );

  if (playerIds.some(id => !lineById.has(id))) {
    throw new Error('Affichage incomplet.');
  }

  for (const [i, team] of [
    balanced.attackers,
    balanced.defenders
  ].entries()) {

    const emoji = i === 0
      ? PP_TEAM_EMOJIS.ATTACK
      : PP_TEAM_EMOJIS.DEFENSE;

    teamBlocks[i].content = team.map(p =>
      lineById.get(p.id).replace(
        /^(-# )<a?:[^>]+>/,
        '$1' + emoji
      )
    ).join('\n');
  }

  // Sauvegarder les permissions actuelles.
  const snapshot = vc =>
    [...vc.permissionOverwrites.cache.values()].map(o => ({
      id: o.id,
      type: o.type,
      allow: o.allow.bitfield,
      deny: o.deny.bitfield
    }));

  const permsA = snapshot(att);
  const permsB = snapshot(def);

  const limitA = att.userLimit;
  const limitB = def.userLimit;

  const makePerms = (perms, team) => [
    ...perms.filter(o => !playerIds.includes(o.id)),

    ...team.map(p => ({
      id: p.id,
      type: 1,
      allow:
        PermissionFlagsBits.ViewChannel |
        PermissionFlagsBits.Connect |
        PermissionFlagsBits.Speak,
      deny: 0n
    }))
  ];

  const oldSide = new Map([
    ...oldA.map(p => [p.id, att]),
    ...oldB.map(p => [p.id, def])
  ]);

  const moved = [];
  let changed = false;

  try {
    await att.setUserLimit(0);
    await def.setUserLimit(0);

    // Actualiser les équipes avant les déplacements
    // pour préserver le système anti-espionnage.
    game.attackers = balanced.attackers.map(p => ({
      id: p.id,
      member: p.member
    }));

    game.defenders = balanced.defenders.map(p => ({
      id: p.id,
      member: p.member
    }));

    changed = true;

    await att.permissionOverwrites.set(
      makePerms(permsA, game.attackers)
    );

    await def.permissionOverwrites.set(
      makePerms(permsB, game.defenders)
    );

    for (const [team, vc] of [
      [game.attackers, att],
      [game.defenders, def]
    ]) {
      for (const p of team) {
        if (oldSide.get(p.id).id === vc.id) continue;

        const member = guild.members.cache.get(p.id);

        moved.push(p.id);

        await member.voice.setChannel(
          vc,
          'Rééquilibrage PP'
        );
      }
    }

    await saveGame(game);

    await message.edit({
      components: [panel],
      allowedMentions: { parse: [] }
    });

  } catch (error) {

    // Tentative de restauration de l'état initial.
    game.attackers = oldA;
    game.defenders = oldB;

    if (changed) {
      const restore = async fn => {
        try {
          await fn();
        } catch (e) {
          console.error(
            'Échec restauration rééquilibrage PP :',
            e
          );
        }
      };

      await restore(() =>
        att.permissionOverwrites.set(permsA)
      );

      await restore(() =>
        def.permissionOverwrites.set(permsB)
      );

      for (const id of moved.reverse()) {
        await restore(() =>
          guild.members.cache.get(id).voice.setChannel(
            oldSide.get(id)
          )
        );
      }

      await restore(() => saveGame(game));

      await restore(() => message.edit({
        components: [original],
        allowedMentions: { parse: [] }
      }));
    }

    throw error;

  } finally {
    await att.setUserLimit(limitA).catch(console.error);
    await def.setUserLimit(limitB).catch(console.error);
  }

  return balanced.diff;
}

// ── Container "Partie en cours" ──
function buildInGameContainer({
  attackersText,
  defendersText,
  mapName,
  mapImage,
  footerText
}) {
  const formatTeam = text =>
    text.split('\n')
      .map(line => `-# ${line}`)
      .join('\n');

  const timestamp = Math.floor(Date.now() / 1000);

  return new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)

    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## <a:status_red:1579535958875836496> EN COURS ${mapName}\n` +
`-# Partie lancée par **${footerText}**\n` +
`-# Placez-vous dans la bonne équipe sur le jeu !\n` +
`-# <t:${timestamp}:D> à <t:${timestamp}:t>`
          )
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder()
            .setURL(`attachment://${mapImage}`)
        )
    )

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setSpacing(SeparatorSpacingSize.Small)
    )

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        formatTeam(attackersText)
      )
    )

.addSeparatorComponents(
  new SeparatorBuilder()
    .setDivider(true)
    .setSpacing(SeparatorSpacingSize.Small)
)

    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        formatTeam(defendersText)
      )
    )

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setSpacing(SeparatorSpacingSize.Small)
    );
}

function buildPPResultButtons(guild) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel('Leaderboard')
      .setStyle(ButtonStyle.Link)
      .setURL(
        `https://discord.com/channels/${guild.id}/${SERVER.LEADERBOARD_CHANNEL_ID}`
      ),

    new ButtonBuilder()
      .setCustomId('toggle_notif_pp')
      .setLabel('Notifications')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('rank_up')
      .setLabel('RankUp')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('apply_organizer')
      .setLabel('Devenir organisateur')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('pp_relaunch')
      .setLabel('Relancer')
      .setStyle(ButtonStyle.Success)
  );
}


// ── Container "Partie terminée" ──
function buildResultContainer({
  attackers,
  defenders,
  mapName,
  mapImage,
  validatedBy,
  winningSide,
  guild,
  startedTimestamp
}) {
  const attackWon = winningSide === 'attack';

  const timestamp = Math.floor(Date.now() / 1000);

  const duration = startedTimestamp
    ? Math.max(
        0,
        Math.floor((Date.now() - startedTimestamp) / 60000)
      )
    : null;

const formatPlayers = (players, small = false) =>
  players.map(player => {
    const line =
      `${player.rankEmoji || ''} <@${player.id}>${player.communityBadge || ''}` +
      (player.annotation ? ` *${player.annotation}*` : '') +
      `${player.rrDisplay || ''}`;

    return small ? `-# ${line}` : line;
  }).join('\n') || '-# Aucun';

  return new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)

    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${EMOJIS.ORGANIZER} RÉSULTATS ${mapName}\n` +
`-# Partie validée par **${validatedBy}**\n` +
(duration !== null
  ? `-# Durée de la partie : ${duration} min\n`
  : '') +
`-# <t:${timestamp}:D> à <t:${timestamp}:t>`
          )
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder()
            .setURL(`attachment://${mapImage}`)
        )
    )

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setSpacing(SeparatorSpacingSize.Small)
    )

.addTextDisplayComponents(
  new TextDisplayBuilder().setContent(
    formatPlayers(
      attackers,
      !attackWon
    )
  )
)

.addSeparatorComponents(
  new SeparatorBuilder()
    .setDivider(true)
    .setSpacing(SeparatorSpacingSize.Small)
)

.addTextDisplayComponents(
  new TextDisplayBuilder().setContent(
    formatPlayers(
      defenders,
      attackWon
    )
  )
)

    .addSeparatorComponents(
      new SeparatorBuilder()
        .setSpacing(SeparatorSpacingSize.Small)
    )

    .addActionRowComponents(
      buildPPResultButtons(guild)
    );
}

// ===== Interaction Handler =====
client.on('interactionCreate', async (interaction) => {
  try {

    const isPPAdminContext =
      interaction.isMessageContextMenuCommand() &&
      ['Gérer le classement', 'Configurer le cashprize']
        .includes(interaction.commandName);

    if (
      isPPAdminContext ||
      interaction.customId?.startsWith('manage_') ||
      interaction.customId?.startsWith('pp_cashprize_')
    ) {
      if (
        interaction.guildId !== process.env.GUILD_ID ||
        !interaction.memberPermissions?.has(
          PermissionFlagsBits.Administrator
        )
      ) {
        return simpleReply(
          interaction,
          'Commande réservée aux administrateurs.'
        );
      }
    }

    if (isPPAdminContext) {
      const data = await getConfigValue(
        'leaderboardData',
        {}
      );

      const month = getParisMonthKey();

      if (
        interaction.targetMessage.author.id !== client.user.id ||
        interaction.targetMessage.id !== data.messageId ||
        interaction.channelId !== data.channelId ||
        data.monthKey !== month
      ) {
        return simpleReply(
          interaction,
          'Sélectionne le classement mensuel actuel.'
        );
      }

      if (
        interaction.commandName === 'Gérer le classement'
      ) {
        return interaction.reply({
          components: [
            new ContainerBuilder()
              .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                  `## ${BADGES.ORGANIZER} GESTION DU CLASSEMENT\n` +
                  '-# Sélectionne le joueur à gérer.'
                )
              )
              .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                  new UserSelectMenuBuilder()
                    .setCustomId('manage_select_player')
                    .setPlaceholder('Sélectionner un joueur')
                    .setMinValues(1)
                    .setMaxValues(1)
                )
              )
          ],
          flags:
            MessageFlags.Ephemeral |
            MessageFlags.IsComponentsV2
        });
      }

      const prizes = await getConfigValue(
        `ppCashprize_${month}`,
        {}
      );

const modal = new ModalBuilder()
  .setCustomId(`pp_cashprize_${month}`)
  .setTitle('Cashprizes du mois');

for (const [id, label, emoji, prize] of [
  [
    'podium_1',
    '#1 — Emoji | Récompense',
    prizes.leaderboardEmoji || PP_CASHPRIZE_EMOJI,
    prizes.leaderboard
  ],
  [
    'podium_2',
    '#2 — Emoji | Récompense',
    prizes.secondEmoji,
    prizes.secondPrize
  ],
  [
    'podium_3',
    '#3 — Emoji | Récompense',
    prizes.thirdEmoji,
    prizes.thirdPrize
  ]
]) {
  const input = new TextInputBuilder()
    .setCustomId(id)
    .setLabel(label)
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('ID emoji | Récompense')
    .setMaxLength(140)
    .setRequired(false);

  const value = formatPPCashprizeInput(emoji, prize);

  if (value) {
    input.setValue(value);
  }

  modal.addComponents(
    new ActionRowBuilder().addComponents(input)
  );
}

return interaction.showModal(modal);
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId?.startsWith('pp_cashprize_')
    ) {
      const month = interaction.customId.slice(
        'pp_cashprize_'.length
      );

      if (month !== getParisMonthKey()) {
        return simpleReply(
          interaction,
          'Le mois a changé. Rouvre le formulaire.'
        );
      }

      await interaction.deferReply({
        flags: MessageFlags.Ephemeral
      });

const fields = interaction.fields;

const first = await parsePPCashprizeInput(
  interaction.guild,
  fields.getTextInputValue('podium_1'),
  PP_CASHPRIZE_EMOJI
);

const second = await parsePPCashprizeInput(
  interaction.guild,
  fields.getTextInputValue('podium_2')
);

const third = await parsePPCashprizeInput(
  interaction.guild,
  fields.getTextInputValue('podium_3')
);

if (!first || !second || !third) {
  return simpleEditReply(
    interaction,
    'Format invalide : ID emoji | Récompense (80 caractères maximum).'
  );
}

if (month !== getParisMonthKey()) {
  return simpleEditReply(
    interaction,
    'Le mois a changé. Rouvre le formulaire.'
  );
}

await setConfigValue(`ppCashprize_${month}`, {
  leaderboard: first.prize,
  leaderboardEmoji: first.emoji,

  secondPrize: second.prize,
  secondEmoji: second.emoji,

  thirdPrize: third.prize,
  thirdEmoji: third.emoji
});

      await updateleaderboardEmbed();

      return simpleEditReply(
        interaction,
 'Cashprizes du mois enregistrés.'
      );
    }

        // VOCAL TEMPORAIRE — GESTION COMPLÈTE
    if (interaction.customId?.startsWith('bpm_vc:')) {
      return await handleBpmVoiceInteraction(interaction);
    }

    // VOCAL TEMPORAIRE — RENOMMAGE
    if (
      interaction.customId?.startsWith('bpm_vocal_rename:') &&
      (interaction.isButton() || interaction.isModalSubmit())
    ) {
      const [, channelId, ownerId] = interaction.customId.split(':');
      const channel = interaction.channel;

      if (
        !interaction.inCachedGuild() ||
        interaction.user.id !== ownerId ||
        !interaction.member.roles.cache.has(ROLE_VERIFIE) ||
        channel?.id !== channelId ||
        channel.type !== ChannelType.GuildVoice ||
        interaction.member.voice.channelId !== channelId
      ) {
        return interaction.reply({
          content: 'Seul le créateur présent dans ce vocal peut le renommer.',
          flags: MessageFlags.Ephemeral
        });
      }

      if (interaction.isButton()) {
        const modal = new ModalBuilder()
          .setCustomId(interaction.customId)
          .setTitle('Renommer mon vocal')
          .addComponents(
            new ActionRowBuilder().addComponents(
              new TextInputBuilder()
                .setCustomId('vocal_name')
                .setLabel('Nom du salon vocal')
                .setStyle(TextInputStyle.Short)
                .setValue(channel.name)
                .setMaxLength(100)
                .setRequired(true)
            )
          );

        return interaction.showModal(modal);
      }

      await interaction.deferReply({
        flags: MessageFlags.Ephemeral
      });

      try {
        const ids = await getConfigValue(
          `temporaryVoiceChannels_${interaction.guildId}`,
          []
        );

        if (
          !Array.isArray(ids) ||
          !ids.includes(channelId) ||
          interaction.member.voice.channelId !== channelId
        ) {
          return interaction.editReply(
            'Ce vocal temporaire n’est plus disponible.'
          );
        }

        const name = interaction.fields
          .getTextInputValue('vocal_name')
          .trim();

        if (!name) {
          return interaction.editReply(
            'Le nom ne peut pas être vide.'
          );
        }

        if (name !== channel.name) {
          await channel.setName(name);
        }

        return interaction.editReply(
          'Ton salon vocal a été renommé.'
        );

      } catch (error) {
        console.error('Erreur renommage vocal :', error);

        return interaction.editReply(
          'Impossible de renommer le vocal pour le moment.'
        );
      }
    }

    // ==========================================
// MODIFICATION CONTEXTUELLE DES FICHES
// ==========================================

if (
  interaction.isMessageContextMenuCommand() &&
  interaction.commandName === 'Modifier la fiche'
) {
  if (
    interaction.user.id !== BOT_OWNER_ID ||
    interaction.guildId !== process.env.GUILD_ID
  ) {
    return interaction.reply({
      content: 'Cette fonctionnalité est réservée au propriétaire du bot.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  const message = interaction.targetMessage;

  const messageIds = await getConfigValue(
    'referralPanelMessages', {}
  );

  const baseOffer = REFERRAL_OFFERS[interaction.channel.name];

  if (
    message.author.id !== client.user.id ||
    messageIds[interaction.channelId] !== message.id ||
    !baseOffer
  ) {
    return interaction.editReply({
      content: 'Ce message ne correspond pas à une fiche modifiable.'
    });
  }

  const offer = await getReferralEditableOffer(
    baseOffer.slug
  );

  if (!offer) {
    return interaction.editReply({
      content: 'Fiche introuvable.'
    });
  }

  return interaction.editReply({
    components: [buildReferralEditor(offer)],
    flags: MessageFlags.IsComponentsV2
  });
}

    // ==========================================
// PROMOCODE TRACKER — INTERACTIONS
// ==========================================

if (interaction.customId?.startsWith('promo_')) {

  if (
    !interaction.inGuild() ||
    interaction.guildId !== process.env.GUILD_ID
  ) {
    return;
  }

  const member = await interaction.guild.members.fetch(
    interaction.user.id
  );

  if (
    !member.roles.cache.has(PROMO_CONFIG.roleId) &&
    interaction.user.id !== BOT_OWNER_ID
  ) {
    return interaction.reply({
      content:
        'Tu dois sélectionner l’espace Bons plans ' +
        'dans le panneau de personnalisation.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (
    interaction.isButton() &&
    interaction.customId === 'promo_search'
  ) {
    return interaction.showModal(
      buildPromoSearchModal()
    );
  }

  if (
  interaction.isModalSubmit() &&
  interaction.customId === 'promo_search_modal'
) {
  const input = interaction.fields
    .getTextInputValue('promo_merchant')
    .trim();

  const merchant = normalizePromoMerchant(input);

  if (!merchant) {
    return interaction.reply({
      content: 'Renseigne un nom de marchand valide.',
      flags: MessageFlags.Ephemeral
    });
  }

  const now = Date.now();

  for (const [id, timestamp] of promoCooldowns) {
    if (now - timestamp >= 15000) {
      promoCooldowns.delete(id);
    }
  }

  if (promoCooldowns.has(interaction.user.id)) {
    return interaction.reply({
      content:
        'Patiente quelques secondes avant de relancer une recherche.',
      flags: MessageFlags.Ephemeral
    });
  }

  promoCooldowns.set(interaction.user.id, now);

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
    const data = await searchPromoOffers(merchant);

    return await interaction.editReply({
      components: [buildPromoResults(data)],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });

  } catch (error) {
    console.error(
      '[PROMO] Erreur recherche :',
      error.message
    );

    return interaction.editReply({
      content:
        'La recherche est temporairement indisponible. ' +
        'Réessaie dans quelques instants.'
    });
  }
}

  return;
}

    // ==========================================
// ESPACE MUSICAL — INTERACTIONS
// ==========================================

if (
  interaction.isButton() &&
  interaction.customId.startsWith('music_')
) {
  if (
    interaction.guildId !== process.env.GUILD_ID
  ) {
    return;
  }

  return interaction.reply({
    content: 'Studio est actuellement en développement.',
    flags: MessageFlags.Ephemeral
  });
}

    // ==========================================
// ÉDITION DES FICHES DE PARRAINAGE
// ==========================================

if (
  interaction.customId?.startsWith('refedit_')
) {

  // Accès exclusivement réservé au propriétaire
  if (
    interaction.user.id !== BOT_OWNER_ID ||
    interaction.guildId !== process.env.GUILD_ID
  ) {

    return interaction.reply({
      content:
        'Cette fonctionnalité est réservée au propriétaire du bot.',
      flags: MessageFlags.Ephemeral
    });
  }


  // Ouverture du panneau privé
  if (
    interaction.isButton() &&
    interaction.customId.startsWith('refedit_open_')
  ) {

    const slug = interaction.customId
      .slice('refedit_open_'.length);

    const offer = await getReferralEditableOffer(slug);

    if (!offer) {
      return interaction.reply({
        content: 'Fiche introuvable.',
        flags: MessageFlags.Ephemeral
      });
    }

    return interaction.reply({
      components: [
        buildReferralEditor(offer)
      ],
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });
  }


  // Ouverture d'un formulaire
  if (
    interaction.isButton() &&
    interaction.customId.startsWith('refedit_field_')
  ) {

    const data = interaction.customId
      .slice('refedit_field_'.length);

    const separator = data.indexOf('_');

    const group = data.slice(0, separator);
    const slug = data.slice(separator + 1);

    const offer = await getReferralEditableOffer(slug);

    if (
      !offer ||
      !Object.hasOwn(REFERRAL_EDIT_FIELDS, group) ||
      (
        group === 'availability' &&
        offer.category === 'aides'
      )
    ) {
      return interaction.reply({
        content: 'Modification indisponible.',
        flags: MessageFlags.Ephemeral
      });
    }

    return interaction.showModal(
      buildReferralEditModal(offer, group)
    );
  }


  // Enregistrement des modifications
  if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith('refedit_save_')
  ) {

    const data = interaction.customId
      .slice('refedit_save_'.length);

    const separator = data.indexOf('_');

    const group = data.slice(0, separator);
    const slug = data.slice(separator + 1);

    const offer = await getReferralEditableOffer(slug);
    const config = REFERRAL_EDIT_FIELDS[group];

    if (
      !offer ||
      !Object.hasOwn(REFERRAL_EDIT_FIELDS, group) ||
      (
        group === 'availability' &&
        offer.category === 'aides'
      )
    ) {
      return interaction.reply({
        content: 'Modification indisponible.',
        flags: MessageFlags.Ephemeral
      });
    }

    const changes = {};

    for (const [key] of config.fields) {

      let value = interaction.fields
        .getTextInputValue(key)
        .trim();


      // Validation des disponibilités
      if (key === 'remainingSlots') {

        if (value === '') {

          value = null;

        } else if (value === '∞') {

          value = '∞';

        } else if (
          /^\d+$/.test(value) &&
          Number.isSafeInteger(Number(value))
        ) {

          value = Number(value);

        } else {

          return interaction.reply({
            content:
              'Saisis un nombre entier positif, 0, ∞ ou laisse le champ vide.',
            flags: MessageFlags.Ephemeral
          });
        }
      }


      // Validation du statut
      if (key === 'displayStatus') {

        value = value.toLowerCase();

        if (![
          'available',
          'suspended',
          'coming_soon',
          'auto'
        ].includes(value)) {

          return interaction.reply({
            content:
              'Statut invalide : available, suspended, coming_soon ou auto.',
            flags: MessageFlags.Ephemeral
          });
        }

        if (value === 'available') {
          changes.draft = false;
        }
      }


      // Validation des liens
      if (
        [
          'url',
          'signupUrl',
          'officialUrl',
          'referralTermsUrl'
        ].includes(key) &&
        value
      ) {

        try {

          const parsed = new URL(value);

          if (!['http:', 'https:'].includes(parsed.protocol)) {
            throw new Error('Protocole invalide');
          }

        } catch {

          return interaction.reply({
            content: `Lien invalide : ${key}`,
            flags: MessageFlags.Ephemeral
          });
        }
      }


      // Conversion des étapes
      if (key === 'steps') {

        value = value
          .split('\n')
          .map(line => line.trim())
          .filter(Boolean)
          .map(line => {

            const [title, ...details] =
              line.split('|');

            return [
              title.trim(),
              details.join('|').trim()
            ];
          });

        if (
      value.length > 10 ||
value.some(([title, detail]) =>
  !title ||
  title.length + detail.length > 500
)
        ) {

          return interaction.reply({
            content:
              'Maximum 10 étapes, avec un titre obligatoire et 500 caractères par étape.',
            flags: MessageFlags.Ephemeral
          });
        }
      }

      changes[key] = value === '' ? null : value;
    }


    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });


    // Sauvegarde permanente dans MongoDB
    const configKey = `referralOverrides_${slug}`;

    const previous = await getConfigValue(
      configKey, {}
    );

    await setConfigValue(configKey, {
      ...previous,
      ...changes
    });


    // Actualisation des fiches Discord
    await syncReferralPanels(interaction.guild, slug);

    return interaction.editReply({
      content:
        `✅ Modifications enregistrées pour ${offer.title}.`
    });
  }

  return;
}

    // ==========================================
// CONTRÔLE DES ACCÈS AUX MODULES
// ==========================================

const moduleCustomId = interaction.customId || '';

let requiredInterestRole = null;

if (moduleCustomId.startsWith('letterboxd_')) {
  requiredInterestRole = SERVER.ROLE_CINEMA;
}

if (moduleCustomId.startsWith('watch_')) {
  requiredInterestRole = SERVER.ROLE_SURVEILLANCE;
}

if (moduleCustomId.startsWith('open_referral_ticket_')) {
  requiredInterestRole = SERVER.ROLE_BONS_PLANS;
}

if (requiredInterestRole) {
  if (
    !interaction.inGuild() ||
    interaction.guildId !== process.env.GUILD_ID
  ) {
    return;
  }

  const accessMember = await interaction.guild.members.fetch({
    user: interaction.user.id,
    force: true
  }).catch(() => null);

  if (
    !accessMember ||
    accessMember.user.bot ||
    !accessMember.roles.cache.has(ROLE_VERIFIE) ||
    !accessMember.roles.cache.has(requiredInterestRole)
  ) {
    return interaction.reply({
      components: [
        buildSimpleContainer(
          '## Accès indisponible\n' +
          '-# Active le centre d’intérêt correspondant ' +
          `dans <#${PERSONALIZATION_CONFIG.channelId}>.`
        )
      ],
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });
  }
}

    // ==========================================
// VALIDATION MANUELLE DES COMPTES RESTREINTS
// ==========================================

if (
  interaction.isButton() &&
  /^restricted_(allow|ban)_\d+$/.test(interaction.customId)
) {
  if (
    !interaction.inGuild() ||
    interaction.guildId !== process.env.GUILD_ID ||
    interaction.channelId !== WELCOME_CHANNEL_ID ||
    (
      interaction.user.id !== interaction.guild.ownerId &&
      !interaction.memberPermissions.has(
        PermissionFlagsBits.Administrator
      )
    )
  ) {
    return interaction.reply({
      content: '❌ Action non autorisée.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  const [, action, memberId] =
    interaction.customId.split('_');

  const lockKey =
    `${interaction.guildId}:${memberId}`;

  if (personalizationLocks.has(lockKey)) {
    return interaction.editReply({
      content: 'Une opération est déjà en cours.'
    });
  }

  personalizationLocks.add(lockKey);

  try {
    const member = await interaction.guild.members.fetch({
      user: memberId,
      force: true
    }).catch(() => null);

    if (!member) {
      return interaction.editReply({
        content: 'Ce membre ne figure plus sur le serveur.'
      });
    }

    if (
      member.user.bot ||
      member.roles.cache.has(ROLE_VERIFIE) ||
      interaction.message.createdTimestamp < member.joinedTimestamp
    ) {
      return interaction.editReply({
        content: 'Cette demande n’est plus valide.'
      });
    }

    const approvalKey =
      `onboardingApproval_${member.guild.id}_${member.id}`;

    const approved =
      await getConfigValue(approvalKey, false);

    if (approved === member.joinedTimestamp) {
      return interaction.editReply({
        content: 'Ce compte a déjà été autorisé.'
      });
    }

    if (action === 'allow') {
      await setConfigValue(
  approvalKey,
  member.joinedTimestamp
);
    }

    if (action === 'ban') {
      if (!member.bannable) {
        return interaction.editReply({
          content: 'Impossible de bannir ce membre.'
        });
      }

      await setConfigValue(approvalKey, false);

      await member.ban({
        reason: `Compte restreint — ${interaction.user.tag}`
      });
    }

    personalizationSessions.delete(lockKey);

    const status = action === 'allow'
      ? 'COMPTE AUTORISÉ'
      : 'COMPTE BANNI';

    const description = action === 'allow'
      ? 'Le membre peut désormais compléter son inscription.'
      : 'Le membre a été banni du serveur.';

    const avatar = await getPermanentAvatar(member.user);

    const moderatorName = getModeratorName(
      interaction.guild,
      interaction.user
    );

    const decisionEmoji = '<:decision:1493378253446975619>';

    const container = new ContainerBuilder()
      .setAccentColor(0x242429)
      .addSectionComponents(
        new SectionBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              `## ${decisionEmoji} ${status}\n` +
              `-# **${member.user.tag}** (<@${member.id}>)\n` +
              `-# Décision de ${moderatorName}`
            )
          )
          .setThumbnailAccessory(
            new ThumbnailBuilder().setURL(avatar.url)
          )
      );

    await interaction.message.edit({
      components: [container],
      attachments: [],
      ...(avatar.file ? { files: [avatar.file] } : {}),
      allowedMentions: { parse: [] }
    }).catch(console.error);

    return interaction.editReply({
      content: `✅ ${description}`
    });

  } catch (error) {
    console.error(
      '❌ Validation compte restreint :',
      error
    );

    return interaction.editReply({
      content: '❌ Impossible de traiter cette demande.'
    });

  } finally {
    personalizationLocks.delete(lockKey);
  }
}

    // ============================================================
// PERSONNALISATION — INTERACTIONS
// ============================================================

if (
  (
    interaction.isButton() &&
    interaction.customId === 'personalization_open'
  ) ||
  (
    interaction.isStringSelectMenu() &&
    [
      'personalization_select',
      'personalization_pp_rank'
    ].includes(interaction.customId)
  ) ||
  (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith('personalization_pp_modal_')
  )
) {
  if (
    !interaction.inGuild() ||
    interaction.guildId !== process.env.GUILD_ID ||
    interaction.channelId !== PERSONALIZATION_CONFIG.channelId
  ) {
    return simpleReply(
      interaction,
      '❌ Cette interaction est indisponible ici.'
    );
  }

  const isRankSelection =
    interaction.customId === 'personalization_pp_rank';

  const lockKey =
    `${interaction.guildId}:${interaction.user.id}`;

  if (!isRankSelection) {
    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });
  }

  const reply = async content => {
    const payload = {
      components: [buildSimpleContainer(content)],
      flags: MessageFlags.IsComponentsV2
    };

    if (interaction.deferred || interaction.replied) {
      return interaction.editReply(payload);
    }

    return interaction.reply({
      ...payload,
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });
  };

  if (personalizationLocks.has(lockKey)) {
    return reply('Une inscription est déjà en cours.');
  }

  personalizationLocks.add(lockKey);

  try {
    const member = await interaction.guild.members.fetch({
      user: interaction.user.id,
      force: true
    });

    const isVerified =
      member.roles.cache.has(ROLE_VERIFIE);

    const approved = isVerified || (
  await getConfigValue(
    `onboardingApproval_${member.guild.id}_${member.id}`,
    false
  )
) === member.joinedTimestamp;

    if (
      member.user.bot ||
      !approved ||
      member.isCommunicationDisabled() ||
      member.pending
    ) {
      return reply(
        '## Inscription indisponible\n' +
        '-# Ton compte doit être autorisé avant de poursuivre.'
      );
    }

    // OUVERTURE DU QUESTIONNAIRE

    if (interaction.customId === 'personalization_open') {
      personalizationSessions.delete(lockKey);

      return interaction.editReply({
        components: [buildPersonalizationMenu(member)],
        flags: MessageFlags.IsComponentsV2
      });
    }

    const allowedRoleIds =
      PERSONALIZATION_CONFIG.interests.map(
        interest => interest.roleId
      );

    let session =
      personalizationSessions.get(lockKey);

    // SÉLECTION DES CENTRES D’INTÉRÊT

    if (interaction.customId === 'personalization_select') {
      const selectedRoleIds = [...new Set(interaction.values)];

      if (
        selectedRoleIds.some(
          roleId => !allowedRoleIds.includes(roleId)
        )
      ) {
        return reply('❌ Sélection invalide.');
      }

      session = {
        selectedRoleIds,
        rank: null,
        expiresAt:
          Date.now() + PERSONALIZATION_SESSION_DURATION
      };

      personalizationSessions.set(lockKey, session);

      if (
        selectedRoleIds.includes(ROLE_VALORANT) &&
        !Boolean(getMemberRankKey(member))
      ) {
        return interaction.editReply({
          components: [
            buildPPPersonalizationRankMenu()
          ],
          flags: MessageFlags.IsComponentsV2
        });
      }
    }

    // CONTRÔLE DE LA SESSION

    if (!session || session.expiresAt < Date.now()) {
      personalizationSessions.delete(lockKey);

      return reply(
        '❌ Ton inscription a expiré. Recommence depuis le panneau.'
      );
    }

    // SÉLECTION DU PEAK RANK

    if (isRankSelection) {
      if (
        !session.selectedRoleIds.includes(ROLE_VALORANT) ||
        Boolean(getMemberRankKey(member))
      ) {
        return reply('❌ Cette étape est indisponible.');
      }

      const rank = interaction.values[0];

      if (!Object.hasOwn(RANK_ROLES, rank)) {
        return reply('❌ Rank invalide.');
      }

      session.rank = rank;

      return await interaction.showModal(
        buildPPPersonalizationModal(rank)
      );
    }

    // RÉCUPÉRATION DU PSEUDO VALORANT

    let pseudo = null;
    let rank = null;

    const needsPPRegistration =
      session.selectedRoleIds.includes(ROLE_VALORANT) &&
      !Boolean(getMemberRankKey(member));

    if (interaction.isModalSubmit()) {
      rank = interaction.customId.replace(
        'personalization_pp_modal_',
        ''
      );

      if (
        !needsPPRegistration ||
        !Object.hasOwn(RANK_ROLES, rank) ||
        session.rank !== rank
      ) {
        return reply('❌ Inscription invalide.');
      }

      pseudo = interaction.fields
        .getTextInputValue('riot_pseudo')
        .trim();

      if (
        !pseudo ||
        pseudo.length > 32 ||
        pseudo.includes('#')
      ) {
        return reply(
          '❌ Renseigne un pseudo valide, sans le #TAG.'
        );
      }
    }

    if (needsPPRegistration && (!rank || !pseudo)) {
      return reply(
        '❌ Termine ton inscription VALORANT.'
      );
    }

    // PRÉPARATION DES RÔLES

    const rolesToAdd = new Set(
      session.selectedRoleIds.filter(
        roleId => !member.roles.cache.has(roleId)
      )
    );

    const rolesToRemove = new Set(
      allowedRoleIds.filter(
        roleId =>
          member.roles.cache.has(roleId) &&
          !session.selectedRoleIds.includes(roleId)
      )
    );

    if (!isVerified) {
      rolesToAdd.add(ROLE_VERIFIE);
    }

    if (needsPPRegistration) {
      rolesToAdd.add(RANK_ROLES[rank]);
      rolesToAdd.add(ROLE_NOTIF_PP);

      for (const roleId of Object.values(RANK_ROLES)) {
        if (
          roleId !== RANK_ROLES[rank] &&
          member.roles.cache.has(roleId)
        ) {
          rolesToRemove.add(roleId);
        }
      }
    }

    // VÉRIFICATION DES PERMISSIONS DU BOT

    const botMember =
      await interaction.guild.members.fetchMe();

    if (
      !botMember.permissions.has(
        PermissionFlagsBits.ManageRoles
      )
    ) {
      throw new Error(
        'Permissions insuffisantes pour gérer les rôles.'
      );
    }

    for (const roleId of new Set([
      ...rolesToAdd,
      ...rolesToRemove
    ])) {
      const role =
        await interaction.guild.roles.fetch(roleId);

      if (
        !role ||
        role.managed ||
        role.position >= botMember.roles.highest.position
      ) {
        throw new Error(
          `Rôle inaccessible : ${roleId}`
        );
      }
    }

    // ENREGISTREMENT DU PROFIL VALORANT

    if (needsPPRegistration) {
      await setRiotUser(member.id, { pseudo });
    }

    // ATTRIBUTION FINALE DES RÔLES

    for (const roleId of rolesToRemove) {
      await member.roles.remove(
        roleId,
        'Personnalisation communautaire'
      );
    }

    for (const roleId of rolesToAdd) {
      await member.roles.add(
        roleId,
        'Personnalisation communautaire'
      );
    }

const updatedMember = await interaction.guild.members.fetch({
  user: member.id,
  force: true
});

await syncPersonalWatchAccess(updatedMember);

    if (needsPPRegistration) {
      await member.setNickname(pseudo).catch(() => {});
    }

    personalizationSessions.delete(lockKey);

    // CONFIRMATION

    const selectedInterests =
      PERSONALIZATION_CONFIG.interests
        .filter(interest =>
          session.selectedRoleIds.includes(interest.roleId)
        )
        .map(interest =>
          `${interest.emoji} ${interest.label}`
        );

    const summary = selectedInterests.length
      ? selectedInterests.join('\n')
      : 'Espace communautaire uniquement.';

    const ppSummary = needsPPRegistration
      ? '\n\n' +
        `-# Peak rank : ${rankEmojis[RANK_LABELS[rank]]} **${RANK_LABELS[rank]}**\n` +
        `-# Pseudo VALORANT : **${pseudo}**`
      : '';

    return reply(
      (
        isVerified
          ? '## Préférences enregistrées\n'
          : '## Bienvenue parmi nous !\n'
      ) +
      '-# Tes accès ont été actualisés.\n\n' +
      summary +
      ppSummary
    );

  } catch (error) {
    console.error(
      '❌ Erreur onboarding :',
      error
    );

    return reply(
      '❌ Impossible de terminer ton inscription. Réessaie depuis le panneau.'
    ).catch(() => {});

  } finally {
    personalizationLocks.delete(lockKey);
  }
}

    // ============================================================
// LETTERBOXD — INTERACTIONS DISCORD
// ============================================================

let savedLetterboxdUsername = null;

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_watchlist'
) {
  const profile = await LetterboxdProfile.findOne({
    guildId: interaction.guildId,
    userId: interaction.user.id
  }).lean();

  if (!profile) {
    return interaction.showModal(
      buildLetterboxdUsernameModal()
    );
  }

  savedLetterboxdUsername = profile.username;
}

if (
  (
    interaction.isButton() &&
    (
      interaction.customId === 'letterboxd_top500' ||
      interaction.customId === 'letterboxd_watchlist'
    )
  ) ||
  (
    interaction.isModalSubmit() &&
    interaction.customId === 'letterboxd_watchlist_modal'
  )
) {
  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
let films;
let source;
let filterUsername = null;

    if (
  interaction.isModalSubmit() ||
  savedLetterboxdUsername
) {
  const username = savedLetterboxdUsername ||
    interaction.fields
      .getTextInputValue('letterboxd_username')
      .trim()
      .toLowerCase();

      films = await getLetterboxdWatchlist(username);
source = `Watchlist de ${username}`;
filterUsername = username;

    } else {
      films = await getLetterboxdTop500();
source = 'Top 500 Letterboxd';

const profile = await LetterboxdProfile.findOne({
  guildId: interaction.guildId,
  userId: interaction.user.id
}).lean();

filterUsername = profile?.username || null;
    }

    if (filterUsername) {
  try {
    films = await excludeLetterboxdWatchedFilms(
      films,
      filterUsername
    );
  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur filtrage des films vus :',
      error
    );

    return interaction.editReply({
      content:
        'Impossible de récupérer tes films déjà visionnés. ' +
        'Vérifie ton profil Letterboxd ou réessaie plus tard.'
    });
  }
}

if (!films.length) {
  return interaction.editReply({
    content:
      'Aucun film disponible. Tu as peut-être déjà visionné tous les films de cette liste.'
  });
}

const film = await pickRecentLetterboxdFilm(
  films,
  interaction.guildId,
  interaction.user.id
);

    const { container, files } = await buildLetterboxdTestResult(
      interaction.guild,
      film,
      source,
      films.length
    );

const message = await interaction.editReply({
  components: [container],
  files,
  flags: MessageFlags.IsComponentsV2,
  allowedMentions: { parse: [] }
});

const session = {
  userId: interaction.user.id,
  guildId: interaction.guildId,
  films,
  source,
  film,
  drawnSlugs: new Set([film.slug]),
  busy: false
};

letterboxdDrawSessions.set(message.id, session);

await rememberLetterboxdDraw(
  interaction.guildId,
  interaction.user.id,
  film.slug
);

setTimeout(() => {
  if (letterboxdDrawSessions.get(message.id) === session) {
    letterboxdDrawSessions.delete(message.id);
  }
}, 60 * 60 * 1000).unref();

return;

  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur de tirage :',
      error
    );

    return interaction.editReply({
      content:
        'Impossible de récupérer les films pour le moment. ' +
        'Vérifie ton pseudo si tu utilises une watchlist.'
    });
  }
}

// ============================================================
// LETTERBOXD — PROPOSITION MANUELLE
// ============================================================

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_propose'
) {
  const modal = new ModalBuilder()
    .setCustomId('letterboxd_propose_modal')
    .setTitle('Proposer un film')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('film_title')
          .setLabel('Titre du film')
          .setStyle(TextInputStyle.Short)
          .setMaxLength(150)
          .setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('film_year')
          .setLabel('Année de sortie (facultatif)')
          .setStyle(TextInputStyle.Short)
          .setMaxLength(4)
          .setRequired(false)
      )
    );

  return interaction.showModal(modal);
}

if (
  interaction.isModalSubmit() &&
  interaction.customId === 'letterboxd_propose_modal'
) {
  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
    const title = interaction.fields
      .getTextInputValue('film_title').trim();

    const year = interaction.fields
      .getTextInputValue('film_year').trim();

    if (year && !/^\d{4}$/.test(year)) {
      return interaction.editReply({
        content: 'L’année doit contenir quatre chiffres.'
      });
    }

    const response = await tmdbRequest('/search/movie', {
      query: title,
      year: year || undefined,
      language: LETTERBOXD_CONFIG.language,
      include_adult: false
    });

    const movies = (response.results || []).slice(0, 10);

    if (!movies.length) {
      return interaction.editReply({
        content: 'Aucun film correspondant à ta recherche.'
      });
    }

    const menu = new StringSelectMenuBuilder()
      .setCustomId('letterboxd_propose_choice')
      .setPlaceholder('Sélectionne le film recherché')
      .addOptions(
        movies.map(movie => ({
          label: `${movie.title} (${movie.release_date?.slice(0, 4) || '?'})`
            .slice(0, 100),
          description: (movie.original_title || movie.title)
            .slice(0, 100),
          value: String(movie.id)
        }))
      );

    return interaction.editReply({
      components: [
        new ContainerBuilder()
          .setAccentColor(EMBED_COLOR)
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              '# Résultats de recherche\n' +
              '-# Sélectionne le film que tu souhaites proposer.'
            )
          )
          .addActionRowComponents(
            new ActionRowBuilder().addComponents(menu)
          )
      ],
      flags: MessageFlags.IsComponentsV2
    });

  } catch (error) {
    console.error('[LETTERBOXD] Recherche :', error);

    return interaction.editReply({
      content: 'Impossible de rechercher ce film.'
    });
  }
}

if (
  interaction.isStringSelectMenu() &&
  interaction.customId === 'letterboxd_propose_choice'
) {
  await interaction.deferUpdate();

  try {
    const tmdbId = Number(interaction.values[0]);

    const movie = await tmdbRequest(`/movie/${tmdbId}`, {
      language: LETTERBOXD_CONFIG.language
    });

    const year = movie.release_date?.slice(0, 4) || '';

    const film = {
      tmdbId,
      slug: `tmdb-${tmdbId}`,
      title: `${movie.title}${year ? ` (${year})` : ''}`,
      url: `https://letterboxd.com/tmdb/${tmdbId}/`
    };

    const { container, files } =
      await buildLetterboxdTestResult(
        interaction.guild,
        film,
        'Proposition manuelle',
        1
      );

    const message = await interaction.editReply({
      components: [container],
      attachments: [],
      files,
      allowedMentions: { parse: [] }
    });

    const session = {
      userId: interaction.user.id,
      guildId: interaction.guildId,
      films: [film],
      source: 'Proposition manuelle',
      film,
      drawnSlugs: new Set([film.slug]),
      busy: false
    };

    letterboxdDrawSessions.set(message.id, session);

    setTimeout(() => {
      if (letterboxdDrawSessions.get(message.id) === session) {
        letterboxdDrawSessions.delete(message.id);
      }
    }, 60 * 60 * 1000).unref();

  } catch (error) {
    console.error('[LETTERBOXD] Proposition :', error);

    await interaction.followUp({
      content: 'Impossible de récupérer ce film.',
      flags: MessageFlags.Ephemeral
    });
  }

  return;
}

// ============================================================
// LETTERBOXD — OUVERTURE D'UNE SÉANCE
// ============================================================

if (
  interaction.isButton() &&
  /^letterboxd_voice_\d+$/.test(interaction.customId)
) {
  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  const tmdbId = Number(
    interaction.customId.split('_').pop()
  );

  const lockKey = `${interaction.guildId}:${interaction.user.id}`;

  if (letterboxdVoiceLocks.has(lockKey)) {
    return interaction.editReply({
      content: 'Une séance est déjà en cours de création.'
    });
  }

  letterboxdVoiceLocks.add(lockKey);

  try {
    const selection = await LetterboxdSelection.findOne({
      guildId: interaction.guildId,
      messageId: interaction.message.id,
      tmdbId
    });

    if (!selection) {
      return interaction.editReply({
        content: 'Cette sélection est introuvable.'
      });
    }

    const guild = interaction.guild;

    const postChannel = await guild.channels.fetch(
      LETTERBOXD_CONFIG.historyChannelId
    );

    if (!postChannel?.parentId) {
      throw new Error('Catégorie cinéma introuvable.');
    }

const voice = await guild.channels.create({
  name: (
    selection.filmDisplayName ||
    selection.film.title
  ).slice(0, 100),

  type: ChannelType.GuildVoice,
  parent: postChannel.parentId,
  reason: 'Watchparty Letterboxd'
});

try {
  await LetterboxdSelection.updateOne(
    { _id: selection._id },
    {
      $addToSet: {
        voiceChannelIds: voice.id
      }
    }
  );
} catch (error) {
  await voice.delete().catch(console.error);
  throw error;
}

console.log(
  `[LETTERBOXD] Watchparty lancée : ${voice.name}`
);

    const member = await guild.members.fetch(
      interaction.user.id
    );

    if (member.voice.channelId) {
      await member.voice.setChannel(voice)
        .catch(console.error);
    }

    return interaction.editReply({
      components: [
        new ContainerBuilder()
          .setAccentColor(EMBED_COLOR)
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              '# Watchparty lancée\n' +
              `-# Rejoins <#${voice.id}> pour regarder le film avec les autres membres.`
            )
          )
 
      ],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });

  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur séance ouverte :',
      error
    );

    return interaction.editReply({
      content: 'Impossible d’ouvrir cette séance.'
    });

  } finally {
    letterboxdVoiceLocks.delete(lockKey);
  }
}

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_select'
) {
  const drawId = interaction.message.id;
  const session = letterboxdDrawSessions.get(drawId);

  if (
    !session ||
    session.userId !== interaction.user.id ||
    session.guildId !== interaction.guildId
  ) {
    return interaction.reply({
      content: 'Ce tirage a expiré. Lance une nouvelle roulette.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (session.busy) {
    return interaction.deferUpdate();
  }

  session.busy = true;

  let selection = null;
let publishedMessage = null;
let publicationKey = null;
let publicationLocked = false;

  try {
    await interaction.deferUpdate();

    const existing = await LetterboxdSelection.findOne({
      drawId
    });

    if (existing) {
      return interaction.followUp({
        content: 'Ce tirage a déjà été sélectionné.',
        flags: MessageFlags.Ephemeral
      });
    }

    const channel = await interaction.guild.channels.fetch(
      LETTERBOXD_CONFIG.historyChannelId
    );

    if (!channel?.isTextBased()) {
      throw new Error('Salon sélections introuvable.');
    }

    const { container, files, filmDisplayName, tmdbId } =
      await buildLetterboxdTestResult(
        interaction.guild,
        session.film,
        session.source,
        session.films.length,
        interaction.user.id
      );

      publicationKey = `${interaction.guildId}:${tmdbId}`;

if (letterboxdPublicationLocks.has(publicationKey)) {
  return interaction.editReply({
    content: 'Ce film est déjà en cours de publication. Réessaie dans quelques instants.',
    flags: MessageFlags.Ephemeral
  });
}

letterboxdPublicationLocks.add(publicationKey);
publicationLocked = true;

const previousSelection = await LetterboxdSelection.findOne({
  guildId: interaction.guildId,
  messageId: { $exists: true, $ne: null },
  $or: [
    { tmdbId },
    { 'film.slug': session.film.slug }
  ]
});

if (previousSelection) {
  const previousChannel = await interaction.guild.channels.fetch(
    previousSelection.channelId
  ).catch(() => null);

  const previousMessage = await previousChannel?.messages
    .fetch(previousSelection.messageId)
    .catch(() => null);

  if (previousMessage) {
    letterboxdDrawSessions.delete(drawId);

    return interaction.editReply({
      components: [
        new ContainerBuilder()
          .setAccentColor(EMBED_COLOR)
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              '# Film déjà sélectionné\n' +
              `-# [${filmDisplayName}](${previousMessage.url}) possède déjà sa fiche dans <#${previousChannel.id}>.`
            )
          )
      ],
      attachments: []
    });
  }
}

    selection = await LetterboxdSelection.create({
      guildId: interaction.guildId,
      userId: interaction.user.id,
      drawId,
      film: session.film,
      tmdbId,
filmDisplayName,
      source: session.source,
      total: session.films.length,
      channelId: channel.id
    });

    publishedMessage = await channel.send({
      components: [container],
      files,
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });

    selection.messageId = publishedMessage.id;
await selection.save();

// CRÉATION DU FIL DE DISCUSSION

try {
  const thread = await publishedMessage.startThread({
    name: filmDisplayName.slice(0, 100),
    autoArchiveDuration: 10080,
    reason: 'Discussion cinématographique'
  });

  selection.threadId = thread.id;
  await selection.save();

  await thread.send({
    components: [
      new ContainerBuilder()
        .setAccentColor(EMBED_COLOR)

        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${filmDisplayName}\n` +
            '-# Partage tes impressions, tes interprétations et tes analyses avec les autres spectateurs.'
          )
        )

        .addSeparatorComponents(
          new SeparatorBuilder()
            .setDivider(true)
            .setSpacing(SeparatorSpacingSize.Small)
        )

        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            '-# Attention : cette discussion peut contenir des spoilers.'
          )
        )
    ],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] }
  });

  console.log(
    `[LETTERBOXD] Fil de discussion créé : ${filmDisplayName}`
  );

} catch (error) {
  console.error(
    '[LETTERBOXD] Erreur création du fil :',
    error
  );
}

letterboxdDrawSessions.delete(drawId);

    await interaction.editReply({
      components: [
        new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              '# Film sélectionné\n' +
              `-# Ton film a été sélectionné et publié dans <#${channel.id}>.`
            )
          )
      ],
      attachments: [],
      allowedMentions: { parse: [] }
    }).catch(console.error);

  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur de sélection :',
      error
    );

    if (selection && !publishedMessage) {
      await LetterboxdSelection.deleteOne({
        _id: selection._id
      }).catch(console.error);
    }

    if (publishedMessage) {
      letterboxdDrawSessions.delete(drawId);
    }

    await interaction.followUp({
      content: publishedMessage
        ? 'Film publié, mais une erreur est survenue pendant la finalisation.'
        : 'Impossible de sélectionner ce film. Réessaie.',
      flags: MessageFlags.Ephemeral
    }).catch(() => {});

} finally {
  session.busy = false;

  if (publicationLocked) {
    letterboxdPublicationLocks.delete(publicationKey);
  }
}

  return;
}

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_reroll'
) {
  const session = letterboxdDrawSessions.get(
    interaction.message.id
  );

  if (
    !session ||
    session.userId !== interaction.user.id ||
    session.guildId !== interaction.guildId
  ) {
    return interaction.reply({
      content: 'Ce tirage a expiré. Lance une nouvelle roulette.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (session.busy) {
    return interaction.deferUpdate();
  }

  const remainingFilms = session.films.filter(
    film => !session.drawnSlugs.has(film.slug)
  );

  if (!remainingFilms.length) {
    return interaction.reply({
      content: 'Tous les films de cette liste ont déjà été proposés.',
      flags: MessageFlags.Ephemeral
    });
  }

  session.busy = true;

  try {
    await interaction.deferUpdate();

    const film = await pickRecentLetterboxdFilm(
      remainingFilms,
      interaction.guildId,
      interaction.user.id
    );

    const { container, files } =
      await buildLetterboxdTestResult(
        interaction.guild,
        film,
        session.source,
        session.films.length
      );

    await interaction.editReply({
      components: [container],
      attachments: [],
      files,
      allowedMentions: { parse: [] }
    });

    session.film = film;
    session.drawnSlugs.add(film.slug);

    await rememberLetterboxdDraw(
      interaction.guildId,
      interaction.user.id,
      film.slug
    );

  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur de relance :',
      error
    );

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({
        content: 'Impossible de relancer le tirage. Réessaie.',
        flags: MessageFlags.Ephemeral
      }).catch(() => {});
    }

  } finally {
    session.busy = false;
  }

  return;
}

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_history'
) {
  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  const container =
    await buildLetterboxdHistoryPanel(
      interaction.guild,
      interaction.user.id
    );

  return interaction.editReply({
    components: [container],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] }
  });
}

if (
  interaction.isButton() &&
  /^letterboxd_history_page_\d+$/.test(
    interaction.customId
  )
) {
  await interaction.deferUpdate();

  const page = Number(
    interaction.customId.split('_').pop()
  );

  const container =
    await buildLetterboxdHistoryPanel(
      interaction.guild,
      interaction.user.id,
      page
    );

  return interaction.editReply({
    components: [container],
    allowedMentions: { parse: [] }
  });
}

// OUVRIR MON PROFIL

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_profile'
) {
  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

const { container, files } =
  await buildLetterboxdProfilePanel(
    interaction.guild,
    interaction.user.id
  );

return interaction.editReply({
  components: [container],
  files,
  attachments: [],
  flags: MessageFlags.IsComponentsV2,
  allowedMentions: { parse: [] }
});
}

// ASSOCIER MON PROFIL DEPUIS LA CINÉROULETTE

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_profile_associate'
) {
  const profile = await LetterboxdProfile.findOne({
    guildId: interaction.guildId,
    userId: interaction.user.id
  }).lean();

  if (profile) {
    return interaction.reply({
      content:
        `${EMOJIS.STATUS_ACTIVE} **Ton profil Letterboxd est déjà associé.**\n` +
        `-# Compte associé : [${profile.username}](https://letterboxd.com/${profile.username}/)\n` +
        '-# Tu peux gérer ton association depuis le bouton « Mon profil ».',
      flags: MessageFlags.Ephemeral,
      allowedMentions: { parse: [] }
    });
  }

  return interaction.showModal(
    buildLetterboxdProfileModal('', true)
  );
}


// MODIFIER MON PROFIL

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_profile_edit'
) {
  const profile = await LetterboxdProfile.findOne({
    guildId: interaction.guildId,
    userId: interaction.user.id
  }).lean();

return interaction.showModal(
  buildLetterboxdProfileModal(
    profile?.username || '',
    !profile
  )
);
}


// ENREGISTRER MON PROFIL

if (
  interaction.isModalSubmit() &&
  (
  interaction.customId === 'letterboxd_profile_modal' ||
  interaction.customId === 'letterboxd_profile_associate_modal'
)
) {
  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  const username = interaction.fields
    .getTextInputValue('letterboxd_username')
    .trim()
    .toLowerCase();

if (!/^[a-z0-9_]{1,30}$/.test(username)) {
  return interaction.editReply({
    content: 'Pseudo Letterboxd invalide.'
  });
}

  try {
    await fetchLetterboxdPage(
  `https://letterboxd.com/${username}/watchlist/`
);

const profileKey = {
  guildId: interaction.guildId,
  userId: interaction.user.id
};

const isAssociation =
  interaction.customId === 'letterboxd_profile_associate_modal';

if (isAssociation) {
  const result = await LetterboxdProfile.updateOne(
    profileKey,
    {
      $setOnInsert: { username }
    },
    {
      upsert: true
    }
  );

  if (result.upsertedCount === 0) {
    return interaction.editReply({
      content:
        `${EMOJIS.STATUS_ACTIVE} **Ton profil Letterboxd est déjà associé.**\n` +
        '-# Aucune modification apportée à ton compte.'
    });
  }

} else {
  const result = await LetterboxdProfile.updateOne(
    profileKey,
    {
      $set: { username }
    }
  );

  if (result.matchedCount === 0) {
    return interaction.editReply({
      content:
        'Aucun profil associé. Utilise le bouton « Associer mon profil Letterboxd ».'
    });
  }
}
const { container, files } =
  await buildLetterboxdProfilePanel(
    interaction.guild,
    interaction.user.id
  );
return interaction.editReply({
  components: [container],
  files,
  attachments: [],
  flags: MessageFlags.IsComponentsV2,
  allowedMentions: { parse: [] }
});

  } catch (error) {
    console.error(
      '[LETTERBOXD] Erreur profil :',
      error
    );

return interaction.editReply({
  content:
    'Impossible de vérifier ce profil Letterboxd. Vérifie ton pseudo ou réessaie plus tard.'
});
  }
}


// DISSOCIER MON PROFIL

if (
  interaction.isButton() &&
  interaction.customId === 'letterboxd_profile_unlink'
) {
  await interaction.deferUpdate();

  await LetterboxdProfile.deleteOne({
    guildId: interaction.guildId,
    userId: interaction.user.id
  });

  const trackingQueueKey =
  `${interaction.guildId}:${interaction.user.id}`;

await letterboxdTrackingQueues
  .get(trackingQueueKey)?.catch(() => {});

await LetterboxdWatchlistTracking.deleteOne({
  guildId: interaction.guildId,
  userId: interaction.user.id
});
const { container, files } =
  await buildLetterboxdProfilePanel(
    interaction.guild,
    interaction.user.id
  );
return interaction.editReply({
  components: [container],
  files,
  attachments: [],
  allowedMentions: { parse: [] }
});
}

if (
  interaction.isButton() &&
  interaction.customId.startsWith('letterboxd_')
) {
  return interaction.reply({
    content: 'Cette fonctionnalité est en cours de développement.',
    flags: MessageFlags.Ephemeral
  });
}


// ============================================================
// SURVEILLANCE — INTERACTIONS DISCORD
// ============================================================


// ============================================================
// SURVEILLANCE — APERÇU DU DESIGN COMPACT
// ============================================================

if (
  interaction.isButton() &&
  /^watch_preview_[a-f0-9]{24}$/.test(interaction.customId)
) {
  if (!interaction.inGuild()) return;

  const searchId = interaction.customId.replace(
    'watch_preview_', ''
  );

  const search = await WatchSearch.findById(searchId);

  if (
    !search ||
    search.guildId !== interaction.guildId ||
    search.channelId !== interaction.channelId
  ) {
    return interaction.reply({
      content: 'Recherche introuvable.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (
    search.userId !== interaction.user.id &&
    !interaction.memberPermissions?.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    return interaction.reply({
      content: 'Cette recherche ne t’appartient pas.',
      flags: MessageFlags.Ephemeral
    });
  }

  try {
    
const previewImages = {
  vinted: 'https://placehold.co/300x400/png?text=Vinted',
  leboncoin: 'https://placehold.co/300x400/png?text=Leboncoin',
  ebay: 'https://placehold.co/300x400/png?text=eBay'
};

const listing = {
  id: 'watch-design-preview',
  title: 'Manteau vintage — Aperçu de la fiche',
  url: search.searchUrl ||
    `https://${search.platform === 'ebay'
      ? 'www.ebay.fr'
      : search.platform === 'leboncoin'
        ? 'www.leboncoin.fr'
        : 'www.vinted.fr'}`,
  price: 45,
  imageUrl: previewImages[search.platform] || null,
  brand: 'Vintage',
  size: 'M',
  condition: 'Très bon état',
  location: 'Paris, France'
};



const card = buildWatchListingCard(
  interaction.guild,
  search.platform,
  listing,
  search
);


    return interaction.reply({
      components: [card],
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });

  } catch (error) {
    console.error(
      '[SURVEILLANCE] Erreur aperçu design :',
      error
    );

    return interaction.reply({
      content: 'Impossible de générer l’aperçu.',
      flags: MessageFlags.Ephemeral
    });
  }
}


// ============================================================
// SURVEILLANCE — TEST D'UNE ANNONCE FICTIVE
// ============================================================


// ============================================================
// SURVEILLANCE — DIAGNOSTIC URL VINTED
// ============================================================

if (
  interaction.isButton() &&
  /^watch_vinted_url_[a-f0-9]{24}$/.test(interaction.customId)
) {
  if (
    !interaction.inGuild() ||
    !interaction.memberPermissions?.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    return interaction.reply({
      content: 'Diagnostic réservé aux administrateurs.',
      flags: MessageFlags.Ephemeral
    });
  }

  const searchId = interaction.customId.replace(
    'watch_vinted_url_', ''
  );

  const search = await WatchSearch.findOne({
    _id: searchId,
    guildId: interaction.guildId,
    channelId: interaction.channelId,
    platform: 'vinted'
  });

  if (!search) {
    return interaction.reply({
      content: 'Recherche Vinted introuvable.',
      flags: MessageFlags.Ephemeral
    });
  }


  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
    const filters = parseVintedSearchFilters(
      search.searchUrl
    );

    const network = await diagnoseVintedAccess(
      search.searchUrl
    );


    const formatValues = values =>
      values.length ? values.join(', ') : 'Aucun';

    const report = [
      '## 🔍 DIAGNOSTIC URL VINTED',
      '',
      '**Analyse du lien :** réussie',
      `**Mots-clés :** ${filters.keywords || 'Aucun'}`,
      `**Tri :** ${filters.order}`,
      `**Prix minimum :** ${filters.minPrice ?? 'Aucun'}`,
      `**Prix maximum :** ${filters.maxPrice ?? 'Aucun'}`,
            `**Catégories :** ${formatValues(filters.catalogs)}`,
      `**Marques :** ${formatValues(filters.brands)}`,
      `**Tailles :** ${formatValues(filters.sizes)}`,
      `**États :** ${formatValues(filters.conditions)}`,
      `**Couleurs :** ${formatValues(filters.colors)}`,
      `**Matières :** ${formatValues(filters.materials)}`,
      '',
      '### 🌐 CONNEXION VINTED',
      `**Connexion :** ${network.success ? 'Réussie' : 'Échec'}`,
      `**Code HTTP :** ${network.status ?? 'Indisponible'}`,
      `**Durée :** ${network.durationMs} ms`,
      `**Type de contenu :** ${network.contentType || 'Inconnu'}`,
      `**Taille HTML :** ${network.htmlLength ?? 0} caractères`,
      `**Titre de page :** ${network.title || 'Inconnu'}`,
      '',
      '### 📦 DONNÉES D’ANNONCES',
      `**Liens d'annonces :** ${network.indicators?.itemLinks ?? 0}`,
      `**Identifiants détectés :** ${network.indicators?.itemIds ?? 0}`,
      `**Tableaux d'annonces :** ${network.indicators?.itemObjects ?? 0}`,
      '',
      '### 🔗 EXEMPLES D’ANNONCES',
      ...(network.sampleLinks?.length
        ? network.sampleLinks.slice(0, 2).map(
            (link, index) => `${index + 1}. ${link}`
          )
        : ['Aucun lien exploitable détecté']),
      '',
      '### 🧪 EXTRACTION HTML',
      ...(network.htmlSamples?.length
        ? network.htmlSamples.slice(0, 3).flatMap(
            (item, index) => [
              `**Annonce ${index + 1}**`,
              `Titre : ${item.title || 'Introuvable'}`,
              `Image : ${item.image ? 'Détectée' : 'Introuvable'}`,
              `Images voisines : ${JSON.stringify(item.imageAttributes || [])}`,
              `Texte : ${item.text || 'Aucun'}`
            ]
          )
        : ['Aucune annonce extraite']),
      ...(network.error ? [`**Erreur :** ${network.error}`] : []),
      '',
      '-# Test de connexion uniquement. Aucune notification envoyée.'
    ].join('\n');

    return interaction.editReply({
      content: report.slice(0, 1900),
      flags: MessageFlags.SuppressEmbeds,
      allowedMentions: { parse: [] }
    });

  } catch (error) {
    return interaction.editReply({
      content:
        '❌ **Diagnostic Vinted échoué**\n' +
        String(error.message).slice(0, 1500)
    });
  }
}

if (
  interaction.isButton() &&
  /^watch_leboncoin_url_[a-f0-9]{24}$/.test(interaction.customId)
) {
  if (
    !interaction.inGuild() ||
    !interaction.memberPermissions?.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    return interaction.reply({
      content: 'Diagnostic réservé aux administrateurs.',
      flags: MessageFlags.Ephemeral
    });
  }

  const searchId = interaction.customId.replace(
    'watch_leboncoin_url_', ''
  );

  const search = await WatchSearch.findOne({
    _id: searchId,
    guildId: interaction.guildId,
    channelId: interaction.channelId,
    platform: 'leboncoin'
  });

  if (!search) {
    return interaction.reply({
      content: 'Recherche Leboncoin introuvable.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
    const result = await diagnoseLeboncoinAccess(
      search.searchUrl
    );
const apiTest = await testLeboncoinApiSearch(search.searchUrl);

    const report = [
      '**DIAGNOSTIC LE BON COIN**',
      '',
            '**TEST LEBONCOIN-API-SEARCH**',
      `Succès : ${apiTest.success ? 'Oui' : 'Non'}`,
      `Durée : ${apiTest.durationMs} ms`,
      `Annonces : ${apiTest.count ?? 0}`,
      `Type de réponse : ${apiTest.responseType || 'Inconnu'}`,
      `Clés : ${apiTest.keys?.join(', ') || 'Aucune'}`,
`Réponse brute : ${apiTest.responsePreview || 'Aucune'}`,
`Attributs produit : ${JSON.stringify(apiTest.examples?.[0]?.attributes || []).slice(0, 2500)}`,
`Filtres détectés : ${JSON.stringify(apiTest.filters || {})}`,
`Erreur : ${apiTest.error || 'Aucune'}`,
      ...apiTest.examples?.map(
        item => `${item.title} — ${item.price} €`
      ) || [],
      '',
      `HTTP : ${result.status ?? 'Erreur réseau'}`,
      `Succès HTTP : ${result.success ? 'Oui' : 'Non'}`,
      `Durée : ${result.durationMs} ms`,
      `Taille HTML : ${result.htmlLength ?? 0} caractères`,
      `Type : ${result.contentType || 'Inconnu'}`,
            `Titre : ${result.title || 'Inconnu'}`,
      `Serveur : ${result.server || 'Inconnu'}`,
      `Request ID : ${result.requestId || 'Aucun'}`,
      `Réponse : ${result.bodyPreview || 'Vide'}`,
      '',
      `Liens annonces : ${result.indicators?.listingLinks ?? 0}`,
      `Scripts JSON-LD : ${result.indicators?.jsonLdScripts ?? 0}`,
      `Next Data : ${result.indicators?.nextData ? 'Oui' : 'Non'}`,
      `Blocage possible : ${result.indicators?.blocked ? 'Oui' : 'Non'}`,
      '',
      '**Exemples de liens :**',
      ...(result.sampleLinks?.length
        ? result.sampleLinks.map(link => `<${link}>`)
        : ['Aucun lien détecté']),
      '',
      result.error
        ? `Erreur : ${result.error}`
        : ''
    ].join('\n');

    await interaction.editReply({
      content: report.slice(0, 1900),
      allowedMentions: { parse: [] }
    });

  } catch (error) {
    await interaction.editReply({
      content: `Diagnostic impossible : ${error.message}`
    });
  }

  return;
}

// ============================================================
// SURVEILLANCE — DIAGNOSTIC API EBAY
// ============================================================

if (
  interaction.isButton() &&
  /^watch_ebay_api_[a-f0-9]{24}$/.test(interaction.customId)
) {
  if (
    !interaction.inGuild() ||
    !interaction.memberPermissions?.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    return interaction.reply({
      content: 'Diagnostic réservé aux administrateurs.',
      flags: MessageFlags.Ephemeral
    });
  }

  const searchId = interaction.customId.replace(
    'watch_ebay_api_', ''
  );

  const search = await WatchSearch.findOne({
    _id: searchId,
    guildId: interaction.guildId,
    channelId: interaction.channelId,
    platform: 'ebay'
  });

  if (!search) {
    return interaction.reply({
      content: 'Recherche eBay introuvable.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
    const startedAt = Date.now();

    const filters = parseEbaySearchFilters(
      search.searchUrl
    );

    const listings = await fetchEbayListings(
      search.searchUrl
    );

    const duration = Date.now() - startedAt;

    // Valider le format avec le normaliseur du moteur.
    const normalized = listings.map(item =>
      normalizeWatchListing('ebay', item)
    );

    const unique = new Map(
      normalized.map(item => [
        watchListingKey('ebay', item),
        item
      ])
    );

    const items = [...unique.values()];

    const priceRange = [
      filters.minPrice ?? 'aucun',
      filters.maxPrice ?? 'aucun'
    ].join(' € → ') + ' €';

    const preview = items.slice(0, 3).map(
      (item, index) => {
        const price = item.price == null
          ? 'Non renseigné'
          : `${item.price} €`;

        return (
          `**${index + 1}. ${item.title.slice(0, 100)}**\n` +
          `Prix : ${price}\n` +
          `Identifiant : \`${item.id}\`\n` +
          `${item.url}`
        );
      }
    ).join('\n\n');

    const report = [
      '## 🔍 DIAGNOSTIC API EBAY',
      '',
      '**Connexion :** réussie',
      `**Durée :** ${duration} ms`,
      `**Annonces récupérées :** ${listings.length}`,
      `**Annonces uniques :** ${items.length}`,
      `**Mots-clés :** ${filters.keywords}`,
      `**Fourchette de prix :** ${priceRange}`,
      '',
      '**Aperçu des 3 premières annonces :**',
      preview || 'Aucune annonce trouvée.',
      '',
      'Aucune annonce envoyée dans le salon.'
    ].join('\n');

    await interaction.editReply({
      content: report.slice(0, 1900),
      allowedMentions: { parse: [] }
    });

  } catch (error) {
    console.error(
      '[SURVEILLANCE] Diagnostic eBay :',
      error
    );

    await interaction.editReply({
      content:
        '❌ **Diagnostic eBay échoué**\n' +
        `\`\`\`${String(error.message).slice(0, 1400)}\`\`\``
    });

  }
}

// ============================================================
// SURVEILLANCE — TEST D'UNE ANNONCE FICTIVE
// ============================================================

if (
  interaction.isButton() &&
  /^watch_test_[a-f0-9]{24}$/.test(interaction.customId)
) {
  if (!interaction.inGuild()) return;

  const searchId = interaction.customId.replace(
    'watch_test_', ''
  );

  const search = await WatchSearch.findById(searchId);


  if (!search || search.guildId !== interaction.guildId || search.channelId !== interaction.channelId) {
    return interaction.reply({
      content: 'Recherche introuvable.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (search.userId !== interaction.user.id) {
    return interaction.reply({
      content: 'Cette recherche ne t’appartient pas.',
      flags: MessageFlags.Ephemeral
    });
  }



  if (search.paused) {
    return interaction.reply({
      content: 'Reprends la surveillance avant de lancer le test.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (!search.searchUrl) {
    return interaction.reply({
      content: 'Cette recherche ne possède pas de lien valide.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
    // Identifiant fixe : deux clics ne doivent pas
    // créer deux notifications identiques.
    const listing = {
      id: 'watch-test-annonce-v1',
      title: 'ANNONCE FICTIVE — Test de surveillance',
      url: search.searchUrl,
      price: 45,
      imageUrl: null,
      location: 'Paris, France',
      publishedAt: new Date().toISOString()
    };

    await watchQueueListing(search, listing, true);

    // Déclencher immédiatement le traitement
    // sans attendre le prochain passage automatique.
    await watchDeliverPending();

    const notification = await WatchNotification.findOne({
      searchId: search._id,
      listingKey: watchListingKey(
        search.platform,
        listing
      )
    });

    if (notification?.status === 'sent') {
      return interaction.editReply(
        '✅ Annonce fictive envoyée dans ce salon.\n' +
        `Message Discord : ${notification.messageId}\n\n` +
        'Clique à nouveau pour vérifier que le système ' +
        'ne crée pas de doublon.'
      );
    }

    if (notification?.status === 'sending') {
      return interaction.editReply(
        '⏳ Notification en cours de traitement. ' +
        'Vérifie le salon dans quelques instants.'
      );
    }

    return interaction.editReply(
      '⚠️ Notification enregistrée mais pas encore envoyée.\n' +
      `Statut : ${notification?.status || 'introuvable'}\n` +
      `Erreur : ${notification?.lastError || 'aucune'}\n\n` +
      'Consulte les logs du bot.'
    );

  } catch (error) {
    console.error(
      '[SURVEILLANCE] Erreur du test :',
      error
    );

    return interaction.editReply(
      '❌ Le test a échoué : ' + error.message
    );
  }
}


if (interaction.inGuild()) {


  // Sélection de la plateforme
  if (
    interaction.isButton() &&
    interaction.customId === 'watch_create'
  ) {
    const count = await WatchSearch.countDocuments({
      guildId: interaction.guildId,
      userId: interaction.user.id
    });

    if (
  interaction.user.id !== BOT_OWNER_ID &&
  count >= WATCH_CONFIG.maxSearchesPerMember
) {
      return interaction.reply({
        content: 'Tu as déjà 3 recherches. Supprime une recherche pour en créer une autre.',
        flags: MessageFlags.Ephemeral
      });
    }

    const container = new ContainerBuilder()
      .setAccentColor(EMBED_COLOR)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          '# CRÉER UNE RECHERCHE\n' +
          'Sélectionne la plateforme à surveiller.'
        )
      )
      .addActionRowComponents(
        new ActionRowBuilder().addComponents(
          ...Object.entries(WATCH_CONFIG.platforms).map(
            ([key, platform]) => {
              const button = new ButtonBuilder()
                .setCustomId(`watch_platform_${key}`)
                .setLabel(platform.name)
                .setStyle(ButtonStyle.Secondary);

     const emoji = findAvailableEmoji(
  interaction.guild,
  e => e.name?.toLowerCase() === platform.emojiName
);

              if (emoji) button.setEmoji(emoji.id);
              return button;
            }
          )
        )
      );

    return interaction.reply({
      components: [container],
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });
  }


// ============================================================
// SURVEILLANCE — FORMULAIRE URL + NOM PERSONNALISÉ
// ============================================================

if (
  interaction.isButton() &&
  interaction.customId.startsWith('watch_platform_')
) {
  const platform = interaction.customId.replace(
    'watch_platform_', ''
  );

  if (!WATCH_CONFIG.platforms[platform]) return;

  const count = await WatchSearch.countDocuments({
    guildId: interaction.guildId,
    userId: interaction.user.id
  });

  if (
  interaction.user.id !== BOT_OWNER_ID &&
  count >= WATCH_CONFIG.maxSearchesPerMember
) {
    return interaction.reply({
      content: 'Tu as atteint la limite de 3 recherches.',
      flags: MessageFlags.Ephemeral
    });
  }

  const modal = new ModalBuilder()
    .setCustomId(`watch_modal_${platform}`)
    .setTitle(
      `Recherche ${WATCH_CONFIG.platforms[platform].name}`
    );

  const urlInput = new TextInputBuilder()
    .setCustomId('search_url')
    .setLabel('URL (tri : plus récent en premier)')
    .setPlaceholder('Colle le lien de ta recherche')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(3000);

const nameInput = new TextInputBuilder()
  .setCustomId('custom_name')
  .setLabel('Nom du futur salon')
  .setPlaceholder('Ex. trench-burberry')
  .setStyle(TextInputStyle.Short)
  .setRequired(true)
  .setMaxLength(50);

modal.addComponents(
  new ActionRowBuilder().addComponents(nameInput),
  new ActionRowBuilder().addComponents(urlInput)
);

  return interaction.showModal(modal);
}



  // ============================================================
  // SURVEILLANCE — CRÉATION DEPUIS UNE URL
  // ============================================================

  if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith('watch_modal_')
  ) {
    const platform = interaction.customId.replace(
      'watch_modal_', ''
    );

    if (!WATCH_CONFIG.platforms[platform]) return;

    let searchUrl;

    try {
      searchUrl = validateWatchSearchUrl(
        platform,
        interaction.fields.getTextInputValue('search_url')
      );
    } catch (error) {
      return interaction.reply({
        content: error.message,
        flags: MessageFlags.Ephemeral
      });
    }

    const customName = interaction.fields
      .getTextInputValue('custom_name')
      .trim();

    const safeName = watchSafeChannelName(customName);

    if (customName && !safeName) {
      return interaction.reply({
        content: 'Le nom du salon doit contenir au moins une lettre ou un chiffre.',
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    const count = await WatchSearch.countDocuments({
      guildId: interaction.guildId,
      userId: interaction.user.id
    });

    if (
  interaction.user.id !== BOT_OWNER_ID &&
  count >= WATCH_CONFIG.maxSearchesPerMember
) {
      return interaction.editReply(
        'Tu as atteint la limite de 5 recherches.'
      );
    }

    const guild = interaction.guild;

    const category = await guild.channels
      .fetch(WATCH_CATEGORY_ID)
      .catch(() => null);

    if (!category || category.type !== ChannelType.GuildCategory) {
      return interaction.editReply(
        'Catégorie de surveillance introuvable.'
      );
    }

    const channelName = safeName
      ? `${platform}-${safeName}`
      : `${platform}-recherche-${count + 1}`;

    let channel = null;
    let search = null;

    try {
      channel = await guild.channels.create({
        name: channelName,
        type: ChannelType.GuildText,
        parent: WATCH_CATEGORY_ID,
        permissionOverwrites: [
          {
            id: guild.roles.everyone.id,
            deny: [PermissionFlagsBits.ViewChannel]
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.ReadMessageHistory
            ]
          },
          {
  id: client.user.id,
  allow: [
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.SendMessages,
    PermissionFlagsBits.ReadMessageHistory,
    PermissionFlagsBits.EmbedLinks,
    PermissionFlagsBits.ManageMessages
  ]
}
        ],
        reason: `Recherche privée de ${interaction.user.id}`
      });

      search = await WatchSearch.create({
        guildId: guild.id,
        userId: interaction.user.id,
        channelId: channel.id,
        platform,
        searchUrl,
        customName: customName || '',
        keywords: '',
        mentions: false,
        paused: false,
        seenListingIds: []
      });

    } catch (error) {
      console.error(
        'Erreur création surveillance :',
        error
      );

      if (search) {
        await WatchSearch.deleteOne({
          _id: search._id
        }).catch(() => {});
      }

      if (channel) {
        await channel.delete().catch(() => {});
      }

      return interaction.editReply(
        'Impossible de créer la recherche. Consulte les logs du bot.'
      );
    }

return interaction.editReply(
  `Recherche créée : ${channel}\n` +
  'Tu peux gérer ta recherche depuis le panneau de contrôle.'
);
  }




// Liste personnelle des recherches
if (
  interaction.isButton() &&
  interaction.customId === 'watch_list'
) {
  return interaction.reply({
    components: [
      await buildWatchPersonalPanel(
        interaction.guild,
        interaction.user.id
      )
    ],
    flags:
      MessageFlags.Ephemeral |
      MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] }
  });
}

// Gestion centralisée des recherches personnelles
if (
  interaction.isButton() &&
  interaction.customId.startsWith('watch_personal_')
) {
  const match = interaction.customId.match(
    /^watch_personal_(pause|mentions|delete|confirm|cancel)_([a-f0-9]{24})$/
  );

  if (!match) return;

  const [, action, searchId] = match;

  await interaction.deferUpdate();

  const search = await WatchSearch.findOne({
    _id: searchId,
    guildId: interaction.guildId,
    userId: interaction.user.id
  });

  const refreshPanel = async () => {
    return interaction.editReply({
      components: [
        await buildWatchPersonalPanel(
          interaction.guild,
          interaction.user.id
        )
      ],
      allowedMentions: { parse: [] }
    });
  };

  if (!search || action === 'cancel') {
    return refreshPanel();
  }


  const confirmationKey =
  `${interaction.guildId}:${interaction.user.id}:${searchId}`;

if (action === 'delete') {
  const expiresAt = Date.now() + 10000;

  watchDeleteConfirmations.set(
    confirmationKey,
    expiresAt
  );

  await refreshPanel();

  setTimeout(async () => {
    if (
      watchDeleteConfirmations.get(confirmationKey) !== expiresAt
    ) return;

    watchDeleteConfirmations.delete(confirmationKey);

    try {
      await refreshPanel();
    } catch (error) {
      console.error(
        'Erreur expiration confirmation surveillance :',
        error
      );
    }
  }, 10000);

  return;
}

  if (action === 'pause') {
    search.paused = !search.paused;

    await search.save();


    return refreshPanel();
  }

  if (action === 'mentions') {
    search.mentions = !search.mentions;

    await search.save();

    return refreshPanel();
  }

if (action === 'confirm') {
  const expiresAt =
    watchDeleteConfirmations.get(confirmationKey) || 0;

  if (expiresAt <= Date.now()) {
    watchDeleteConfirmations.delete(confirmationKey);
    return refreshPanel();
  }

  watchDeleteConfirmations.delete(confirmationKey);

  const channel = await interaction.guild.channels
    .fetch(search.channelId)
    .catch(error => {
      if (error.code === 10003) return null;
      throw error;
    });

  search.paused = true;
  await search.save();

  if (channel) {
    await channel.delete(
      'Recherche de surveillance supprimée'
    );
  }

  await WatchSearch.deleteOne({
    _id: search._id
  });

  await WatchNotification.deleteMany({
    searchId: search._id
  });

  return refreshPanel();
}
}

  // Gestion d'une recherche existante
  if (
    interaction.isButton() &&
    /^watch_(suspend|resume|delete)_/.test(interaction.customId)
  ) {
    const match = interaction.customId.match(
      /^watch_(suspend|resume|delete)_([a-f0-9]{24})$/
    );

    if (!match) return;

    const [, action, searchId] = match;

    const search = await WatchSearch.findById(searchId);

    if (
      !search ||
      search.guildId !== interaction.guildId ||
      search.channelId !== interaction.channelId
    ) {
      return interaction.reply({
        content: 'Recherche introuvable.',
        flags: MessageFlags.Ephemeral
      });
    }

    if (
      search.userId !== interaction.user.id &&
      !interaction.memberPermissions?.has(
        PermissionFlagsBits.Administrator
      )
    ) {
      return interaction.reply({
        content: 'Cette recherche ne t’appartient pas.',
        flags: MessageFlags.Ephemeral
      });
    }

    
if (action === 'delete') {
  const confirmation = new ContainerBuilder()
    .setAccentColor(0xB63B3B)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        getWatchTitle(
          interaction.guild,
          search.platform,
          'CONFIRMATION DE SUPPRESSION'
        ) +
        '\n\n' +
        `**Recherche :** ${search.customName || search.keywords || 'Sans nom'}\n\n` +
        'Es-tu sûr de vouloir supprimer cette recherche ?\n' +
        '-# Le salon privé et ses messages seront définitivement supprimés.'
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder()
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`watch_confirm_${search._id}`)
          .setLabel('Confirmer')
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId('watch_cancel_delete')
          .setLabel('Annuler')
          .setStyle(ButtonStyle.Secondary)
      )
    );

  return interaction.reply({
    components: [confirmation],
    flags:
      MessageFlags.Ephemeral |
      MessageFlags.IsComponentsV2
  });
}


    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });


if (action === 'suspend') {
  if (search.paused) {
    return interaction.reply({
      content: 'Cette recherche est déjà suspendue.',
      flags: MessageFlags.Ephemeral
    });
  }

  search.paused = true;
}

if (action === 'resume') {
  if (!search.paused) {
    return interaction.reply({
      content: 'Cette recherche est déjà active.',
      flags: MessageFlags.Ephemeral
    });
  }

  search.paused = false;
}


    await search.save();
    await updateWatchManagementPanel(
      interaction.guild, search
    );

    return interaction.editReply(
      'Paramètres de la recherche mis à jour.'
    );
  }

  if (
  interaction.isButton() &&
  interaction.customId === 'watch_cancel_delete'
) {
  return interaction.update({
    components: [
      buildSimpleContainer('Suppression annulée.')
    ],
    flags: MessageFlags.IsComponentsV2
  });
}

  // Suppression confirmée
  if (
    interaction.isButton() &&
    interaction.customId.startsWith('watch_confirm_')
  ) {
    const searchId = interaction.customId.replace(
      'watch_confirm_', ''
    );

    if (!/^[a-f0-9]{24}$/.test(searchId)) return;

    const search = await WatchSearch.findById(searchId);

    if (
      !search ||
      search.guildId !== interaction.guildId ||
      search.channelId !== interaction.channelId
    ) {
      return interaction.reply({
        content: 'Recherche introuvable.',
        flags: MessageFlags.Ephemeral
      });
    }

    if (
      search.userId !== interaction.user.id &&
      !interaction.memberPermissions?.has(
        PermissionFlagsBits.Administrator
      )
    ) {
      return interaction.reply({
        content: 'Action non autorisée.',
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    const channel = await interaction.guild.channels
      .fetch(search.channelId)
      .catch(() => null);

      await WatchNotification.deleteMany({
  searchId: search._id
});

    await WatchSearch.deleteOne({ _id: search._id });


    await interaction.editReply(
      'Recherche supprimée. Une place est maintenant disponible.'
    ).catch(console.error);

    if (channel) {
      await channel.delete(
        'Recherche de surveillance supprimée'
      ).catch(console.error);
    }

    return;

  }
}

  const MOD_ROLE_ID = ORGANIZER_ROLE_ID;
const VERIFIED_ROLE_ID = ROLE_VERIFIE;

    const isVerified = interaction.member?.roles?.cache?.has(VERIFIED_ROLE_ID);

    function findGame(interaction) {
      if (interaction.isStringSelectMenu() && interaction.customId?.startsWith('spectate_select_')) {
        const gameId = interaction.customId.replace('spectate_select_', '');
        return gamesData.games.find(g =>
          g.id === gameId || g.messageId === gameId || g.manageMessageId === gameId || g.betMessageId === gameId
        );
      }

      if (interaction.message?.id) {
        const mid = interaction.message.id;
        return gamesData.games.find(g =>
          g.id === mid || g.messageId === mid || g.manageMessageId === mid || g.betMessageId === mid
        );
      }

      return null;
    }

    let game = findGame(interaction);
    const isGameOwner = game?.creatorId === interaction.user.id;
    const canManageThisGame = interaction.user.id === BOT_OWNER_ID || isGameOwner;

if (
  interaction.isStringSelectMenu() &&
  interaction.customId === 'rank_up_select'
) {
  const currentRank = getMemberRankKey(interaction.member);
  const selectedRank = interaction.values[0];

  if (!currentRank) {
  return simpleReply(
    interaction,
    '❌ Aucun rang actuel détecté'
  );
}

  const currentIndex = RANK_UP_ORDER.indexOf(currentRank);
  const selectedIndex = RANK_UP_ORDER.indexOf(selectedRank);

  if (
  selectedIndex === -1 ||
  selectedIndex <= currentIndex
) {
  return simpleReply(
    interaction,
    '❌ Tu ne peux sélectionner qu’un rang supérieur à ton rang actuel'
  );
}
await interaction.deferUpdate();

  const oldRoleId = RANK_ROLES[currentRank];
const newRoleId = RANK_ROLES[selectedRank];

await interaction.member.roles.remove(oldRoleId).catch(() => {});
await interaction.member.roles.add(newRoleId).catch(() => {});

const newRankLabel = RANK_LABELS[selectedRank];
const newRankEmoji = rankEmojis[newRankLabel] || rankEmojis.Unranked;

const avatar = await getPermanentAvatar(
  interaction.user
);

const rankUpActivityContainer = new ContainerBuilder()
  .setAccentColor(EMBED_COLOR)
  .addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `## ${newRankEmoji} RANK UP\n` +
          `-# **${interaction.user.tag}** (<@${interaction.user.id}>)\n` +
`-# Est passé de **${RANK_LABELS[currentRank]}** à **${newRankLabel}**`
        )
      )
      .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
  );

await sendValorantActivityMessage(interaction.guild, {
  components: [rankUpActivityContainer],
  ...(avatar.file ? { files: [avatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});

const rankUpDoneContainer = new ContainerBuilder()
  .setAccentColor(EMBED_COLOR)
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `## ✅ RANK UP\n` +
      `-# **${RANK_LABELS[currentRank]}** → **${RANK_LABELS[selectedRank]}**`
    )
  );

return interaction.editReply({
  components: [rankUpDoneContainer]
});
}

    // ✅ Boutons hors "game" (doivent répondre vite)
    if (interaction.isButton()) {


      if (
  interaction.customId ===
  'leaderboard_clips'
) {

  const isEphemeral =
    interaction.message?.flags?.has(
      MessageFlags.Ephemeral
    );

  if (isEphemeral) {

    await interaction.deferUpdate();

  } else {

    await interaction.reply({
      components: [
        buildSimpleContainer(
          '⏳ Chargement du Top Clips...'
        )
      ],
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });

  }

  const container =
    await buildClipsLeaderboardContainer(
      interaction.guild
    );

return interaction.editReply({
  components: [container],
  files: [
    {
      attachment: path.join(
        __dirname,
        'assets',
        'images',
        'leaderboard-icon.png'
      ),
      name: 'leaderboard-icon.png'
    }
  ]
});
}

if (
  interaction.customId?.startsWith(
    'clip_like_'
  )
) {

  await interaction.deferUpdate();

  const clipId =
    interaction.customId.replace(
      'clip_like_',
      ''
    );

  const clip =
    await Clip.findById(clipId).lean();

if (!clip || clip.guildId !== interaction.guildId) {
  return interaction.followUp({
    components: [
      buildSimpleContainer(
        '❌ Ce clip est introuvable ou indisponible.'
      )
    ],
    flags:
      MessageFlags.Ephemeral |
      MessageFlags.IsComponentsV2
  });
}

  // Impossible de liker son propre média
  if (
    interaction.user.id === clip.authorId
  ) {
    return interaction.followUp({
      components: [
        buildSimpleContainer(
          '❌ Tu ne peux pas liker ton propre clip'
        )
      ],
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });
  }

  const userId = interaction.user.id;

// Tentative de retrait si le like existe encore.
let updatedClip = await Clip.findOneAndUpdate(
  {
    _id: clipId,
    guildId: interaction.guildId,
    likes: userId
  },
  {
    $pull: { likes: userId }
  },
  { returnDocument: 'after' }
);

if (!updatedClip) {
  // Ajout uniquement si le like n'existe pas.
  updatedClip = await Clip.findOneAndUpdate(
    {
      _id: clipId,
      guildId: interaction.guildId,
      likes: { $ne: userId }
    },
    {
      $addToSet: { likes: userId }
    },
    { returnDocument: 'after' }
  );
}

if (!updatedClip) {
  return interaction.followUp({
    components: [
      buildSimpleContainer(
        '❌ Le clip a changé entre-temps. Réessaie.'
      )
    ],
    flags:
      MessageFlags.Ephemeral |
      MessageFlags.IsComponentsV2
  });
}
  return interaction.editReply({
    components: [buildClipLikeContainer(updatedClip)]
  });
}

}





if (
  interaction.customId === 'leaderboard_open' ||
  interaction.customId === 'leaderboard_public_next' ||
  interaction.customId?.startsWith('leaderboard_page_')
) {
  const isPublicNext =
    interaction.customId === 'leaderboard_public_next';

  const isOpen =
    isPublicNext ||
    interaction.customId === 'leaderboard_open';

  if (isOpen) {
    await interaction.reply({
      components: [
        buildSimpleContainer(
          '⏳ Chargement du classement...'
        )
      ],
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });
  } else {
    await interaction.deferUpdate();
  }

const page = isPublicNext
  ? 1
  : isOpen
    ? 0
    : parseInt(
        interaction.customId.replace(
          'leaderboard_page_',
          ''
        ),
        10
      );

  if (isNaN(page) || page < 0) return;

  const guild = interaction.guild;

  const pointsData = await getAllPoints();
const sorted = sortLeaderboardPlayers(pointsData);

  const playerCount = Object.entries(pointsData)
    .filter(([id, data]) =>
      (data.games || 0) > 0
    )
    .length;

  await fetchLeaderboardPageMembers(guild, sorted, page);

  const container = await buildLeaderboardContainer({
    sorted,
    guildMembersCache: guild.members.cache,
    playerCount,
    page,
    ephemeralPagination: true
  });

return interaction.editReply({
  components: [container],

  ...(isOpen
    ? {
        files: [
          {
            attachment: path.join(
              __dirname,
              'assets',
              'images',
              'leaderboard-icon.png'
            ),
            name: 'leaderboard-icon.png'
          }
        ]
      }
    : {}),

  allowedMentions: {
    parse: []
  }
});
}



if (interaction.customId === 'rank_up') {
  const currentRank = getMemberRankKey(interaction.member);

  if (!currentRank) {
  return simpleReply(
    interaction,
    '❌ Aucun rang actuel détecté'
  );
}

  const currentIndex = RANK_UP_ORDER.indexOf(currentRank);

  const availableRanks = RANK_UP_ORDER
  .slice(currentIndex + 1)
  .reverse();

  if (!availableRanks.length) {
  return simpleReply(
    interaction,
    '👑 Tu es déjà au rang maximum : **Radiant**'
  );
}
  const rankUpMenu = new StringSelectMenuBuilder()
    .setCustomId('rank_up_select')
    .setPlaceholder('Sélectionne ton nouveau rang')
    .addOptions(
  availableRanks.map(rankKey => {
    const rankLabel = RANK_LABELS[rankKey];
    const emojiString = rankEmojis[rankLabel];

    const emojiMatch = emojiString?.match(
      /<a?:([^:]+):(\d+)>/
    );

    return {
      label: rankLabel,
      value: rankKey,
      ...(emojiMatch && {
        emoji: {
          name: emojiMatch[1],
          id: emojiMatch[2]
        }
      })
    };
  })
);

  const rankUpContainer = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `## RANK UP\n` +
`-# Rang actuel : **${RANK_LABELS[currentRank]}**\n` +
`-# Sélectionne ton nouveau peak rank`
      )
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(rankUpMenu)
    );

  return interaction.reply({
    components: [rankUpContainer],
    flags:
      MessageFlags.Ephemeral |
      MessageFlags.IsComponentsV2
  });
}

// ── CANDIDATURE DIRECTE ORGANISATEUR ──

if (
  interaction.isButton() &&
  (
    interaction.customId === 'apply_organizer' ||
    interaction.customId.startsWith('organizer_accept_') ||
    interaction.customId.startsWith('organizer_refuse_')
  )
) {

  const isApplication =
    interaction.customId === 'apply_organizer';

  if (
    !interaction.inCachedGuild() ||
    interaction.guildId !== process.env.GUILD_ID
  ) {
    return;
  }

  if (
    !isApplication &&
    interaction.user.id !== BOT_OWNER_ID
  ) {
    return simpleReply(
      interaction,
      'Seul le propriétaire peut traiter cette candidature.'
    );
  }

  const userId = isApplication
    ? interaction.user.id
    : interaction.customId.split('_').pop();

  const key =
    `ppOrganizerApplication_${interaction.guildId}_${userId}`;

  if (organizerApplicationLocks.has(key)) {
    return simpleReply(
      interaction,
      'Une opération est déjà en cours.'
    );
  }

  organizerApplicationLocks.add(key);

  try {

    // ── ENVOI DE LA CANDIDATURE ──

    if (isApplication) {

      await interaction.deferReply({
        flags: MessageFlags.Ephemeral
      });

      const member =
        await interaction.guild.members.fetch(userId);

      if (member.roles.cache.has(ORGANIZER_ROLE_ID)) {
        return simpleEditReply(
          interaction,
          'Tu es déjà Organisateur de parties.'
        );
      }

      const channel = await interaction.guild.channels.fetch(
        VALORANT_ACTIVITIES_CHANNEL_ID
      );

      const pending =
        await findPendingOrganizerApplication(
          channel,
          key,
          userId
        );

      if (pending) {
        return simpleEditReply(
          interaction,
          'Ta candidature est déjà en attente de traitement.'
        );
      }

      const avatar = await getPermanentAvatar(
        interaction.user
      );

      const applicationContainer = new ContainerBuilder()
        .setAccentColor(0x242429)

        .addSectionComponents(
          new SectionBuilder()
            .addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                `## ${BADGES.ORGANIZER} CANDIDATURE ORGANISATEUR DE PARTIES\n` +
                `-# **${escapeMarkdown(member.displayName)}** (<@${userId}>)\n` +
                '-# Souhaite devenir **Organisateur de parties**'
              )
            )
            .setThumbnailAccessory(
              new ThumbnailBuilder().setURL(avatar.url)
            )
        )

        .addActionRowComponents(
          new ActionRowBuilder().addComponents(

            new ButtonBuilder()
              .setCustomId(`organizer_accept_${userId}`)
              .setLabel('Accepter')
              .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
              .setCustomId(`organizer_refuse_${userId}`)
              .setLabel('Refuser')
              .setStyle(ButtonStyle.Danger)

          )
        );

      const sent = await sendValorantActivityMessage(
        interaction.guild,
        {
          components: [applicationContainer],
          ...(avatar.file ? { files: [avatar.file] } : {}),
          allowedMentions: { parse: [] },
          flags: MessageFlags.IsComponentsV2
        }
      );

      if (!sent) {
        return simpleEditReply(
          interaction,
          'Impossible d’envoyer ta candidature. Réessaie plus tard.'
        );
      }

      await setConfigValue(key, {
        messageId: sent.id,
        status: 'pending'
      }).catch(error => {
        console.error(
          'Candidature envoyée, sauvegarde impossible :',
          error
        );
      });

      return simpleEditReply(
        interaction,
        'Ta candidature a été envoyée.'
      );
    }


    // ── TRAITEMENT DE LA CANDIDATURE ──

    await interaction.deferUpdate();

    const fail = content => interaction.followUp({
      content,
      flags: MessageFlags.Ephemeral
    });

    if (
      interaction.channelId !== VALORANT_ACTIVITIES_CHANNEL_ID
    ) {
      return fail(
        'Cette candidature ne se trouve pas dans le salon prévu.'
      );
    }

    const currentMessage =
      await interaction.channel.messages.fetch({
        message: interaction.message.id,
        force: true
      });

    if (!isPendingOrganizerApplication(currentMessage, userId)) {
      return fail(
        'Cette candidature a déjà été traitée.'
      );
    }

    const saved = await getConfigValue(key, null);

    if (
      saved?.status === 'pending' &&
      saved.messageId !== currentMessage.id
    ) {
      return fail(
        'Une autre candidature de ce membre est actuellement en attente.'
      );
    }

    const accepted =
      interaction.customId.startsWith('organizer_accept_');

    const member = await interaction.guild.members
      .fetch(userId)
      .catch(() => null);

    if (accepted && !member) {
      return fail(
        'Membre introuvable. Tu peux toutefois refuser cette candidature.'
      );
    }


    // ── ATTRIBUTION DU RÔLE ──

    if (
      accepted &&
      !member.roles.cache.has(ORGANIZER_ROLE_ID)
    ) {
      const grantKey =
        `${interaction.guild.id}:${userId}`;

      const token = Symbol();

      organizerApplicationGrants.set(grantKey, token);

      setTimeout(() => {
        if (
          organizerApplicationGrants.get(grantKey) === token
        ) {
          organizerApplicationGrants.delete(grantKey);
        }
      }, 60_000).unref();

      try {
        await member.roles.add(
          ORGANIZER_ROLE_ID,
          'Candidature Organisateur acceptée'
        );

      } catch (error) {

        if (
          organizerApplicationGrants.get(grantKey) === token
        ) {
          organizerApplicationGrants.delete(grantKey);
        }

        throw error;
      }
    }


    // ── AFFICHAGE DU RÉSULTAT ──

    const user = member?.user ||
      await client.users.fetch(userId).catch(() => null);

    const displayName = escapeMarkdown(
      member?.displayName ||
      user?.globalName ||
      user?.username ||
      'Membre'
    );

    const avatarFile = currentMessage.attachments.find(
      file => file.name === `avatar-${userId}.png`
    );

    const resultSection = new SectionBuilder()

      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `## ${BADGES.ORGANIZER} CANDIDATURE ${accepted ? 'ACCEPTÉE' : 'REFUSÉE'}\n` +

          `-# **${displayName}** (<@${userId}>)\n` +

          (
            accepted
              ? '-# Est désormais **Organisateur de parties**'
              : '-# Sa candidature au rôle **Organisateur de parties** a été refusée'
          )
        )
      )

      .setThumbnailAccessory(
        new ThumbnailBuilder().setURL(
          avatarFile
            ? `attachment://${avatarFile.name}`
            : (
                user?.displayAvatarURL({ size: 256 }) ||
                'https://cdn.discordapp.com/embed/avatars/0.png'
              )
        )
      );

    await interaction.editReply({

      components: [
        new ContainerBuilder()
          .setAccentColor(0x242429)
          .addSectionComponents(resultSection)
      ],

      allowedMentions: { parse: [] }
    });

    await setConfigValue(key, {
      messageId: currentMessage.id,
      status: accepted ? 'accepted' : 'refused'
    }).catch(error => {
      console.error(
        'Décision enregistrée sur Discord, sauvegarde impossible :',
        error
      );
    });

    return;

  } catch (error) {

    console.error(
      'Erreur candidature organisateur :',
      error
    );

    if (!interaction.deferred && !interaction.replied) {
      return simpleReply(
        interaction,
        'Une erreur est survenue. Réessaie plus tard.'
      );
    }

    if (isApplication) {
      return simpleEditReply(
        interaction,
        'Une erreur est survenue. Réessaie plus tard.'
      );
    }

    return interaction.followUp({
      content:
        'Une erreur est survenue pendant le traitement. Vérifie le rôle avant de réessayer.',
      flags: MessageFlags.Ephemeral
    });

  } finally {

    organizerApplicationLocks.delete(key);

  }
}



if (
  interaction.isButton() &&
  interaction.customId.startsWith('open_referral_ticket_')
) {
  const slug = interaction.customId.replace(
  'open_referral_ticket_', ''
);

const offer = await getReferralEditableOffer(slug);

  if (!offer) {
    return interaction.reply({
      content: '❌ Cette fiche n’est plus disponible.',
      flags: MessageFlags.Ephemeral
    });
  }

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral
  });

  try {
    const guild = interaction.guild;
    const member = await guild.members.fetch(
      interaction.user.id
    );

    const category = await guild.channels
      .fetch(SERVER.TICKET_CATEGORY_ID)
      .catch(() => null);

    if (
      !category ||
      category.type !== ChannelType.GuildCategory
    ) {
      return interaction.editReply({
        content: '❌ Catégorie des tickets introuvable.'
      });
    }

    const staffRole = guild.roles.cache.find(
      role => role.name === 'Administrateur'
    );

    if (!staffRole) {
      return interaction.editReply({
        content: '❌ Rôle Administrateur introuvable.'
      });
    }

    await guild.channels.fetch();

    // Un seul ticket ouvert par membre.
    const existing = guild.channels.cache.find(ch =>
      ch.parentId === category.id &&
      ch.type === ChannelType.GuildText &&
      ch.permissionOverwrites.cache.has(member.id) &&
      (
        ch.name.startsWith('┃ticket-') ||
        Object.keys(REFERRAL_OFFERS).some(name =>
          ch.name.startsWith(`${name}-`)
        )
      )
    );

    if (existing) {
      return interaction.editReply({
        content:
          `❌ Tu as déjà un ticket ouvert : <#${existing.id}>`
      });
    }

    const username = member.user.username
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 35) || member.id;

    // Discord limite les noms de salons à 100 caractères.
    const ticketName =
      `┃${slug}-${username}`.slice(0, 100);

    const ticketChannel = await guild.channels.create({
      name: ticketName,
      type: ChannelType.GuildText,
      parent: category.id,
      topic:
        `${offer.category === 'aides' ? 'Aide' : 'Parrainage'} ` +
        `${offer.title} | Membre : ${member.id}`,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [
            PermissionsBitField.Flags.ViewChannel
          ]
        },
        {
          id: member.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory,
            PermissionsBitField.Flags.AttachFiles
          ]
        },
        {
          id: staffRole.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory,
            PermissionsBitField.Flags.AttachFiles,
            PermissionsBitField.Flags.ManageMessages
          ]
        }
      ]
    });

    
const enseigneEmoji = getReferralEmoji(guild, offer);

const container = new ContainerBuilder()
  .setAccentColor(EMBED_COLOR)
  .addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `# ${enseigneEmoji}TICKET ${offer.title}\n` +
          `-# Ouvert par <@${member.id}>`
        )
      )
      .setThumbnailAccessory(
        new ThumbnailBuilder().setURL(
          member.displayAvatarURL({
            extension: 'png',
            size: 256
          })
        )
      )
  )
  .addSeparatorComponents(
    new SeparatorBuilder()
      .setSpacing(SeparatorSpacingSize.Small)
  )
  .addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`close_ticket_${member.id}`)
        .setLabel('Clôturer la discussion')
        .setStyle(ButtonStyle.Secondary)
    )
  );


    await ticketChannel.send({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });

    return interaction.editReply({
      content:
        `✅ Ton ticket ${offer.title} a été créé : ` +
        `<#${ticketChannel.id}>`
    });

  } catch (error) {
    console.error(
      `❌ Ticket ${offer.title} :`,
      error
    );

    return interaction.editReply({
      content:
        '❌ Impossible de créer le ticket. Réessaie plus tard.'
    });
  }
}



      if (interaction.customId?.startsWith('close_ticket_')) {
  const ticketOwnerId = interaction.customId.replace('close_ticket_', '');

const staffRole = interaction.guild.roles.cache.find(
  r => r.name === 'Administrateur'
);

const isBotOwner = interaction.user.id === BOT_OWNER_ID;

const isAdministrator =
  staffRole &&
  interaction.member.roles.cache.has(staffRole.id);

if (!isBotOwner && !isAdministrator) {
  return simpleReply(
    interaction,
    '❌ Seule l’équipe peut clôturer ce ticket'
  );
}

  await interaction.deferReply({
    flags:
    MessageFlags.Ephemeral |
    MessageFlags.IsComponentsV2
  });

  const ch = interaction.channel;

  if (!ch) {
    return interaction.editReply('❌ Salon introuvable.');
  }

  
  const isReferralTicket =
    ch.parentId === SERVER.TICKET_CATEGORY_ID &&
    ch.name.startsWith('┃') &&
    ch.topic?.includes(`Membre : ${ticketOwnerId}`);

  if (!isReferralTicket) {
    return interaction.editReply({
      content: '❌ Ce salon ne correspond pas à un ticket valide.'
    });
  }

  try {
    await ch.delete(
      `Ticket clôturé par ${interaction.user.username}`
    );
  } catch (error) {
    console.error('❌ Erreur clôture ticket :', error);

    return interaction.editReply({
      content: '❌ Impossible de clôturer ce ticket.'
    });
  }

  return;

}



      if (interaction.customId?.startsWith('manage_add_') || interaction.customId?.startsWith('manage_remove_')) {
        const isAdd = interaction.customId?.startsWith('manage_add_');
        const userId = interaction.customId.split('_').pop();

        const modal = new ModalBuilder()
          .setCustomId(`manage_modal_${isAdd ? 'add' : 'remove'}_${userId}`)
          .setTitle(isAdd ? 'Ajouter des RR' : 'Retirer des RR');

        const rrInput = new TextInputBuilder()
          .setCustomId('rr_amount')
          .setLabel('Combien de RR ?')
          .setStyle(TextInputStyle.Short)
          .setRequired(true);

        modal.addComponents(new ActionRowBuilder().addComponents(rrInput));
        return interaction.showModal(modal);
      }

      if (interaction.customId?.startsWith('manage_reset_')) {
  await interaction.deferReply({
    flags:
    MessageFlags.Ephemeral |
    MessageFlags.IsComponentsV2
  });

  const userId = interaction.customId.split('_').pop();

  await setPlayerPoints(userId, {
    rr: 0,
    games: 0,
    wins: 0,
    timeouts: 0
  });

  await updateleaderboardEmbed();

  return simpleEditReply(
  interaction,
  `🔄 Stats reset pour <@${userId}> (0 RR, 0 games, 0 wins).`
);
}

if (interaction.isButton() && interaction.customId === 'toggle_notif_pp') {
  const roleId = ROLE_NOTIF_PP;
  const member = interaction.member;

  if (!member || !member.roles) {
    return simpleReply(
      interaction,
      '❌ Membre introuvable.'
    );
  }

  const hasRole = member.roles.cache.has(roleId);

  try {
    if (hasRole) {
      await member.roles.remove(roleId);

      return simpleReply(
        interaction,
        '🔕 Tu ne recevras plus les notifications PP.'
      );

    } else {
      await member.roles.add(roleId);

      return simpleReply(
        interaction,
        '🔔 Tu recevras désormais les notifications PP.'
      );
    }

  } catch (err) {
    console.error(err);

    return simpleReply(
      interaction,
      '❌ Impossible de modifier ton rôle de notification.'
    );
  }
}

// ✅ Sécurité UNIQUEMENT pour les interactions qui ont un customId (boutons / menus)
if (interaction.isButton()) {

  const gameButtons = [
    'join_game',
    'pp_reping',
    'change_map',
    'start',
    'cancel_registration',
    'spectate',
    'attack_win',
    'defense_win',
    'cancel_game'
  ];

  if (gameButtons.includes(interaction.customId) && !game) {
  return simpleReply(
    interaction,
    "❌ Cette partie n'existe plus."
  );
}

  const ownerOnlyButtons = [
    'pp_reping',
    'start',
    'cancel_registration',
    'attack_win',
    'defense_win',
    'cancel_game'
  ];
  if (
  ownerOnlyButtons.includes(interaction.customId) &&
  !canManageThisGame
) {
  return simpleReply(
    interaction,
    '⛔ Seul le créateur de cette partie peut utiliser ce bouton.'
  );
}

  const verifiedOnly = ['spectate'];

  if (
  verifiedOnly.includes(interaction.customId) &&
  !isVerified
) {
  return simpleReply(
    interaction,
    '⛔ Seuls les membres Vérifiés peuvent observer.'
  );
}
}

    const waitingVC = game ? interaction.guild.channels.cache.get(game.waitingVC) : null;

    async function moveVerifiedToVC(member, vc) {
      if (!member || !vc) return;
      const originalLimit = vc.userLimit;

      try {
        if (vc.userLimit > 0 && vc.members.size >= vc.userLimit) {
          await vc.edit({ userLimit: vc.members.size + 1 });
        }
        if (!member.voice.channelId) {
  throw new Error(
    `Le membre ${member.id} n'est connecté à aucun vocal.`
  );
}

await member.voice.setChannel(vc);
      } finally {
        if (vc.editable) {
          await vc.edit({ userLimit: originalLimit }).catch(() => {});
        }
      }
    }

// ── RÉÉQUILIBRAGE PP ──
const isPPRebalanceContext =
  interaction.isMessageContextMenuCommand() &&
  interaction.commandName === 'Rééquilibrer';

if (
  isPPRebalanceContext ||
  interaction.customId?.startsWith('pp_rebalance_')
) {
  if (
    interaction.guildId !== process.env.GUILD_ID
  ) {
    return simpleReply(
      interaction,
      'Commande indisponible sur ce serveur.'
    );
  }

  const match = interaction.customId?.match(
    /^pp_rebalance_(random|duo)_(.+)$/
  );

  if (!isPPRebalanceContext && !match) return;

  if (
    isPPRebalanceContext &&
    interaction.targetMessage?.author?.id !== client.user.id
  ) {
    return simpleReply(
      interaction,
      'Sélectionne le message de la PP en cours.'
    );
  }

  const action = isPPRebalanceContext
    ? 'open'
    : match[1];

  const target = gamesData.games.find(g =>
    g.channelId === interaction.channelId &&
    (
      isPPRebalanceContext
        ? g.manageMessageId === interaction.targetMessage.id
        : g.id === match[2]
    )
  );

  if (!target || !canRebalancePP(target)) {
    return simpleReply(
      interaction,
      'Rééquilibrage indisponible : partie introuvable ou délai de préparation dépassé.'
    );
  }

  if (
    interaction.user.id !== target.creatorId &&
    interaction.user.id !== BOT_OWNER_ID
  ) {
    return simpleReply(
      interaction,
      'Seul le créateur de la partie peut rééquilibrer.'
    );
  }

  if (isPPRebalanceContext) {

    const options = [
      ...target.attackers,
      ...target.defenders
    ].map(p => ({
      label: (
        interaction.guild.members.cache.get(p.id)?.displayName ||
        p.id
      ).slice(0, 100),
      value: p.id
    }));

    return interaction.reply({
      components: [
        new ContainerBuilder()

          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              '## Rééquilibrer\n' +
              '-# À utiliser uniquement avant de démarrer la partie sur VALORANT.'
            )
          )

          .addActionRowComponents(
            new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                .setCustomId(`pp_rebalance_random_${target.id}`)
                .setLabel('Nouvel équilibrage')
                .setStyle(ButtonStyle.Secondary)
            )
          )

          .addActionRowComponents(
            new ActionRowBuilder().addComponents(
              new StringSelectMenuBuilder()
                .setCustomId(`pp_rebalance_duo_${target.id}`)
                .setPlaceholder('Sélectionner un duo')
                .setMinValues(2)
                .setMaxValues(2)
                .addOptions(options)
            )
          )
      ],

      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });
  }

  if (!(
    (action === 'random' && interaction.isButton()) ||
    (action === 'duo' && interaction.isStringSelectMenu())
  )) return;

  if (gameLocks[target.id]) {
    return simpleReply(
      interaction,
      'Une opération est déjà en cours.'
    );
  }

  gameLocks[target.id] = true;

  try {
    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    await ppSpectatorUpdateQueues.get(target.id)?.catch(() => {});

    if (!canRebalancePP(target)) {
      throw new Error('Délai de préparation dépassé.');
    }

    await rebalancePP(
      interaction,
      target,
      action === 'duo' ? interaction.values : []
    );

    await simpleEditReply(
      interaction,
      '✅ Équipes rééquilibrées.'
    );

  } catch (error) {
    console.error('Rééquilibrage PP :', error);

    if (interaction.deferred) {
      await simpleEditReply(
        interaction,
        '❌ Rééquilibrage impossible : ' + error.message
      ).catch(console.error);
    }

  } finally {
    delete gameLocks[target.id];
  }

  return;
}

    // ── RELANCE : demander un NOUVEAU code, sans réutiliser l'ancien ──
if (interaction.isButton() && interaction.customId === 'pp_relaunch') {
  const authorized = interaction.user.id === BOT_OWNER_ID ||
    interaction.member?.roles?.cache?.has(ORGANIZER_ROLE_ID);
  if (!authorized) return simpleReply(interaction, '⛔ Seuls les organisateurs peuvent relancer une partie.');
  return interaction.showModal(
    new ModalBuilder()
      .setCustomId('pp_relaunch_modal')
      .setTitle('Relancer une partie')
      .addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId('valorant_code')
            .setLabel('Nouveau code de groupe Valorant')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMinLength(6)
            .setMaxLength(6)
        )
      )
  );
}

    // ── MODAL SUBMIT ──
if (
  interaction.isModalSubmit() &&
  interaction.customId === 'pp_relaunch_modal'
) {
  const authorized = interaction.user.id === BOT_OWNER_ID ||
    interaction.member?.roles?.cache?.has(ORGANIZER_ROLE_ID);

  if (!authorized) {
    return simpleReply(
      interaction,
      '⛔ Seuls les organisateurs peuvent relancer une partie.'
    );
  }

  if (interaction.replied || interaction.deferred) return;

  await interaction.deferReply({
    flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2
  });

  const valorantCode = interaction.fields.getTextInputValue('valorant_code').trim();
  if (valorantCode.length !== 6) {
    return simpleEditReply(interaction, '❌ Le code de groupe doit contenir 6 caractères.');
  }

const verifiedRole = interaction.guild.roles.cache.get(
  ROLE_VALORANT
);

  if (!verifiedRole) {
  return simpleEditReply(
    interaction,
    "⚠️ Le rôle VALORANT n'existe pas"
  );
}

  // Empêche deux créations simultanées par le même organisateur.
  const creationKey = `${interaction.guildId}:${interaction.user.id}`;
  if (ppCreationLocks.has(creationKey)) {
    return simpleEditReply(interaction, '⏳ Une création de partie est déjà en cours.');
  }
  ppCreationLocks.add(creationKey);
  let createdWaitingVC = null;
  let createdMessage = null;
  let gamePersisted = false;
  try {
const category = await interaction.guild.channels.fetch(
  VALORANT_LOBBY_CATEGORY_ID
);

if (!category || category.type !== ChannelType.GuildCategory) {
  throw new Error('Catégorie LOBBY VALORANT introuvable.');
}

      const waitingVC = await interaction.guild.channels.create({
        name: `┃préparation ${valorantCode.toUpperCase()}`,
        type: 2,
        parent: category.id,
        userLimit: 10,
        permissionOverwrites: [
          { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect] },
          {
  id: verifiedRole.id,
  allow: [
    PermissionsBitField.Flags.ViewChannel,
    PermissionsBitField.Flags.Speak,
    PermissionsBitField.Flags.Connect
  ]
},
{
  id: client.user.id,
  allow: [
    PermissionsBitField.Flags.ViewChannel,
    PermissionsBitField.Flags.Connect,
    PermissionsBitField.Flags.MoveMembers
  ]
},
          ...(MOD_ROLE_ID ? [{
            id: MOD_ROLE_ID,
            allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.MoveMembers]
          }] : [])
        ]
      });

      createdWaitingVC = waitingVC;

      if (!Array.isArray(maps) || maps.length === 0) {
  return simpleEditReply(
    interaction,
    '❌ Impossible de créer la partie : aucune map configurée.'
  );
}

const map = maps[Math.floor(Math.random() * maps.length)];

      const container = buildAnnounceContainer({
  waitingVCId: waitingVC.id,
  mode: '5v5',
  code: valorantCode,
  organisateur: interaction.member.displayName,
  remaining: 10,
  votes: 0,
  needed: 6,
  playersText: '-# ᴀᴜᴄᴜɴ',
  mapName: map.name,
  mapImage: map?.image,
  footerIcon: interaction.user.displayAvatarURL({
  size: 256
})
});

const row = new ActionRowBuilder().addComponents(

  new ButtonBuilder()
    .setCustomId('change_map')
    .setLabel('Voter pour changer la map')
    .setStyle(ButtonStyle.Secondary),

  new ButtonBuilder()
    .setCustomId('start')
    .setLabel('Équilibrer les équipes')
    .setStyle(ButtonStyle.Secondary),

  new ButtonBuilder()
    .setCustomId('pp_reping')
    .setLabel('Reping')
    .setStyle(ButtonStyle.Secondary),

  new ButtonBuilder()
    .setCustomId('cancel_registration')
    .setLabel('Annuler la partie')
    .setStyle(ButtonStyle.Secondary)
);

// Les boutons sont intégrés DANS le container V2
container.addActionRowComponents(row);

const msg = await interaction.channel.send({
  components: [container],
  files: [{
    attachment: `./assets/maps/${map.image}`,
    name: map.image
  }],
  flags: MessageFlags.IsComponentsV2
});

      createdMessage = msg;

const newGame = {
        id: msg.id,
        messageId: msg.id,
        channelId: interaction.channel.id,
        valorantCode,
        categoryId: category.id,
        waitingVC: waitingVC.id,
        players: [],
        spectators: {},
        mapName: map.name,
        mapImage: map.image,
        changeMapVotes: [],
        locks: {},
        creatorId: interaction.user.id,
        creatorName: interaction.member.displayName,
        creatorAvatar: interaction.user.displayAvatarURL({
  size: 256
}),
      };

// Enregistrer immédiatement avant toute opération lente ou événement vocal.
await saveGame(newGame);
await setConfigValue(`ppTest_${newGame.id}`, TEST_MODE);
gamePersisted = true;
gamesData.games.push(newGame);
await sortValorantVoiceChannels(interaction.guild)
  .catch(console.error);

await dispatchPPWaitingQueue(interaction.guild);

// Répondre à /pp avant la mise à jour cosmétique du container.
await simpleEditReply(interaction, '✅ Partie créée.');
updateRegistrationEmbed(interaction.guild, newGame).catch(err =>
  console.error('Erreur mise à jour annonce PP :', err)
);
return;
  } catch (err) {
    console.error('Erreur création PP :', err);
    if (!gamePersisted) {
      // Ne laisser ni annonce orpheline ni catégorie vide après un échec.
      if (createdMessage) await createdMessage.delete().catch(() => {});
 if (createdWaitingVC) {
  await createdWaitingVC.delete().catch(() => {});
}
    }
    if (interaction.deferred && !interaction.replied) {
      await simpleEditReply(interaction, '❌ Création impossible. Vérifie les logs du bot.').catch(() => {});
    }
    return;
  } finally {
    ppCreationLocks.delete(creationKey);
  }
    }

// ── SELECT MENU OBSERVER ──
if (
  interaction.isStringSelectMenu() &&
  interaction.customId?.startsWith('spectate_select_')
) {

  await interaction.deferUpdate();

  if (!isVerified) {
    return simpleEditReply(
      interaction,
      '⛔ Seuls les Vérifiés peuvent observer.'
    );
  }

  if (!game) {
    return simpleEditReply(
      interaction,
      "❌ Cette partie n'existe plus."
    );
  }


    const isPlayerInGame =
    game.players?.includes(interaction.user.id) ||
    game.attackers?.some(p => p.id === interaction.user.id) ||
    game.defenders?.some(p => p.id === interaction.user.id);

  if (isPlayerInGame) {
    return simpleEditReply(
      interaction,
      '⛔ Tu participes à cette partie : impossible de passer spectateur.'
    );
  }

  const choice = interaction.values[0];
  if (!['attack', 'defense'].includes(choice)) {
  return simpleEditReply(
    interaction,
    '❌ Choix de spectateur invalide.'
  );
}

  const att =
    interaction.guild.channels.cache.get(game.attVC);

  const def =
    interaction.guild.channels.cache.get(game.defVC);

  const vc =
    choice === 'attack' ? att : def;

  if (!vc) {
    return simpleEditReply(
      interaction,
      '❌ Aucun salon disponible'
    );
  }

  if (
  !gamesData.games.includes(game) ||
  gameLocks[game.id] ||
  !isEligiblePPMember(interaction.member) ||
  isMemberInPP(interaction.user.id)
) {
  return simpleEditReply(
    interaction,
    '❌ Tu ne peux plus rejoindre cette partie en tant que spectateur.'
  );
}

if (!game.spectators) {
  game.spectators = {};
}

// Le spectateur doit être enregistré AVANT le déplacement vocal.
game.spectators[interaction.user.id] = choice;

await markAsSpectator(interaction.member);

try {
  await moveVerifiedToVC(interaction.member, vc);
} catch (err) {
  delete game.spectators[interaction.user.id];

  await restoreSpectatorNickname(interaction.member);

  console.error(
    `❌ Déplacement spectateur impossible : ${interaction.user.id}`,
    err
  );

  return simpleEditReply(
    interaction,
    '❌ Impossible de rejoindre le vocal spectateur.'
  );
}

saveGameDebounced(game);

await updatePPSpectators(
  interaction.guild,
  game
);

  return simpleEditReply(
    interaction,
    `✅ Tu observes les ${
      choice === 'attack'
        ? 'attaquants'
        : 'défenseurs'
    } !`
  );
}

if (interaction.isButton()) {
      switch (interaction.customId) {

        case 'pp_reping': {
  if (
    game.manageMessageId ||
    game.attackers?.length ||
    game.defenders?.length ||
    gameLocks[game.id]
  ) {
    return simpleReply(
      interaction,
      'Le matchmaking n’est plus disponible.'
    );
  }

  const getRemaining = () => {
    const prep = interaction.guild.channels.cache.get(
      game.waitingVC
    );

    if (!prep) return 0;

    return Math.max(
      0,
      10 - Math.max(
        game.players?.length || 0,
        prep.members.size
      )
    );
  };

  if (getRemaining() === 0) {
    return simpleReply(
      interaction,
      'La partie est déjà complète.'
    );
  }

  const role = interaction.guild.roles.cache.get(
    ROLE_NOTIF_PP
  );

  const botPermissions = interaction.channel.permissionsFor(
    interaction.guild.members.me
  );

  if (
    !role ||
    (
      !role.mentionable &&
      !botPermissions?.has(
        PermissionFlagsBits.MentionEveryone
      )
    )
  ) {
    return simpleReply(
      interaction,
      'Boombot ne peut pas mentionner le rôle de notification.'
    );
  }

  const guildId = interaction.guildId;
  const now = Date.now();

  const lastPing = Math.max(
    interaction.message.createdTimestamp,
    ppRepingCooldowns.get(guildId) || 0
  );

  const retryAt = lastPing + PP_REPING_COOLDOWN;

  if (now < retryAt) {
    return simpleReply(
      interaction,
      'Tu pourras relancer les notifications <t:' +
        Math.ceil(retryAt / 1000) + ':R>.'
    );
  }

  const previous = ppRepingCooldowns.get(guildId);

  ppRepingCooldowns.set(guildId, now);
  gameLocks[game.id] = true;

  let sent = false;

  try {
    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    const remaining = getRemaining();

    if (
      !gamesData.games.includes(game) ||
      game.manageMessageId ||
      game.attackers?.length ||
      game.defenders?.length ||
!remaining
    ) {
      return simpleEditReply(
        interaction,
        'La partie n’est plus disponible ou est complète.'
      );
    }

    const repingMessage = await interaction.message.reply({
      content:
        `-# <@&${ROLE_NOTIF_PP}> · **${remaining}** place${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''} — Rejoins <#${SERVER.WAITING_ROOM_ID}>`,

      allowedMentions: {
        parse: [],
        roles: [ROLE_NOTIF_PP],
        repliedUser: false
      }
    });

    sent = true;

await cleanupPPReping(
  interaction.guild,
  game,
  repingMessage.id
).catch(console.error);

    return simpleEditReply(
      interaction,
      'Notifications PP renvoyées.'
    );

  } catch (error) {
    console.error('[PP] Reping :', error);

    if (interaction.deferred) {
      return simpleEditReply(
        interaction,
        'Impossible de renvoyer les notifications.'
      );
    }

    throw error;

  } finally {
  delete gameLocks[game.id];

  dispatchPPWaitingQueue(interaction.guild)
    .catch(console.error);

  if (!sent) {
      if (previous === undefined) {
        ppRepingCooldowns.delete(guildId);
      } else {
        ppRepingCooldowns.set(guildId, previous);
      }
    }
  }
}
        
case 'join_game': {
  if (!isEligiblePPMember(interaction.member)) {
    return simpleReply(
      interaction,
      'Tu dois finaliser ton inscription VALORANT.'
    );
  }

  return simpleReply(
    interaction,
    `Rejoins <#${SERVER.WAITING_ROOM_ID}>.\n` +
    'Les places sont attribuées automatiquement dans l’ordre d’arrivée.'
  );
}

        case 'change_map': {
          if (!game) {
if (game.attackers?.length || game.defenders?.length) {
  return simpleReply(
    interaction,
    '⛔ La partie est déjà lancée. Impossible de changer la map.'
  );
}
  return simpleReply(
    interaction,
    "❌ Cette partie n'existe plus."
  );
}

          const voterId = interaction.user.id;
          if (!game.players.includes(voterId)) {
  return simpleReply(
    interaction,
    '⛔ Tu dois participer à cette partie pour voter.'
  );
}
          if (!game.players.includes(voterId)) {
  return simpleReply(
    interaction,
    '⛔ Seuls les joueurs inscrits peuvent voter pour changer la map.'
  );
}
          const prepVC = interaction.guild.channels.cache.get(game.waitingVC);
          const inPrepVC = prepVC?.members?.has(voterId);

          if (!inPrepVC) {
  return simpleReply(
    interaction,
    '❌ Tu dois être dans le vocal de préparation pour voter.'
  );
}

if (!game.changeMapVotes) game.changeMapVotes = [];

if (game.changeMapVotes.includes(voterId)) {
  return simpleReply(
    interaction,
    '✅ Tu as déjà voté pour changer la map.'
  );
}

game.changeMapVotes.push(voterId);

          const needed = 6;
          const votes = game.changeMapVotes.length;

          if (votes >= needed) {
            if (!Array.isArray(maps) || maps.length === 0) {
  return simpleReply(
    interaction,
    '❌ Aucune map disponible dans la configuration.'
  );
}

const currentName = game.mapName;
const pool = maps.filter(m => m.name !== currentName);
            const newMap = pool.length ? pool[Math.floor(Math.random() * pool.length)] : maps[Math.floor(Math.random() * maps.length)];

            game.mapName = newMap.name;
            game.mapImage = newMap.image;
            game.changeMapVotes = [];
            saveGameDebounced(game);

            await updateRegistrationEmbed(interaction.guild, game);

            return simpleReply(
  interaction,
  `🗺️ **Map changée !** Nouvelle map : **${game.mapName}** (votes reset)`
);
          }

          await saveGame(game);
          await updateRegistrationEmbed(interaction.guild, game);

          return simpleReply(
  interaction,
  `✅ Vote enregistré (${votes}/${needed}).`
);
        }

case 'cancel_registration': {
  if (
    ppDispatchLocks.has(interaction.guild.id) ||
    gameLocks[game.id]
  ) {
    return simpleReply(
      interaction,
      '⏳ Une opération est déjà en cours. Réessaie dans quelques secondes.'
    );
  }

  gameLocks[game.id] = true;

try {
  await returnPPMembersToQueue(
    interaction.guild,
    game
  );

  const toDelete = [
  game.attVC,
  game.defVC,
  game.waitingVC,
  game.categoryId !== VALORANT_LOBBY_CATEGORY_ID
    ? game.categoryId
    : null
].filter(Boolean);

for (const id of toDelete) {
  const ch = interaction.guild.channels.cache.get(id);

  if (!ch || id === SERVER.WAITING_ROOM_ID) continue;

  if (ch.isVoiceBased() && ch.members.size > 0) {
    console.warn(`⚠️ Vocal ${id} conservé : encore occupé.`);
    continue;
  }

  if (
    ch.type === ChannelType.GuildCategory &&
    interaction.guild.channels.cache.some(
      channel => channel.parentId === ch.id
    )
  ) continue;

  await ch.delete().catch(console.error);
}
          const registrationMsg = await interaction.channel.messages.fetch(game.messageId || game.id).catch(() => null);
          if (registrationMsg?.deletable) {
            registrationMsg.delete().catch(() => {});
          }

       await cleanupPPReping(
  interaction.guild,
  game
).catch(console.error);

gamesData.games = gamesData.games.filter(g => g.id !== game.id);
await deleteGame(game.id);

          try {
  if (!interaction.replied && !interaction.deferred) {
    await simpleReply(
      interaction,
      "❌ Partie annulée : joueurs/spectateurs renvoyés en salle d'attente."
    );
  } else {
    await interaction.followUp({
      components: [
        buildSimpleContainer(
          "❌ Partie annulée : joueurs/spectateurs renvoyés en salle d'attente."
        )
      ],
      flags:
        MessageFlags.Ephemeral |
        MessageFlags.IsComponentsV2
    });
  }
} catch {}

    break;

  } finally {
    delete gameLocks[game.id];

    dispatchPPWaitingQueue(interaction.guild)
      .catch(console.error);
  }
}

case 'start': {
  if (ppDispatchLocks.has(interaction.guild.id)) {
    return simpleReply(
      interaction,
      '⏳ Des joueurs sont en cours de transfert. Réessaie dans quelques secondes.'
    );
  }

  if (game && gameLocks[game.id]) {
    return simpleReply(
      interaction,
      '⏳ Une opération est déjà en cours.'
    );
  }

  if (game) gameLocks[game.id] = true;

  try {


    if (!game) {
  return simpleReply(
    interaction,
    '❌ Cette partie est introuvable.'
  );
}

if (game.attackers?.length || game.defenders?.length) {
  return simpleReply(
    interaction,
    '❌ Cette partie est déjà lancée.'
  );
}

const currentPreparation =
  interaction.guild.channels.cache.get(game.waitingVC);

if (!currentPreparation) {
  return simpleReply(
    interaction,
    '❌ Le salon de préparation est introuvable.'
  );
}

game.players = [...new Set(game.players || [])]
  .filter(id => currentPreparation.members.has(id))
  .filter(id =>
    isEligiblePPMember(
      currentPreparation.members.get(id)
    )
  );

game.changeMapVotes = (game.changeMapVotes || [])
  .filter(id => game.players.includes(id));

if (
  (!TEST_MODE && game.players.length !== 10) ||
  (TEST_MODE && game.players.length < 1)
) {
  saveGameDebounced(game);

  scheduleRegistrationUpdate(
    interaction.guild,
    game
  );

  return simpleReply(
    interaction,
    `❌ Nombre de joueurs insuffisant : **${game.players.length}/10**.`
  );
}



await interaction.deferReply({
  flags: MessageFlags.Ephemeral
});

const sortedPlayers = await getPPBalancePlayers(
  interaction.guild,
  game.players
);

const balanced = balancePPTeams(sortedPlayers);

if (
  game.players.some(id =>
    interaction.guild.members.cache.get(id)
      ?.voice.channelId !== game.waitingVC
  )
) {
  return simpleEditReply(
    interaction,
    'Un joueur a quitté le vocal de préparation. Relance le lancement.'
  );
}

const registrationMsg = await interaction.channel.messages
  .fetch(game.messageId || game.id)
  .catch(() => null);

if (registrationMsg?.deletable) {
  registrationMsg.delete().catch(() => {});
}
          if (
  !TEST_MODE &&
  (balanced.attackers.length !== 5 || balanced.defenders.length !== 5)
) {
  return simpleEditReply(
    interaction,
    '❌ Erreur équilibrage : impossible de créer un vrai 5v5.'
  );
}

          game.attackers = balanced.attackers.map(p => ({ id: p.id, member: p.member }));
          game.defenders = balanced.defenders.map(p => ({ id: p.id, member: p.member }));

          const attSum = balanced.attackers.reduce((sum, p) => sum + p.rankValue, 0);
          const defSum = balanced.defenders.reduce((sum, p) => sum + p.rankValue, 0);
          console.log(`Équilibrage — Attaquants: ${attSum} | Défenseurs: ${defSum} | Diff: ${Math.abs(attSum - defSum)}`);

          const everyoneRole = interaction.guild.roles.everyone;
          const category = await interaction.guild.channels.fetch(
  VALORANT_LOBBY_CATEGORY_ID
);

if (!category || category.type !== ChannelType.GuildCategory) {
  throw new Error('Catégorie LOBBY VALORANT introuvable.');
}

          for (const id of [game.attVC, game.defVC]) {
            const ch = interaction.guild.channels.cache.get(id);
            if (ch) await ch.delete().catch(() => {});
          }

          const attVC = await interaction.guild.channels.create({
            name: '┃attaquants',
            type: 2,
            parent: category.id,
            userLimit: 5,
            permissionOverwrites: [
              { id: everyoneRole.id, deny: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect] },
              { id: ROLE_VALORANT, allow: [PermissionsBitField.Flags.ViewChannel], deny: [PermissionsBitField.Flags.Connect] },
              ...game.attackers.map(p => ({
                id: p.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak]
              })),
            ],
          });

          const defVC = await interaction.guild.channels.create({
            name: '┃défenseurs',
            type: 2,
            parent: category.id,
            userLimit: 5,
            permissionOverwrites: [
              { id: everyoneRole.id, deny: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect] },
              { id: ROLE_VALORANT, allow: [PermissionsBitField.Flags.ViewChannel], deny: [PermissionsBitField.Flags.Connect] },
              ...game.defenders.map(p => ({
                id: p.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.Speak]
              })),
            ],
          });

          game.attVC = attVC.id;
          game.defVC = defVC.id;

          await saveGame(game);

          await sortValorantVoiceChannels(interaction.guild)
  .catch(console.error);

       

                   // Déplacement progressif des joueurs et spectateurs
          const membersToMove = new Map();

          for (const p of game.attackers) {
            membersToMove.set(p.id, attVC);
          }

          for (const p of game.defenders) {
            membersToMove.set(p.id, defVC);
          }



          // Déplacement séquentiel : vérifie le salon réel et retente une fois
          // en cas d'échec Discord, sans modifier les équipes calculées.
async function movePPMember(member, destination) {
  if (!member?.voice?.channelId || !destination) return false;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      if (member.voice.channelId === destination.id) return true;

      if (member.voice.channelId !== game.waitingVC) return false;

      await member.voice.setChannel(
        destination,
        'Répartition vocale PP'
      );

      return true;

    } catch (err) {
      if (attempt === 1) {
        console.error(
          `❌ Déplacement vocal PP ${member.id} :`,
          err
        );
      }
    }
  }

  return false;
}

          for (const [id, destination] of membersToMove) {
            try {
              const member =
                interaction.guild.members.cache.get(id) ||
                await interaction.guild.members.fetch(id).catch(() => null);

              if (!member?.voice?.channelId) continue;
              if (member.voice.channelId === destination.id) continue;

              await movePPMember(member, destination);

            } catch (err) {
              console.error(
                `❌ Déplacement PP impossible pour ${id} :`,
                err
              );
            }
          }

          const prepVC = interaction.guild.channels.cache.get(game.waitingVC);

          if (prepVC) {
            // Récupère les membres encore présents
            const remainingMembers = [...prepVC.members.values()];

            // Nouvelle tentative de déplacement
            for (const member of remainingMembers) {
              const isAttacker = game.attackers.some(
                p => p.id === member.id
              );

              const isDefender = game.defenders.some(
                p => p.id === member.id
              );

              const spectatorChoice = game.spectators?.[member.id];

              const destination = isAttacker
                ? attVC
                : isDefender
                  ? defVC
                  : spectatorChoice === 'attack'
                    ? attVC
                    : spectatorChoice === 'defense'
                      ? defVC
                      : null;

              if (!destination) continue;

              try {
                await movePPMember(member, destination);
              } catch (err) {
                console.error(
                  `❌ Déplacement impossible pour ${member.id} :`,
                  err
                );
              }
            }

            // Actualise les états vocaux avant de supprimer le salon.
            await interaction.guild.members.fetch({ withPresences: false }).catch(() => {});
            // Ne supprime le vocal que lorsqu'il est vide
            const updatedPrepVC =
              await interaction.guild.channels.fetch(game.waitingVC)
                .catch(() => null);

            if (updatedPrepVC && updatedPrepVC.members.size === 0) {
              await updatedPrepVC.delete().catch(err =>
                console.error('Erreur suppression vocal préparation :', err)
              );
            }
          }

const participantIds = [
  ...new Set([
    ...game.attackers.map(player => player.id),
    ...game.defenders.map(player => player.id)
  ])
];

let annotations = new Map();

try {
annotations = await getPPPlayerAnnotations(
  interaction.guild,
  participantIds,
  game
);
} catch (error) {
  console.error(
    'Erreur récupération inscriptions PP :',
    error
  );
}

const sortTeamByRank = (team, teamEmoji) => {
  const data = [];

  for (const player of team) {
    const member =
      interaction.guild.members.cache.get(player.id);

    const rankRole = member?.roles.cache
      .filter(role => RANK_ORDER[role.name] !== undefined)
      .sort((a, b) => RANK_ORDER[a.name] - RANK_ORDER[b.name])
      .first();

    const rankValue = rankRole
      ? RANK_ORDER[rankRole.name]
      : 999;

    const rankEmoji = rankRole
      ? rankEmojis[rankRole.name]
      : rankEmojis.Unranked;

    data.push({
      id: player.id,
      rankValue,
      rankEmoji,
      communityBadge: getPPCommunityBadge(member),
annotation: annotations.get(player.id) || ''
    });
  }

  data.sort((a, b) => a.rankValue - b.rankValue);

  return data.map(p =>
    `${teamEmoji} ${p.rankEmoji || ''} <@${p.id}>${p.communityBadge || ''}` +
    (p.annotation ? ` *${p.annotation}*` : '')
  ).join('\n') || 'Aucun';
};

const attackersText = sortTeamByRank(
  game.attackers,
  PP_TEAM_EMOJIS.ATTACK
);

const defendersText = sortTeamByRank(
  game.defenders,
  PP_TEAM_EMOJIS.DEFENSE
);     





const gameContainer = buildInGameContainer({
  attackersText,
  defendersText,
  mapName: game.mapName,
  mapImage: game.mapImage,
  footerText: interaction.member.displayName,
  guild: interaction.guild
});


const buttons = new ActionRowBuilder().addComponents(

  new ButtonBuilder()
  .setCustomId('attack_win')
  .setLabel('Attaquants')
  .setEmoji({ id: EMOJIS.GAME_BUTTON_1_ID })
  .setStyle(ButtonStyle.Secondary),
  
new ButtonBuilder()
    .setCustomId('spectate')
    .setLabel('Observer la partie')
    .setEmoji({ id: '1466971941490528430' })
    .setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
  .setCustomId('defense_win')
  .setLabel('Défenseurs')
  .setEmoji({ id: EMOJIS.GAME_BUTTON_2_ID })
  .setStyle(ButtonStyle.Secondary),

  new ButtonBuilder()
    .setCustomId('cancel_game')
    .setLabel('Annuler la partie')
    .setStyle(ButtonStyle.Secondary)
);

gameContainer.addActionRowComponents(buttons);

const inGameMsg = await interaction.channel.send({
  components: [gameContainer],
  files: [{
    attachment: `./assets/maps/${game.mapImage}`,
    name: game.mapImage
  }],
  flags: MessageFlags.IsComponentsV2
});

game.manageMessageId = inGameMsg.id;
await saveGame(game);

await cleanupPPReping(
  interaction.guild,
  game
).catch(console.error);
await simpleEditReply(
  interaction,
  '✅ Partie lancée'
);


    break;

  } finally {
    if (game) delete gameLocks[game.id];

    dispatchPPWaitingQueue(interaction.guild)
      .catch(console.error);
  }
}

        case 'spectate': {

          if (!game || !game.attVC || !game.defVC) {
  return simpleReply(
    interaction,
    "❌ Cette partie n'est plus disponible."
  );
}
if (
  !interaction.member.roles.cache.has(ROLE_VERIFIE) ||
  !interaction.member.roles.cache.has(ROLE_VALORANT) ||
  !getMemberRankKey(interaction.member)
) {
  return simpleReply(
    interaction,
    '❌ Tu dois finaliser ton inscription VALORANT avant de pouvoir observer une partie.'
  );
}

  if (isMemberInPP(interaction.user.id)) {
  return simpleReply(
    interaction,
    '❌ Tu participes déjà à une partie personnalisée.'
  );
}

  const selectMenu = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(`spectate_select_${game.id}`)
      .setPlaceholder('Assure toi d\'être dans un salon vocal !')
      .addOptions([
        { label: 'Observer les attaquants', value: 'attack' },
        { label: 'Observer les défenseurs', value: 'defense' }
      ])
  );

  return interaction.reply({
  components: [selectMenu],
  flags:
    MessageFlags.Ephemeral |
    MessageFlags.IsComponentsV2
});
}

        case 'attack_win':
        case 'defense_win':
        case 'cancel_game': {
          await interaction.deferUpdate();
          if (!game) return;

          if (gameLocks[game.id]) return;
          gameLocks[game.id] = true;

          try {
            const WAITING_ROOM_ID = SERVER.WAITING_ROOM_ID;
            const waitingVC = interaction.guild.channels.cache.get(WAITING_ROOM_ID);

            if (!waitingVC) {
              console.warn("⚠️ Lobby principal introuvable : nettoyage sans déplacement.");
            }


            // Le statut test reste associé à cette partie même après un redémarrage.
            // Une ancienne partie créée en mode test est également reconnue tant
            // que TEST_MODE=true (utile pour annuler la partie bloquée).
            const isTestGame = TEST_MODE ||
              (await getConfigValue(`ppTest_${game.id}`, false)) === true;



            if (
  interaction.customId !== 'cancel_game' &&
  (!Array.isArray(game.attackers) ||
   !Array.isArray(game.defenders) ||
   (!isTestGame && (game.attackers.length !== 5 || game.defenders.length !== 5)))
) {
  console.error(
    `❌ Résultat refusé : équipes invalides pour ${game.id}`
  );
  return;
}

const attackers =
  (game.attackers || []).map(p => p.id);

const defenders =
  (game.defenders || []).map(p => p.id);

const allPlayers = [
  ...attackers,
  ...defenders
];

if (
  interaction.customId !== 'cancel_game' &&
  (new Set(allPlayers).size !== allPlayers.length ||
   (!isTestGame && allPlayers.length !== 10))
) {
  console.error(
    `❌ Résultat refusé : joueurs dupliqués pour ${game.id}`
  );
  return;
}



   

if (interaction.customId === 'cancel_game') {

  await returnPPMembersToQueue(
  interaction.guild,
  game
);
  // Annulation toujours possible, même en mode test avec un seul joueur.
  // Nettoie également le salon de préparation s'il existe encore.
  for (const id of [game.attVC, game.defVC, game.waitingVC]) {
    const ch = interaction.guild.channels.cache.get(id);
    if (!ch) continue;

    if (ch.members.size > 0) {
      console.warn(`⚠️ Vocal ${id} conservé : encore occupé.`);
      continue;
    }

    await ch.delete().catch(console.error);
  }

  if (
  game.categoryId &&
  game.categoryId !== VALORANT_LOBBY_CATEGORY_ID
) {
    const category = interaction.guild.channels.cache.get(game.categoryId);

    if (
      category &&
      !interaction.guild.channels.cache.some(
        ch => ch.parentId === category.id
      )
    ) {
      await category.delete().catch(console.error);
    }
  }

  gamesData.games = gamesData.games.filter(
    g => g.id !== game.id
  );

  await deleteGame(game.id);
  dispatchPPWaitingQueue(interaction.guild)
  .catch(console.error);

if (game.manageMessageId) {
  const manageMsg = await interaction.channel.messages.fetch(game.manageMessageId).catch(() => null);
  if (manageMsg?.deletable) await manageMsg.delete().catch(() => {});
}

await setConfigValue(`ppTest_${game.id}`, false);
  await interaction.followUp({
    content: '✅ Partie annulée. Les salons vides ont été supprimés.',
    flags: MessageFlags.Ephemeral
  }).catch(console.error);
  break;
}

            const winningSide = interaction.customId === 'attack_win' ? 'attack' : 'defense';

const matchRR = {};
const pointsUpdates = [];

for (const playerId of allPlayers) {
if (isTestGame) {
  const member =
    interaction.guild.members.cache.get(playerId) ||
    await interaction.guild.members.fetch(playerId)
      .catch(() => null);

  const isWinner =
    (winningSide === 'attack' && attackers.includes(playerId)) ||
    (winningSide === 'defense' && defenders.includes(playerId));

  matchRR[playerId] = getPlayerRRDelta(member, isWinner);
  continue;
}

  const member =
    interaction.guild.members.cache.get(playerId) ||
    await interaction.guild.members.fetch(playerId).catch(() => null);

  const isWinner =
    (winningSide === 'attack' && attackers.includes(playerId)) ||
    (winningSide === 'defense' && defenders.includes(playerId));

  const delta = getPlayerRRDelta(member, isWinner);

  pointsUpdates.push({
    userId: playerId,
    delta,
    isWinner
  });

  matchRR[playerId] = delta;
}

let resultAnnotations = new Map();

try {
resultAnnotations = await getPPPlayerAnnotations(
  interaction.guild,
  allPlayers,
  game
);
} catch (error) {
  console.error('Erreur annotations résultats PP :', error);
}

// Une seule opération collective pour tous les joueurs.
if (!isTestGame) {
  const pointsApplied = await applyMatchPoints(
    game.id,
    pointsUpdates
  );

  // Actualiser les annotations après attribution des RR.
  try {
    resultAnnotations = await refreshPPResultAnnotations(
      interaction.guild,
      game,
      allPlayers
    );
  } catch (error) {
    console.error(
      'Erreur actualisation annotations résultats PP :',
      error
    );

    // Ne pas afficher des statistiques potentiellement obsolètes.
    resultAnnotations = new Map();
  }

  await commitPPAnnotationHistory(
  interaction.guild,
  game,
  allPlayers
).catch(error =>
  console.error(
    'Erreur sauvegarde historique annotations PP :',
    error
  )
);

  if (!pointsApplied) {
    console.warn(
      `⚠️ RR déjà attribués pour la partie ${game.id}`
    );
  }
  await updateleaderboardEmbed().catch(err =>
    console.error('Erreur update leaderboard après partie :', err)
  );
}

await returnPPMembersToQueue(
  interaction.guild,
  game
);

// Supprime les vocaux Attaquants / Défenseurs puis la catégorie
for (const id of [game.attVC, game.defVC, game.waitingVC]) {
  const ch = interaction.guild.channels.cache.get(id);
  if (!ch) continue;

  // Ne jamais supprimer un salon s'il reste des membres.
  if (ch.members.size > 0) {
    console.warn(
      `⚠️ Salon ${id} conservé : ${ch.members.size} membre(s) encore présents.`
    );
    continue;
  }

  await ch.delete().catch(err =>
    console.error(`Erreur suppression salon ${id} :`, err)
  );
}

if (
  game.categoryId &&
  game.categoryId !== VALORANT_LOBBY_CATEGORY_ID
) {
  const category = interaction.guild.channels.cache.get(game.categoryId);

  if (category) {
    const hasRemainingChannels = interaction.guild.channels.cache.some(
      channel => channel.parentId === category.id
    );

    if (!hasRemainingChannels) {
      await category.delete().catch(err =>
        console.error('Erreur suppression catégorie PP :', err)
      );
    }
  }
}



  

            const formatResultPlayers = async (ids) => {
  const data = [];

  for (const id of ids) {
    const member =
      interaction.guild.members.cache.get(id) ||
      await interaction.guild.members.fetch(id).catch(() => null);

    if (!member) continue;

    const rankRole = member.roles?.cache
  ?.filter(role => RANK_ORDER[role.name] !== undefined)
  .sort((a, b) => RANK_ORDER[a.name] - RANK_ORDER[b.name])
  .first();

    const rankValue = rankRole
      ? RANK_ORDER[rankRole.name]
      : 999;

    const rankEmoji = rankRole
      ? rankEmojis[rankRole.name]
      : rankEmojis.Unranked;

    const rrDisplay = formatRRDeltaEmoji(matchRR[id]);

data.push({
  id,
  rankValue,
  rankEmoji,
  rrDisplay,
  communityBadge: getPPCommunityBadge(member),
  annotation: resultAnnotations.get(id) || '',
  displayName: member.displayName
});
  }

  data.sort((a, b) => a.rankValue - b.rankValue);

  return data;
};



const formattedAttackers = await formatResultPlayers(attackers);

const formattedDefenders = await formatResultPlayers(defenders);


const resultContainer = buildResultContainer({
  attackers: formattedAttackers,
  defenders: formattedDefenders,
  mapName: game.mapName,
  mapImage: game.mapImage,
  validatedBy: interaction.member.displayName,
  winningSide,
  guild: interaction.guild,
  startedTimestamp: game.manageMessageId
    ? Number(
        (BigInt(game.manageMessageId) >> 22n) +
        1420070400000n
      )
    : null
});


await interaction.channel.send({
  components: [resultContainer],
  files: [{
    attachment: `./assets/maps/${game.mapImage}`,
    name: game.mapImage
  }],
  flags: MessageFlags.IsComponentsV2
});

// Supprimer le panneau de gestion uniquement après
// la publication réussie du résultat Discord.
if (game.manageMessageId) {
  const manageMsg = await interaction.channel.messages.fetch(game.manageMessageId).catch(() => null);
  if (manageMsg?.deletable) await manageMsg.delete().catch(() => {});
}

gamesData.games = gamesData.games.filter(
  g => g.id !== game.id
);

await deleteGame(game.id);
dispatchPPWaitingQueue(interaction.guild)
  .catch(console.error);
await setConfigValue(`ppTest_${game.id}`, false);
          } finally {
            delete gameLocks[game.id];
          }
          break;
        }
      }
    }


    if (
      interaction.isUserSelectMenu() &&
      interaction.customId === 'manage_select_player'
    ) {
      await interaction.deferUpdate();

      const targetMember = await interaction.guild.members
        .fetch(interaction.values[0])
        .catch(() => null);

      if (!targetMember || targetMember.user.bot) {
        return simpleEditReply(
          interaction,
          'Sélectionne un joueur du serveur.'
        );
      }

      const targetUser = targetMember.user;

      const userStats = await getPlayerPoints(
        targetUser.id
      );

      const displayName = escapeMarkdown(
        targetMember?.displayName ||
        targetUser.globalName ||
        targetUser.username
      );

      const manageContainer = new ContainerBuilder()
        .setAccentColor(0x242429)
        .addSectionComponents(
          new SectionBuilder()
            .addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                `## ${BADGES.ORGANIZER} GESTION DU JOUEUR\n` +
                `-# **${displayName}** (<@${targetUser.id}>)\n` +
                `-# RR : **${userStats.rr ?? 0}** · Parties : **${userStats.games ?? 0}**\n` +
                `-# Victoires : **${userStats.wins ?? 0}**`
              )
            )
            .setThumbnailAccessory(
              new ThumbnailBuilder().setURL(
                targetUser.displayAvatarURL({
                  extension: 'png',
                  size: 256
                })
              )
            )
        )
        .addSeparatorComponents(
          new SeparatorBuilder()
            .setSpacing(SeparatorSpacingSize.Small)
        )
        .addActionRowComponents(
          new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId(`manage_add_${targetUser.id}`)
              .setLabel('+ RR')
              .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
              .setCustomId(`manage_remove_${targetUser.id}`)
              .setLabel('− RR')
              .setStyle(ButtonStyle.Secondary),

            new ButtonBuilder()
              .setCustomId(`manage_reset_${targetUser.id}`)
              .setLabel('Réinitialiser')
              .setStyle(ButtonStyle.Danger)
          )
        );

      return interaction.editReply({
        components: [manageContainer],
        allowedMentions: { parse: [] }
      });
    }




    // ── Gestion du modal MANAGE ──
    if (interaction.isModalSubmit() && interaction.customId?.startsWith('manage_modal_')) {
      await interaction.deferReply({
  flags:
    MessageFlags.Ephemeral |
    MessageFlags.IsComponentsV2
});

      const [, , type, userId] = interaction.customId.split('_');
      const amount = parseInt(interaction.fields.getTextInputValue('rr_amount'));

      if (isNaN(amount) || amount <= 0) {
  return simpleEditReply(
    interaction,
    '❌ Montant invalide. Veuillez entrer un nombre positif.'
  );
}


const newRR = await withPointsLock(async () => {
  const currentStats = await getPlayerPoints(userId);

  if (type === 'add') {
    currentStats.rr += amount;
  } else if (type === 'remove') {
    currentStats.rr = Math.max(0, currentStats.rr - amount);
  } else {
    throw new Error('Type de modification RR invalide');
  }

  // Écriture directe : ne pas appeler setPlayerPoints()
  // car cette fonction possède déjà son propre verrou.
  await Points.updateOne(
    { userId },
    {
      $set: {
        rr: currentStats.rr,
        games: currentStats.games,
        wins: currentStats.wins,
        timeouts: currentStats.timeouts
      }
    },
    { upsert: true }
  );

  return currentStats.rr;
});

      await updateleaderboardEmbed();

      const actionText = type === 'add' ? 'ajouté' : 'retiré';

return simpleEditReply(
  interaction,
  `✅ ${amount} ʀʀ ${actionText} pour <@${userId}>. Nouveau total : **${newRR} ʀʀ**`
);
}

} catch (err) {
  console.error(err);
}
});



client.on('voiceStateUpdate', async (oldState, newState) => {
  const guild = newState.guild || oldState.guild;
  const enteredChannelId = newState.channelId;
if (
  oldState.channelId !== newState.channelId &&
  (
    oldState.channelId === SERVER.WAITING_ROOM_ID ||
    newState.channelId === SERVER.WAITING_ROOM_ID
  )
) {
  recordPPWaitingEvent(
    guild,
    newState.id,
    newState.channelId === SERVER.WAITING_ROOM_ID
  );

  dispatchPPWaitingQueue(guild).catch(error =>
    console.error('❌ Erreur file FIFO :', error)
  );
}

  // Joueurs : conserver l'anti-espionnage. Un membre admissible déplacé
  // depuis un autre vocal dans un salon dont Connect lui est refusé ne peut
  // pas y être entré seul : accepter ce déplacement autorisé comme observation.
  if (
    newState.channelId &&
    oldState.channelId !== newState.channelId
  ) {
    const game = gamesData.games.find(g =>
      g.attVC === newState.channelId ||
      g.defVC === newState.channelId
    );

    if (game) {
      const member = newState.member;
      const userId = newState.id;
      const isAttacker = game.attackers?.some(p => p.id === userId);
      const isDefender = game.defenders?.some(p => p.id === userId);
      const isSpectator = Object.prototype.hasOwnProperty.call(
        game.spectators || {}, userId
      );
      const destination = guild.channels.cache.get(newState.channelId);
      const choice = newState.channelId === game.attVC ? 'attack' : 'defense';
      const permissions = member && destination?.permissionsFor(member);

      // Ne pas se fonder sur un état ancien si un deuxième déplacement
      // ou une déconnexion a déjà eu lieu.
      if (!member || member.voice.channelId !== newState.channelId) return;

      const manualSpectator = canRegisterMovedPPSpectator({
        game, member, fromChannelId: oldState.channelId,
        permissions, isAttacker, isDefender, isSpectator
      });
      const forbidden =
        (isAttacker && choice === 'defense') ||
        (isDefender && choice === 'attack') ||
        (!isAttacker && !isDefender && !isSpectator && !manualSpectator);

      if (forbidden) {
        const previousMatch = gamesData.games.find(g =>
          g.id !== game.id &&
          (g.attVC === oldState.channelId || g.defVC === oldState.channelId) &&
          (
            g.attackers?.some(p => p.id === userId) ||
            g.defenders?.some(p => p.id === userId) ||
            Object.prototype.hasOwnProperty.call(g.spectators || {}, userId)
          )
        );
        const ownVC = guild.channels.cache.get(
          isAttacker ? game.attVC
            : isDefender ? game.defVC
              : previousMatch ? oldState.channelId : SERVER.WAITING_ROOM_ID
        );

        await member.voice.setChannel(ownVC || null).catch(err =>
          console.error('Erreur anti-espionnage PP :', err)
        );
        return;
      }

      if (manualSpectator || (
        isSpectator && !gameLocks[game.id] &&
        game.spectators[userId] !== choice
      )) {
        game.spectators ||= {};
        game.spectators[userId] = choice;
        saveGameDebounced(game);
        if (manualSpectator) await markAsSpectator(member);
        await updatePPSpectators(guild, game);
      }
    }
  }


const spectatorGame = gamesData.games.find(game =>
  game.spectators?.[oldState.id] &&
  (
    oldState.channelId === game.attVC ||
    oldState.channelId === game.defVC
  )
);

if (
  spectatorGame &&
  oldState.channelId !== newState.channelId &&
  newState.channelId !== spectatorGame.attVC &&
  newState.channelId !== spectatorGame.defVC
) {
  delete spectatorGame.spectators[oldState.id];

  saveGameDebounced(spectatorGame);

  await restoreSpectatorNickname(oldState.member);

  await updatePPSpectators(guild, spectatorGame);

  dispatchPPWaitingQueue(guild).catch(console.error);
}

  if (oldState.channelId !== newState.channelId) {

    const previousGame = gamesData.games.find(
      game => game.waitingVC === oldState.channelId
    );

    const nextGame = gamesData.games.find(
      game => game.waitingVC === newState.channelId
    );

    if (
      previousGame &&
      !previousGame.attackers?.length &&
      !previousGame.defenders?.length &&
      !gameLocks[previousGame.id]
    ) {
      previousGame.players = previousGame.players.filter(
        id => id !== oldState.id
      );

      previousGame.changeMapVotes = (
        previousGame.changeMapVotes || []
      ).filter(id => id !== oldState.id);

      saveGameDebounced(previousGame);
      scheduleRegistrationUpdate(guild, previousGame);
    }

    if (nextGame) {
      const member = newState.member;

      const alreadyRegisteredElsewhere =
        gamesData.games.some(game =>
          game.id !== nextGame.id &&
          (
            game.players?.includes(member.id) ||
            game.attackers?.some(p => p.id === member.id) ||
            game.defenders?.some(p => p.id === member.id) ||
            Object.prototype.hasOwnProperty.call(
              game.spectators || {},
              member.id
            )
          )
        );

const authorizedTransfer =
  ppPendingTransfers.get(
    getPPTransferKey(guild, member.id)
  ) === nextGame.id;

const lobby = guild.channels.cache.get(
  SERVER.WAITING_ROOM_ID
);

const waitingPlayers = lobby
  ? [...lobby.members.values()].some(player =>
      player.id !== member.id &&
      isEligiblePPMember(player) &&
      !isMemberInPP(player.id)
    )
  : false;

const forbidden =
  !isEligiblePPMember(member) ||
  alreadyRegisteredElsewhere ||
  nextGame.attackers?.length ||
  nextGame.defenders?.length ||
  gameLocks[nextGame.id] ||
  (!authorizedTransfer && waitingPlayers) ||
  (
    !nextGame.players.includes(member.id) &&
    nextGame.players.length >= 10
  );

      if (forbidden) {
        const lobby = guild.channels.cache.get(
          SERVER.WAITING_ROOM_ID
        );

        await member.voice.setChannel(lobby || null)
          .catch(console.error);

        return;
      }

      if (!nextGame.players.includes(member.id)) {
        nextGame.players.push(member.id);
        saveGameDebounced(nextGame);
        scheduleRegistrationUpdate(guild, nextGame);
      }
    }

    if (previousGame || nextGame) {
      dispatchPPWaitingQueue(guild).catch(console.error);
    }
  }

  if (oldState.channelId !== enteredChannelId) {
    const member = newState.member;

    const temporaryVoiceKey =
      `temporaryVoiceChannels_${guild.id}`;

    if (
      enteredChannelId === AUTO_CREATE_VC_ID &&
      member &&
      member.voice.channelId === AUTO_CREATE_VC_ID
    ) {
      if (
        member.user.bot ||
        !member.roles.cache.has(ROLE_VERIFIE)
      ) {
        await member.voice.disconnect(
          'Accès vocal non autorisé'
        ).catch(console.error);

      } else if (autoCreateLocks.has(member.id)) {
        console.warn(
          '[VOCAUX] Retour rapide ignoré :',
          member.id
        );

      } else {
        autoCreateLocks.set(member.id, true);

        let channel;
        let moveRequested = false;

        try {
          const data = {
            ownerId: member.id,
            locked: false,
            hidden: false,
            invited: [],
            blocked: [],
            messageId: null
          };

          channel = await guild.channels.create({
            name: member.displayName,
            type: ChannelType.GuildVoice,
            parent: null,
            permissionOverwrites:
              bpmVoiceOverwrites(guild, data)
          });

          bpmVoiceCreatingIds.add(channel.id);

          await Config.updateOne(
            { key: temporaryVoiceKey },
            { $addToSet: { value: channel.id } },
            { upsert: true }
          );

          await setConfigValue(
            bpmVoiceKey(channel),
            data
          );

          bpmVoiceIds.add(channel.id);

          if (
            member.voice.channelId === AUTO_CREATE_VC_ID
          ) {
            moveRequested = true;

            await member.voice.setChannel(
              channel,
              'BPM — création du vocal personnel'
            );

            // Attendre la confirmation de Discord.
            for (let attempt = 0; attempt < 30; attempt++) {
              if (
                member.voice.channelId === channel.id
              ) break;

              await new Promise(resolve =>
                setTimeout(resolve, 100)
              );
            }

            console.log('[VOCAUX] Transfert', {
              membre: member.id,
              destination: channel.id,
              vocalActuel: member.voice.channelId
            });
          }

          const createVC = guild.channels.cache.get(
            AUTO_CREATE_VC_ID
          );

          if (createVC) {
            await channel.setPosition(
              createVC.rawPosition + 1
            ).catch(console.error);
          }

        } catch (error) {
          console.error('[VOCAUX] Création :', error);

          if (
            channel &&
            !moveRequested &&
            !channel.members.size
          ) {
            try {
              await channel.delete();
              await forgetBpmVoice(channel);
            } catch (cleanupError) {
              console.error(
                '[VOCAUX] Nettoyage :',
                cleanupError
              );
            }
          }

        } finally {
          if (channel) {
            const createdId = channel.id;

            setTimeout(() => {
              bpmVoiceCreatingIds.delete(createdId);

              const current =
                guild.channels.cache.get(createdId);

              if (
                current &&
                bpmVoiceIds.has(createdId)
              ) {
                syncBpmVoice(current)
                  .catch(console.error);
              }
            }, 2000).unref();
          }

          setTimeout(() => {
            autoCreateLocks.delete(member.id);
          }, 5000).unref();
        }
      }
    }

    // Maintien de l'accès réservé aux membres vérifiés.

    if (
      member &&
      newState.channelId &&
      bpmVoiceIds.has(newState.channelId) &&
      !member.user.bot &&
      !member.roles.cache.has(ROLE_VERIFIE) &&
      !member.permissions.has(
        PermissionFlagsBits.Administrator
      ) &&
      member.voice.channelId === newState.channelId
    ) {
      await member.voice.disconnect()
        .catch(console.error);
    }

    const leftChannel = oldState.channel;

    if (
      leftChannel &&
      bpmVoiceIds.has(leftChannel.id)
    ) {
      await syncBpmVoice(leftChannel)
        .catch(console.error);

    } else if (
      leftChannel &&
      leftChannel.type === ChannelType.GuildVoice &&
      leftChannel.members.size === 0 &&
      !EXEMPT_VC_IDS.includes(leftChannel.id)
    ) {
      // Compatibilité avec les anciens vocaux temporaires.

      try {
        const ids = await getConfigValue(
          temporaryVoiceKey,
          []
        );

        if (
          Array.isArray(ids) &&
          ids.includes(leftChannel.id) &&
          leftChannel.members.size === 0
        ) {
          await leftChannel.delete();
          await forgetBpmVoice(leftChannel);
        }

      } catch (error) {
        console.error(
          '[VOCAUX] Nettoyage ancien salon :',
          error
        );
      }
    }

    const joinedChannel = newState.channel;

    if (
      joinedChannel &&
      bpmVoiceIds.has(joinedChannel.id)
    ) {
      await syncBpmVoice(joinedChannel)
        .catch(console.error);
    }
  }
});

client.on(Events.ChannelDelete, channel => {
  if (bpmVoiceIds.has(channel.id)) {
    bpmVoiceTask(
      channel.id,
      () => forgetBpmVoice(channel)
    ).catch(console.error);
  }
});

client.on(Events.ChannelUpdate, (before, after) => {
  if (
    bpmVoiceIds.has(after.id) &&
    (
      before.name !== after.name ||
      before.userLimit !== after.userLimit
    )
  ) {
    syncBpmVoice(after).catch(console.error);
  }
});

async function handleMemberWelcome(member) {
  const guild = member.guild;
  const cachedInvites = invitesCache.get(guild.id);

 const guildInvites = await guild.invites.fetch().catch(err => {
  console.error('❌ Invitations indisponibles :', err);
  return null;
});

if (!guildInvites) {
  console.warn(
    `⚠️ Invitation inconnue pour ${member.id}, accueil maintenu.`
  );
}

const newInvites = new Map();

  if (guildInvites) guildInvites.forEach(inv => {
    newInvites.set(inv.code, {
      code: inv.code,
      inviter: inv.inviter || null,
      uses: inv.uses,
      maxAge: inv.maxAge,
      temporary: inv.temporary
    });
  });

  
let usedInvite = null;


if (cachedInvites && guildInvites) {
  const changedInvites = [];

  for (const [code, invite] of newInvites.entries()) {
    const oldUses = cachedInvites.get(code)?.uses;

    if (oldUses === undefined) continue;

    const difference = (invite.uses ?? 0) - oldUses;

    if (difference > 0) {
      changedInvites.push({
        ...invite,
        difference
      });
    }
  }

  if (
    changedInvites.length === 1 &&
    changedInvites[0].difference === 1
  ) {
    usedInvite = changedInvites[0];
  } else if (changedInvites.length > 0) {
    console.warn(
      `⚠️ Attribution ambiguë pour ${member.id} :`,
      changedInvites.map(inv => ({
        code: inv.code,
        nouvellesUtilisations: inv.difference
      }))
    );
  }
}

// Actualisation après chaque récupération réussie.
if (guildInvites) {
  invitesCache.set(guild.id, newInvites);
}



let joinedViaVanity = false;

const previousVanityUses = vanityCache.get(guild.id);
const currentVanityUses = await fetchVanityUses(guild);

if (currentVanityUses !== null) {
  if (previousVanityUses !== undefined) {
    const vanityDifference =
      currentVanityUses - previousVanityUses;

    const classicInviteChanged =
      guildInvites && cachedInvites
        ? [...newInvites.entries()].some(([code, invite]) => {
            const previous = cachedInvites.get(code)?.uses;
            return previous !== undefined &&
              invite.uses > previous;
          })
        : false;

    if (
      vanityDifference === 1 &&
      !classicInviteChanged &&
      guildInvites &&
      cachedInvites
    ) {
      joinedViaVanity = true;
      usedInvite = null;

      console.log(
        `Arrivée probablement via le lien public : ${member.id}`
      );
    } else if (vanityDifference > 0) {
      usedInvite = null;

      console.warn(
        `⚠️ Plusieurs utilisations ou sources possibles pour ${member.id}`
      );
    }
  }

  vanityCache.set(guild.id, currentVanityUses);
}


  const accountAge = formatAccountAge(member.user.createdAt);

  const welcomeChannel =
  guild.channels.cache.get(WELCOME_CHANNEL_ID) ||
  await guild.channels.fetch(WELCOME_CHANNEL_ID).catch(() => null);


if (!welcomeChannel?.isTextBased()) {
  console.error(
    `❌ Salon système introuvable ou non textuel pour ${member.id}`
  );
  return;
}


let inviterText = '-# Provenance : **non déterminée**';

if (joinedViaVanity) {
  inviterText = guild.vanityURLCode
  ? `-# Invité via **discord.gg/${guild.vanityURLCode}**`
  : '-# Invité via le lien public du serveur';
} else if (usedInvite?.inviter?.id) {
  const inviterName =
    usedInvite.inviter.displayName ||
    usedInvite.inviter.globalName ||
    usedInvite.inviter.username ||
    usedInvite.inviter.tag;

  inviterText = `-# Invité par **${inviterName}**`;
}

if (
  !usedInvite &&
  !joinedViaVanity &&
  inviterText === '-# Provenance : **non déterminée**' &&
  guild.features.includes('DISCOVERABLE')
) {
  inviterText = '-# Provenance : **Découverte de serveurs**';
}


const avatar = await getPermanentAvatar(member.user)
  .catch(err => {
    console.error('Erreur récupération avatar :', err);

    return {
      url: member.user.displayAvatarURL({
        extension: 'png',
        size: 256
      }),
      file: null
    };
  });


  const welcomeContainer = new ContainerBuilder()
    .setAccentColor(0x242429)
    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
           `## ${SYSTEM_EMOJIS.JOIN} NOUVEAU MEMBRE\n` +
`-# **${member.user.tag}** (<@${member.id}>)\n` +
`-# Compte Discord créé il y a **${accountAge}**\n` +
inviterText
          )
        )
        .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
    );

try {
  await welcomeChannel.send({
    components: [welcomeContainer],
    ...(avatar.file ? { files: [avatar.file] } : {}),
    flags: MessageFlags.IsComponentsV2
  });
} catch (err) {
  console.error(
    `❌ Message de bienvenue impossible pour ${member.id} :`,
    err
  );
}



}


client.on('guildMemberAdd', async member => {

  if (member.user.bot) return;

  const joinKey =
    `${member.guild.id}:${member.id}:${member.joinedTimestamp}`;

  if (processedMemberJoins.has(joinKey)) {
    console.log(
      `⚠️ Arrivée en doublon ignorée : ${member.id}`
    );
    return;
  }

  processedMemberJoins.add(joinKey);

  setTimeout(() => {
    processedMemberJoins.delete(joinKey);
  }, 10 * 60 * 1000).unref();

  console.log(`Nouveau membre détecté : ${member.displayName}`);

  try {
    await queueMemberJoin(member, processMemberJoin);
  } catch (err) {
    console.error(
      `❌ Erreur traitement arrivée ${member.id} :`,
      err
    );
  }
});

async function processMemberJoin(member) {
  if (member.user.bot) return;

  await setConfigValue(
    `onboardingApproval_${member.guild.id}_${member.id}`,
    false
  );


const accountAgeDays = Math.floor(
  (Date.now() - member.user.createdAt) / (1000 * 60 * 60 * 24)
);

const accountAgeText = formatAccountAge(member.user.createdAt);

if (accountAgeDays < MIN_ACCOUNT_AGE_DAYS) {
  const welcomeChannel =
    member.guild.channels.cache.get(WELCOME_CHANNEL_ID) ||
    await member.guild.channels.fetch(WELCOME_CHANNEL_ID).catch(() => null);

  if (welcomeChannel) {

    const avatar = await getPermanentAvatar(
  member.user
);

    const restrictedContainer = new ContainerBuilder()
      .setAccentColor(0x242429)

      .addSectionComponents(
        new SectionBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
`## ${SYSTEM_EMOJIS.RESTRICTED} COMPTE RESTREINT\n` +
              `-# **${member.user.tag}** (<@${member.id}>)\n` +
              `-# Compte créé il y a seulement **${accountAgeText}**`
            )
          )
          .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
      )

      .addActionRowComponents(
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(`restricted_allow_${member.id}`)
            .setLabel('Autoriser')
            .setStyle(ButtonStyle.Success),

          new ButtonBuilder()
            .setCustomId(`restricted_ban_${member.id}`)
            .setLabel('Bannir')
            .setStyle(ButtonStyle.Danger)
        )
      );


    await welcomeChannel.send({
      components: [restrictedContainer],
      ...(avatar.file ? { files: [avatar.file] } : {}),
      flags: MessageFlags.IsComponentsV2
    }).catch(err => {
      console.error(
        `❌ Erreur annonce compte restreint ${member.id} :`,
        err
      );
    });
  }

  // Actualiser les compteurs même pour un compte restreint.
  try {
    const guild = member.guild;
    const latestInvites = await guild.invites.fetch();

    const updatedCache = new Map();

    latestInvites.forEach(inv => {
      updatedCache.set(inv.code, {
        code: inv.code,
        inviter: inv.inviter || null,
        uses: inv.uses ?? 0,
        maxAge: inv.maxAge,
        temporary: inv.temporary
      });
    });

    invitesCache.set(guild.id, updatedCache);

    console.log(
      `✅ Cache invitations actualisé après compte restreint : ${member.id}`
    );
  } catch (err) {
    console.error(
      `❌ Actualisation invitations impossible pour ${member.id} :`,
      err
    );
  }

  
  // Synchronisation du lien public après une arrivée restreinte.
  try {
    const latestVanityUses = await fetchVanityUses(member.guild);

    if (latestVanityUses === null) {
  vanityCache.delete(member.guild.id);
} else {
  vanityCache.set(member.guild.id, latestVanityUses);

      console.log(
        `🔗 Compteur vanity actualisé après arrivée restreinte : ${member.id}`
      );
    }
  } catch (err) {
    console.error(
      `❌ Synchronisation vanity impossible pour ${member.id} :`,
      err
    );
  }


  return;
}


try {
await setConfigValue(
    `onboardingApproval_${member.guild.id}_${member.id}`,
    member.joinedTimestamp
  );

  await handleMemberWelcome(member);
} catch (err) {
  console.error(
    `❌ Erreur arrivée membre ${member.id} :`,
    err
  );
}

}

client.on('guildMemberRemove', async member => {
  const onboardingKey =
    `${member.guild.id}:${member.id}`;

  personalizationSessions.delete(onboardingKey);

  try {
    console.log(
      `👋 Départ détecté : ${member.user.tag} (${member.id})`
    );

    // Petit délai pour laisser les Audit Logs Discord se mettre à jour
    await new Promise(resolve => setTimeout(resolve, 1000));

    let wasBanned = false;

    try {
      const logs = await member.guild.fetchAuditLogs({
        type: 22,
        limit: 5
      });

      const banEntry = logs.entries.find(entry =>
        entry.target?.id === member.id &&
        Date.now() - entry.createdTimestamp < 5000
      );

      wasBanned = Boolean(banEntry);

    } catch (err) {
      console.error(
        '❌ Erreur vérification ban lors du départ :',
        err
      );
    }

    // Le guildBanAdd possède déjà son propre message système.
    if (wasBanned) {
      console.log(
        `⛔ Départ ignoré car bannissement détecté : ${member.user.tag}`
      );
      return;
    }

    function formatServerDuration(joinedAt) {
  if (!joinedAt) return 'une durée inconnue';

  const diffMs = Date.now() - joinedAt.getTime();

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (totalMinutes < 60) {
    return `${Math.max(1, totalMinutes)} minute${totalMinutes > 1 ? 's' : ''}`;
  }

  if (totalHours < 24) {
    return `${totalHours} heure${totalHours > 1 ? 's' : ''}`;
  }

  if (totalDays < 30) {
    return `${totalDays} jour${totalDays > 1 ? 's' : ''}`;
  }

  const years = Math.floor(totalDays / 365);
  const remainingDaysAfterYears = totalDays % 365;
  const months = Math.floor(remainingDaysAfterYears / 30);
  const days = remainingDaysAfterYears % 30;

  if (years > 0) {
    if (months > 0) {
      return `${years} an${years > 1 ? 's' : ''} et ${months} mois`;
    }

    return `${years} an${years > 1 ? 's' : ''}`;
  }

  if (months > 0) {
    if (days > 0) {
      return `${months} mois et ${days} jour${days > 1 ? 's' : ''}`;
    }

    return `${months} mois`;
  }

  return `${totalDays} jours`;
}

    const serverDuration =
      formatServerDuration(member.joinedAt);

      const avatar = await getPermanentAvatar(
  member.user
);

    const leaveContainer = new ContainerBuilder()
      .setAccentColor(0x242429)
      .addSectionComponents(
        new SectionBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
`## ${SYSTEM_EMOJIS.LEAVE} DÉPART DU SERVEUR\n` +
`-# **${member.user.tag}** (<@${member.id}>)\n` +
`-# A quitté le serveur après **${serverDuration}**`
            )
          )
          .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
      );

const sent = await sendActivityMessage(member.guild, {
  components: [leaveContainer],
  ...(avatar.file ? { files: [avatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});

    if (sent) {
      console.log(
        `✅ Message de départ envoyé : ${member.user.tag}`
      );
    } else {
      console.error(
        `❌ Impossible d'envoyer le message de départ : ${member.user.tag}`
      );
    }

  } catch (err) {
    console.error(
      '❌ Erreur guildMemberRemove :',
      err
    );
  }
});

client.on('guildMemberUpdate', async (oldMember, newMember) => {
  try {

    const hadOGRole =
  oldMember.roles.cache.has(OG_ROLE_ID);

const hasOGRole =
  newMember.roles.cache.has(OG_ROLE_ID);

if (!hadOGRole && hasOGRole) {

  const avatar = await getPermanentAvatar(
    newMember.user
  );

  const ogAddedContainer = new ContainerBuilder()
    .setAccentColor(EMBED_COLOR)

    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${BADGES.OG} NOUVEAU MEMBRE OG\n` +
            `-# **${newMember.user.tag}** (<@${newMember.id}>)\n` +
            `-# A obtenu le statut **OG** en remerciement de sa fidélité à notre communauté`
          )
        )

        .setThumbnailAccessory(
          new ThumbnailBuilder().setURL(
            avatar.url
          )
        )
    );

  await sendValorantActivityMessage(newMember.guild, {
    components: [ogAddedContainer],
    ...(avatar.file ? { files: [avatar.file] } : {}),
    flags: MessageFlags.IsComponentsV2
  });
}

    const hadOrganizerRole =
  oldMember.roles.cache.has(ORGANIZER_ROLE_ID);

const hasOrganizerRole =
  newMember.roles.cache.has(ORGANIZER_ROLE_ID);

const organizerGrantFromApplication =
  !hadOrganizerRole &&
  hasOrganizerRole &&
  organizerApplicationGrants.delete(
    `${newMember.guild.id}:${newMember.id}`
  );

if (
  !hadOrganizerRole &&
  hasOrganizerRole &&
  !organizerGrantFromApplication
) {

  const avatar = await getPermanentAvatar(
    newMember.user
  );

  const organizerAddedContainer = new ContainerBuilder()
    .setAccentColor(0x242429)

    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${BADGES.ORGANIZER} NOUVEL ORGANISATEUR DE PARTIES\n` +
            `-# **${newMember.user.tag}** (<@${newMember.id}>)\n` +
            `-# Est devenu **Organisateur de parties**`
          )
        )

        .setThumbnailAccessory(
          new ThumbnailBuilder().setURL(
            avatar.url
          )
        )
    );

await sendValorantActivityMessage(newMember.guild, {
    components: [organizerAddedContainer],
    ...(avatar.file ? { files: [avatar.file] } : {}),
    flags: MessageFlags.IsComponentsV2
  });
}

if (hadOrganizerRole && !hasOrganizerRole) {

  const avatar = await getPermanentAvatar(
    newMember.user
  );

  const organizerRemovedContainer = new ContainerBuilder()
    .setAccentColor(0x242429)

    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${BADGES.ORGANIZER} RÔLE ORGANISATEUR RETIRÉ\n` +
            `-# **${newMember.user.tag}** (<@${newMember.id}>)\n` +
            `-# N'est plus **Organisateur de parties**`
          )
        )

        .setThumbnailAccessory(
          new ThumbnailBuilder().setURL(
            avatar.url
          )
        )
    );
await sendValorantActivityMessage(newMember.guild, {
    components: [organizerRemovedContainer],
    ...(avatar.file ? { files: [avatar.file] } : {}),
    flags: MessageFlags.IsComponentsV2
  });
}


    const wasBooster = Boolean(oldMember.premiumSince);
const isBooster = Boolean(newMember.premiumSince);

if (!wasBooster && isBooster) {

  const avatar = await getPermanentAvatar(
    newMember.user
  );

  const boostContainer = new ContainerBuilder()
    .setAccentColor(0x242429)
    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${EMOJIS.BOOSTER} NOUVEAU BOOST\n` +
            `-# **${newMember.user.tag}** (<@${newMember.id}>)\n` +
            `-# Soutient désormais notre communauté en **boostant le serveur**`
          )
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder().setURL(
            avatar.url
          )
        )
    );

  await sendActivityMessage(newMember.guild, {
    components: [boostContainer],
    ...(avatar.file ? { files: [avatar.file] } : {}),
    flags: MessageFlags.IsComponentsV2
  });
}

if (wasBooster && !isBooster) {

  const avatar = await getPermanentAvatar(
    newMember.user
  );

  const boostExpiredContainer = new ContainerBuilder()
    .setAccentColor(0x242429)
    .addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## ${EMOJIS.BOOSTER_ALT} BOOST EXPIRÉ\n` +
            `-# **${newMember.user.tag}** (<@${newMember.id}>)\n` +
            `-# Son **boost du serveur** a expiré`
          )
        )
        .setThumbnailAccessory(
          new ThumbnailBuilder().setURL(
            avatar.url
          )
        )
    );

  await sendActivityMessage(newMember.guild, {
    components: [boostExpiredContainer],
    ...(avatar.file ? { files: [avatar.file] } : {}),
    flags: MessageFlags.IsComponentsV2
  });
}

    const oldTimeoutTs =
  oldMember.communicationDisabledUntilTimestamp ?? 0;

const newTimeoutTs =
  newMember.communicationDisabledUntilTimestamp ?? 0;

const now = Date.now();

const timeoutApplied =
  newTimeoutTs > now &&
  oldTimeoutTs <= now;

if (timeoutApplied) {
  await incrementPlayerTimeouts(newMember.id)
    .catch(err =>
      console.error('Erreur incrementPlayerTimeouts :', err)
    );

  await updateleaderboardEmbed()
    .catch(err =>
      console.error('Erreur update leaderboard après timeout :', err)
    );

  let reason = null;
  let moderator = null;

  try {
    const logs = await newMember.guild.fetchAuditLogs({
      type: 24,
      limit: 10
    });

    const entry = logs.entries.find(entry =>
      entry.target?.id === newMember.id &&
      Date.now() - entry.createdTimestamp < 15000
    );

    if (entry) {
      moderator = entry.executor || null;

      if (entry.reason) {
        reason = entry.reason;
      }
    }
  } catch (err) {
    console.error('Erreur audit logs timeout :', err);
  }

  const endUnix = Math.floor(newTimeoutTs / 1000);

  const moderatorMember = moderator
  ? newMember.guild.members.cache.get(moderator.id)
  : null;

const moderatorText = moderator
  ? `Appliquée par **${moderatorMember?.displayName || moderator.globalName || moderator.username}**`
  : 'Appliquée par **Administrateur inconnu**';


  const avatar = await getPermanentAvatar(
  newMember.user
);

const timeoutContainer = new ContainerBuilder()
  .setAccentColor(0x242429)
  .addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(

`## ${SYSTEM_EMOJIS.TIMEOUT} EXCLUSION TEMPORAIRE\n` +
          `-# **${newMember.user.tag}** (<@${newMember.id}>)\n` +
`-# L'exclusion prendra fin <t:${endUnix}:R>\n` +
`-# ${moderatorText}${reason ? ` pour **${reason}**` : ' sans raison précisée'}`
)
      )
      .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
  );

await sendActivityMessage(newMember.guild, {
  components: [timeoutContainer],
  ...(avatar.file ? { files: [avatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});

} // fin timeoutApplied

} catch (err) {
  console.error('Erreur guildMemberUpdate activité :', err);
}
}); // fin guildMemberUpdate

client.on('voiceStateUpdate', async (oldState, newState) => {
  try {
    const member = newState.member || oldState.member;

    if (!member) return;

    const wasMuted = oldState.serverMute;
    const isMuted = newState.serverMute;

    const wasDeafened = oldState.serverDeaf;
    const isDeafened = newState.serverDeaf;


    // ─────────────────────────────────────────────
    // RÉCUPÉRATION DE L'ADMIN
    // ─────────────────────────────────────────────

    async function getVoiceModerator(changeKey) {
      await new Promise(resolve => setTimeout(resolve, 800));

      try {
        const logs = await member.guild.fetchAuditLogs({
          type: 24,
          limit: 10
        });

        const entry = logs.entries.find(entry =>
          entry.target?.id === member.id &&
          Date.now() - entry.createdTimestamp < 15000 &&
          entry.changes?.some(change => change.key === changeKey)
        );

        return entry?.executor || null;

      } catch (err) {
        console.error('Erreur audit logs vocal :', err);
        return null;
      }
    }


    // ─────────────────────────────────────────────
    // MEMBRE RENDU MUET
    // ─────────────────────────────────────────────

    if (!wasMuted && isMuted) {

      const moderator = await getVoiceModerator('mute');

      const moderatorText = getModeratorName(member.guild, moderator);

      const avatar = await getPermanentAvatar(
  member.user
);


      const serverMuteContainer = new ContainerBuilder()
        .setAccentColor(0x242429)
        .addSectionComponents(
          new SectionBuilder()
            .addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                `## ${EMOJIS.SYSTEM_ROLE_1} MEMBRE RENDU MUET\n` +
`-# **${member.user.tag}** (<@${member.id}>)\n` +
`-# A été rendu muet sur le serveur\n` +
`-# Appliqué par ${moderatorText}`
              )
            )
            .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
        );


      await sendActivityMessage(member.guild, {
  components: [serverMuteContainer],
  ...(avatar.file ? { files: [avatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});
    }


    // ─────────────────────────────────────────────
    // MUTE SERVEUR RETIRÉ
    // ─────────────────────────────────────────────

    if (wasMuted && !isMuted) {

      const moderator = await getVoiceModerator('mute');

      const moderatorText = getModeratorName(member.guild, moderator);

      const avatar = await getPermanentAvatar(
  member.user
);


      const serverUnmuteContainer = new ContainerBuilder()
        .setAccentColor(0x242429)
        .addSectionComponents(
          new SectionBuilder()
            .addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                `## ${EMOJIS.SYSTEM_ROLE_2} MEMBRE DÉMUTÉ\n` +
`-# **${member.user.tag}** (<@${member.id}>)\n` +
`-# Le mute serveur a été retiré\n` +
`-# Retiré par ${moderatorText}`
              )
            )
            .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
        );


      await sendActivityMessage(member.guild, {
  components: [serverUnmuteContainer],
  ...(avatar.file ? { files: [avatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});
    }


    // ─────────────────────────────────────────────
    // MEMBRE MIS EN SOURDINE
    // ─────────────────────────────────────────────

    if (!wasDeafened && isDeafened) {

      const moderator = await getVoiceModerator('deaf');

      const moderatorText = getModeratorName(member.guild, moderator);

      const avatar = await getPermanentAvatar(
  member.user
);


      const serverDeafContainer = new ContainerBuilder()
        .setAccentColor(0x242429)
        .addSectionComponents(
          new SectionBuilder()
            .addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                `## ${EMOJIS.SYSTEM_ROLE_3} MEMBRE MIS EN SOURDINE\n` +
`-# **${member.user.tag}** (<@${member.id}>)\n` +
`-# A été mis en sourdine sur le serveur\n` +
`-# Appliquée par ${moderatorText}`
              )
            )
            .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
        );


      await sendActivityMessage(member.guild, {
  components: [serverDeafContainer],
  ...(avatar.file ? { files: [avatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});
    }


    // ─────────────────────────────────────────────
    // SOURDINE SERVEUR RETIRÉE
    // ─────────────────────────────────────────────

    if (wasDeafened && !isDeafened) {

      const moderator = await getVoiceModerator('deaf');

      const moderatorText = getModeratorName(member.guild, moderator);

      const avatar = await getPermanentAvatar(
  member.user
);


      const serverUndeafContainer = new ContainerBuilder()
        .setAccentColor(0x242429)
        .addSectionComponents(
          new SectionBuilder()
            .addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                `## ${EMOJIS.SYSTEM_ROLE_4} SOURDINE RETIRÉE\n` +
`-# **${member.user.tag}** (<@${member.id}>)\n` +
`-# La sourdine serveur a été retirée\n` +
`-# Retirée par ${moderatorText}`
              )
            )
            .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
        );


      await sendActivityMessage(member.guild, {
  components: [serverUndeafContainer],
  ...(avatar.file ? { files: [avatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});
    }

  } catch (err) {
    console.error('Erreur voiceStateUpdate activité :', err);
  }
});


client.on('guildBanAdd', async (ban) => {
  try {
    const guild = ban.guild;
    const user = ban.user;

    let reason = null;
    let moderator = null;

    // Discord peut mettre un petit délai avant d'ajouter le ban aux Audit Logs
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      // Récupère aussi le ban directement pour avoir la raison la plus récente
      const fetchedBan = await guild.bans.fetch(user.id).catch(() => null);

      if (fetchedBan?.reason) {
        reason = fetchedBan.reason;
      }

      const logs = await guild.fetchAuditLogs({
        type: 22,
        limit: 10
      });

      const entry = logs.entries.find(entry =>
        entry.target?.id === user.id &&
        Date.now() - entry.createdTimestamp < 30000
      );

      if (entry) {
        moderator = entry.executor || null;

        // La raison des Audit Logs est prioritaire
        if (entry.reason) {
          reason = entry.reason;
        }
      }

    } catch (err) {
      console.error('Erreur audit logs ban :', err);
    }

    const moderatorMember = moderator
  ? guild.members.cache.get(moderator.id)
  : null;

const moderatorText = moderator
  ? `Appliqué par **${moderatorMember?.displayName || moderator.globalName || moderator.username}**`
  : 'Appliqué par **Administrateur inconnu**';


  const avatar = await getPermanentAvatar(
  user
);


const banContainer = new ContainerBuilder()
  .setAccentColor(0x242429)
  .addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
`## ${SYSTEM_EMOJIS.BAN} BANNISSEMENT\n` +
`-# **${user.tag}** (<@${user.id}>)\n` +
`-# A été définitivement exclu du serveur\n` +
`-# ${moderatorText}${reason ? ` pour **${reason}**` : ' sans raison précisée'}`
        )
      )
      .setThumbnailAccessory(
  new ThumbnailBuilder().setURL(
    avatar.url
  )
)
  );

await sendActivityMessage(guild, {
  components: [banContainer],
  ...(avatar.file ? { files: [avatar.file] } : {}),
  flags: MessageFlags.IsComponentsV2
});

  } catch (err) {
    console.error('Erreur embed ban activité :', err);
  }
});



const JOUER_CHANNEL_ID = VALORANT_ACTIVITIES_CHANNEL_ID;

client.on('messageCreate', async (message) => {
  try {
    if (!message.guild) return;
    if (message.author.bot) return;

    if (message.channel.id !== JOUER_CHANNEL_ID) return;

    await message.delete().catch(() => {});

    const warningContainer = new ContainerBuilder()
  .setAccentColor(0x242429)
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `## ${message.author}, les messages ne sont pas autorisés ici.\n` +
      `-# Ce salon est exclusivement réservé aux parties créées avec **/pp**.`
    )
  );

const warning = await message.channel.send({
  components: [warningContainer],
  flags: MessageFlags.IsComponentsV2
}).catch(() => null);

    if (warning) {
      setTimeout(() => {
        warning.delete().catch(() => {});
      }, 5000);
    }

  } catch (err) {
    console.error('Erreur modération salon rejoindre :', err);
  }
});

client.on('messageDelete', async message => {
  if (
    message.channelId !== SERVER.LEADERBOARD_CHANNEL_ID ||
    !message.guild
  ) {
    return;
  }

  try {
    const saved = await getConfigValue(
      'leaderboardData',
      {}
    );

    if (
      saved.messageId !== message.id ||
      saved.channelId !== message.channelId
    ) {
      return;
    }

    await initializeLeaderboard(message.guild);

  } catch (error) {
    console.error(
      '❌ Restauration du leaderboard supprimé :',
      error
    );
  }
});

client.on('messageDelete', async (message) => {
  try {
    if (message.channelId !== CLIPFARMING_CHANNEL_ID) {
      return;
    }

    const clips = await Clip.find({
      messageId: message.id
    });

    if (!clips.length) {
      return;
    }

    console.log(
      `🗑️ Suppression de ${clips.length} média(s) du clipfarming : ${message.id}`
    );

    for (const clip of clips) {
      if (!clip.botMessageId) continue;

      const channel =
        client.channels.cache.get(clip.channelId) ||
        await client.channels
          .fetch(clip.channelId)
          .catch(() => null);

      if (!channel?.isTextBased()) continue;

      const botMessage =
        await channel.messages
          .fetch(clip.botMessageId)
          .catch(() => null);

      if (botMessage?.deletable) {
        await botMessage
          .delete()
          .catch(() => {});
      }
    }

    await Clip.deleteMany({
      messageId: message.id
    });

    console.log(
      `✅ Média supprimé du classement Clips du mois`
    );

  } catch (err) {
    console.error(
      'Erreur suppression clip #clipfarming :',
      err
    );
  }
});

client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot) return;
    if (!message.guild) return;

    if (message.channel.id !== CLIPFARMING_CHANNEL_ID) return;

    const userId = message.author.id;
    const now = Date.now();

    if (!spamMap.has(userId)) {
      spamMap.set(userId, []);
    }

    const strike = getActiveStrike(spamStrikeMap, userId, now);
    const penalty = getSpamPenalty(strike);

    let timestamps = (spamMap.get(userId) || []).filter(ts => now - ts < SPAM_INTERVAL);

    timestamps.push(now);
    spamMap.set(userId, timestamps);

    if (timestamps.length > penalty.limit) {
      const member = message.member;

      if (member?.moderatable) {
        try {
          await member.timeout(penalty.durationMs, `Spam dans #clipfarming`);

          addStrike(spamStrikeMap, userId, now);
          spamMap.delete(userId);

          const spamWarningContainer = new ContainerBuilder()
  .setAccentColor(0x242429)
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `## ⛔ SPAM DÉTECTÉ\n` +
`-# **${message.author.tag}** (<@${message.author.id}>)\n` +
`-# Exclu temporairement **${penalty.label}** pour spam dans <#${CLIPFARMING_CHANNEL_ID}>`
    )
  );

const warning = await message.channel.send({
  components: [spamWarningContainer],
  flags: MessageFlags.IsComponentsV2
}).catch(() => null);

          if (warning) {
            setTimeout(() => { warning.delete().catch(() => {}); }, 5000);
          }
        } catch (err) {
          console.error('Erreur timeout anti-spam #clipfarming :', err);
        }
      }

      return;
    }

    const hasBlockedGif =
  messageContainsBlockedGif(message);

const hasSticker =
  message.stickers.size > 0;

const hasAttachment =
  message.attachments.size > 0;

const hasRealText =
  containsRealText(message.content);

const isEmojiOnly =
  message.content.trim().length > 0 &&
  !hasRealText &&
  !hasAttachment;


// GIFS + AUTOCOLLANTS
if (hasBlockedGif || hasSticker) {

  await new Promise(
    resolve => setTimeout(resolve, 1500)
  );

  await message.delete().catch(() => {});

  const blockedWarningContainer =
    new ContainerBuilder()
      .setAccentColor(0x242429)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `## ${message.author}, contenu interdit dans ce salon.\n` +
          `-# Les **GIFs** et **autocollants** ne sont pas autorisés.`
        )
      );

  const warning =
    await message.channel.send({
      components: [
        blockedWarningContainer
      ],
      flags:
        MessageFlags.IsComponentsV2
    }).catch(() => null);

  if (warning) {
    setTimeout(
      () =>
        warning.delete().catch(() => {}),
      5000
    );
  }

  return;
}


// EMOJI SEUL
if (isEmojiOnly) {

  await new Promise(
    resolve => setTimeout(resolve, 1500)
  );

  await message.delete().catch(() => {});

  const emojiWarningContainer =
    new ContainerBuilder()
      .setAccentColor(0x242429)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          `## ${message.author}, ajoute du **texte** à ton message.\n` +
          `-# Les messages contenant uniquement des **emojis** ne sont pas autorisés.`
        )
      );

  const warning =
    await message.channel.send({
      components: [
        emojiWarningContainer
      ],
      flags:
        MessageFlags.IsComponentsV2
    }).catch(() => null);

  if (warning) {
    setTimeout(
      () =>
        warning.delete().catch(() => {}),
      5000
    );
  }

  return;
}


const medias = [
  ...message.attachments.values()
].filter(attachment => {

  const type =
    attachment.contentType || '';

  return (
    type.startsWith('video/') ||
    type.startsWith('image/')
  );
});

// Détection des liens vidéo externes
const urls = message.content.match(
  /https?:\/\/[^\s<>]+/gi
) || [];

const detectedUrls = new Set();

for (const rawUrl of urls) {

  try {

    const url = new URL(
      rawUrl.replace(/[.,!?;)\]]+$/, '')
    );

    const host = url.hostname.toLowerCase();
    const path = url.pathname;

    const isMedal =
      (host === 'medal.tv' ||
       host.endsWith('.medal.tv')) &&
      /\/clips\//i.test(path);

    const isTikTok =
      host === 'vm.tiktok.com' ||
      host === 'vt.tiktok.com' ||
      (
        (host === 'tiktok.com' ||
         host.endsWith('.tiktok.com')) &&
        /\/(video|t)\//i.test(path)
      );

    const isYouTube =
      (host === 'youtu.be' && path.length > 1) ||
      (
        (host === 'youtube.com' ||
         host.endsWith('.youtube.com')) &&
        (
          (path === '/watch' && url.searchParams.has('v')) ||
          /^\/(shorts|live|embed)\/[^/]+/i.test(path)
        )
      );

    if (!isMedal && !isTikTok && !isYouTube) {
      continue;
    }

    const mediaUrl = url.href;

    if (detectedUrls.has(mediaUrl)) {
      continue;
    }

    detectedUrls.add(mediaUrl);

    medias.push({
      url: mediaUrl,
      contentType: 'video/external'
    });

  } catch {
    // Ignorer les liens invalides
  }
}

if (!medias.length) {
  return;
}

const monthKey =
  getParisMonthKey(
    message.createdAt
  );

for (
  let index = 0;
  index < medias.length;
  index++
) {

  const media = medias[index];

  const existingClip =
    await Clip.findOne({
      messageId: message.id,
      mediaIndex: index
    });

  if (existingClip) {
    continue;
  }

  const clip =
    await Clip.create({
      guildId: message.guild.id,
      channelId: message.channel.id,
      messageId: message.id,
      authorId: message.author.id,
      mediaIndex: index,
      mediaUrl: media.url,
      mediaType:
        media.contentType || 'unknown',
      monthKey
    });

  const clipMessage =
    await message.channel.send({
      components: [
        buildClipLikeContainer(clip)
      ],
      flags:
        MessageFlags.IsComponentsV2
    });

  clip.botMessageId =
    clipMessage.id;

  await clip.save();
} 

  } catch (err) {
    console.error('Erreur modération #clipfarming :', err);
  }
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

const token = (process.env.TOKEN || '').trim();

client.on('error', (err) => {
  console.error("❌ client error :", err);
});

client.on('warn', (msg) => {
  console.warn("⚠️ client warn :", msg);
});

client.on('invalidated', () => {
  console.error("❌ Session invalidated");
});

client.on('shardConnecting', (id) => {
  console.log(`🔌 Shard ${id} connecting...`);
});

client.on('shardReady', (id, unavailableGuilds) => {
  console.log(
    `✅ Shard ${id} ready` +
    `${unavailableGuilds?.size ? ` — ${unavailableGuilds.size} guild(s) indisponible(s)` : ''}`
  );
});

client.on('shardDisconnect', (event, id) => {
  console.error(
    `❌ Shard ${id} disconnected`,
    {
      code: event?.code,
      reason: event?.reason || 'Aucune raison',
      wasClean: event?.wasClean
    }
  );
});

client.on('shardError', (error, id) => {
  console.error(`❌ Shard ${id} error :`, error);
});

client.on('shardReconnecting', (id) => {
  console.warn(`🔄 Shard ${id} reconnecting...`);
});

client.on('shardResume', (id, replayedEvents) => {
  console.log(
    `♻️ Shard ${id} resumed — ${replayedEvents} événement(s) rejoué(s)`
  );
});

console.log("Tentative de connexion Discord...");

client.login(token)
  .then(() => console.log("✅ client.login réussi"))
  .catch((err) => console.error("❌ client.login échoué :", err));
