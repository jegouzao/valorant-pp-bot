const {
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');

const ServerConfig = require('../models/ServerConfig');

const {
  ROLES,
  RANK_ROLES,
  CATEGORIES,
  ROOT_CHANNELS
} = require('../config/template');

// ============================================================
// SAUVEGARDE DE LA PROGRESSION
// ============================================================

async function saveResources(guildId, resources) {
  const result = await ServerConfig.updateOne(
    {
      guildId,
      status: 'installing'
    },
    {
      $set: { resources }
    }
  );

  if (result.matchedCount !== 1) {
    throw new Error(
      'Installation inactive ou configuration introuvable.'
    );
  }
}

// ============================================================
// CRÉATION OU RÉCUPÉRATION D'UN RÔLE
// ============================================================

async function ensureRole(guild, definition, existingId) {
  if (existingId) {
    const existing = await guild.roles.fetch(existingId);

    if (existing) {
      if (
        existing.managed ||
        existing.id === guild.id ||
        !existing.editable
      ) {
        throw new Error(
          `Rôle non modifiable : ${definition.name}`
        );
      }

      console.log(`♻️ Rôle conservé : ${definition.name}`);

      return existing;
    }
  }

  // Ne jamais adopter automatiquement un rôle inconnu.
  const collision = guild.roles.cache.find(
    role => role.name === definition.name
  );

  if (collision) {
    throw new Error(
      `Un rôle non enregistré existe déjà : ${definition.name}`
    );
  }

  const role = await guild.roles.create({
    name: definition.name,
    color: definition.color ?? 0x000000,
    permissions: [],
    hoist: false,
    mentionable: false,
    reason: 'Installation Boombot V4'
  });

  console.log(`✅ Rôle créé : ${role.name}`);

  return role;
}

// ============================================================
// INSTALLATION DES RÔLES
// ============================================================

async function installRoles(guild, resources) {
  await guild.roles.fetch();

  resources.RANK_ROLES ??= {};

  // Rôles communautaires
  for (const definition of ROLES) {
    const role = await ensureRole(
      guild,
      definition,
      resources[definition.key]
    );

    resources[definition.key] = role.id;

    await saveResources(guild.id, resources);
  }

  // Rôles de rang VALORANT
  for (const definition of RANK_ROLES) {
    const role = await ensureRole(
      guild,
      definition,
      resources.RANK_ROLES[definition.key]
    );

    resources.RANK_ROLES[definition.key] = role.id;

    await saveResources(guild.id, resources);
  }

  // Rôle Booster natif de Discord
  resources.BOOSTER_ROLE_ID =
    guild.roles.premiumSubscriberRole?.id || null;

  await saveResources(guild.id, resources);

  console.log('✅ Installation des rôles terminée');

  return resources;
}

// ============================================================
// PERMISSIONS DES CATÉGORIES
// ============================================================

function buildCategoryPermissions(
  guild,
  definition,
  resources
) {
  const overwrites = [
    {
      id: guild.id,
      deny: [
        PermissionFlagsBits.ViewChannel
      ]
    },

    {
      id: guild.members.me.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageChannels,
        PermissionFlagsBits.ManageMessages,
        PermissionFlagsBits.ManageThreads,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak,
        PermissionFlagsBits.MoveMembers
      ]
    }
  ];

  if (definition.access) {
    const roleId = resources[definition.access];

    if (!roleId) {
      throw new Error(
        `Rôle d'accès introuvable : ${definition.access}`
      );
    }

    overwrites.push({
      id: roleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak,
        PermissionFlagsBits.UseApplicationCommands
      ]
    });
  }

  return overwrites;
}

// ============================================================
// PERMISSIONS DES SALONS
// ============================================================

function buildChannelPermissions(
  guild,
  category,
  channel,
  resources
) {
  const overwrites = buildCategoryPermissions(
    guild,
    category,
    resources
  );

  if (channel.readOnly && category.access) {
    const roleId = resources[category.access];

    const overwrite = overwrites.find(
      entry => entry.id === roleId
    );

    if (overwrite) {
      overwrite.allow = overwrite.allow.filter(
        permission =>
          permission !== PermissionFlagsBits.SendMessages
      );

      overwrite.deny = [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.CreatePublicThreads,
        PermissionFlagsBits.CreatePrivateThreads,
        PermissionFlagsBits.SendMessagesInThreads
      ];
    }
  }

  // Exception : les organisateurs peuvent créer des PP.
  if (
    channel.key === 'VALORANT_ACTIVITIES_CHANNEL_ID'
  ) {
    overwrites.push({
      id: resources.ORGANIZER_ROLE_ID,
      allow: [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.UseApplicationCommands
      ]
    });
  }

  return overwrites;
}

// ============================================================
// PERMISSIONS DE L'ONBOARDING
// ============================================================

function buildOnboardingPermissions(guild) {
  return [
    {
      id: guild.id,

      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory
      ],

      deny: [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AddReactions,
        PermissionFlagsBits.CreatePublicThreads,
        PermissionFlagsBits.CreatePrivateThreads,
        PermissionFlagsBits.SendMessagesInThreads,
        PermissionFlagsBits.CreateInstantInvite,
        PermissionFlagsBits.UseApplicationCommands,
        PermissionFlagsBits.UseExternalApps
      ]
    },

    {
      id: guild.members.me.id,

      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages,
        PermissionFlagsBits.ManageChannels
      ]
    }
  ];
}

// ============================================================
// CRÉATION OU RÉCUPÉRATION D'UN SALON
// ============================================================

async function ensureChannel(
  guild,
  definition,
  existingId,
  parentId,
  permissionOverwrites
) {
  if (existingId) {
    const existing = await guild.channels.fetch(existingId);

    if (existing) {
      if (
        existing.type !== definition.type ||
        existing.guild.id !== guild.id
      ) {
        throw new Error(
          `Salon incompatible : ${definition.name}`
        );
      }

      if (!existing.manageable) {
        throw new Error(
          `Salon non modifiable : ${definition.name}`
        );
      }

if (
  existing.type !== ChannelType.GuildCategory &&
  (existing.parentId || null) !== (parentId || null)
) {
  await existing.setParent(parentId || null, {
    lockPermissions: false
  });
}

await existing.permissionOverwrites.set(
  permissionOverwrites,
  'Réparation des permissions Boombot V4'
);

console.log(
  `♻️ Salon restauré : ${definition.name}`
);

return existing;
    }
  }

  const collision = guild.channels.cache.find(
    channel =>
      channel.name === definition.name &&
      channel.type === definition.type &&
      (channel.parentId || null) === (parentId || null)
  );

  if (collision) {
    throw new Error(
      `Un salon non enregistré existe déjà : ${definition.name}`
    );
  }

  const channel = await guild.channels.create({
    name: definition.name,
    type: definition.type,

    ...(parentId ? { parent: parentId } : {}),

    permissionOverwrites,

    reason: 'Installation Boombot V4'
  });

  console.log(`✅ Salon créé : ${channel.name}`);

  return channel;
}

// ============================================================
// INSTALLATION DES CATÉGORIES ET SALONS
// ============================================================

async function installChannels(guild, resources) {
  await guild.channels.fetch();

  // Vérification du mode Communauté
  const requiresCommunity = CATEGORIES.some(
    category => category.channels.some(
      channel =>
        channel.type === ChannelType.GuildAnnouncement
    )
  );

  if (
    requiresCommunity &&
    !guild.features.includes('COMMUNITY')
  ) {
    throw new Error(
      'Le mode Communauté doit être activé sur le serveur.'
    );
  }

  // Salons indépendants
  for (const definition of ROOT_CHANNELS) {
    const channel = await ensureChannel(
      guild,
      definition,
      resources[definition.key],
      null,
      buildOnboardingPermissions(guild)
    );

    resources[definition.key] = channel.id;

    await saveResources(guild.id, resources);
  }

  // Catégories et salons associés
  for (const category of CATEGORIES) {
    const categoryChannel = await ensureChannel(
      guild,
      {
        name: category.name,
        type: ChannelType.GuildCategory
      },
      resources[category.key],
      null,
      buildCategoryPermissions(
        guild,
        category,
        resources
      )
    );

    resources[category.key] = categoryChannel.id;

    await saveResources(guild.id, resources);

    for (const definition of category.channels) {
      const channel = await ensureChannel(
        guild,
        definition,
        resources[definition.key],
        categoryChannel.id,
        buildChannelPermissions(
          guild,
          category,
          definition,
          resources
        )
      );

      resources[definition.key] = channel.id;

      await saveResources(guild.id, resources);
    }
  }

  // Compatibilité avec les modules existants
  resources.BOOKMAKERS_CATEGORY_ID =
    resources.REFERRALS_CATEGORY_ID;

  resources.TEMP_VOCAL_CATEGORY_ID =
    resources.COMMUNITY_CATEGORY_ID;

  resources.PROTECTED_VC_IDS = [
    resources.AFK_CHANNEL_ID,
    resources.WAITING_ROOM_ID
  ].filter(Boolean);

  await saveResources(guild.id, resources);

  console.log(
    '✅ Installation des catégories et salons terminée'
  );

  return resources;
}

// ============================================================
// SÉCURISATION DU RÔLE EVERYONE
// ============================================================

async function secureEveryoneRole(guild) {
  await guild.roles.everyone.setPermissions(
    [],
    'Sécurisation Boombot V4'
  );

  console.log('🔒 Permissions globales @everyone sécurisées');
}


// ============================================================
// HIÉRARCHIE DES RÔLES
// ============================================================

async function organizeRoles(guild, resources) {
  await guild.roles.fetch();

  const botMember = await guild.members.fetchMe();
  const botHighestRole = botMember.roles.highest;

  const orderedIds = [
    resources.ROLE_VERIFIE,

    resources.ROLE_VALORANT,
    resources.ROLE_CINEMA,
    resources.ROLE_BONS_PLANS,
    resources.ROLE_SURVEILLANCE,

    resources.ROLE_NOTIF_PP,
    resources.ROLE_JOUEUR_PP,

    ...RANK_ROLES.map(
      definition => resources.RANK_ROLES[definition.key]
    ),

    resources.SERVER_TAG_ROLE_ID,
    resources.OG_ROLE_ID,
    resources.WINNER_ROLE_ID,
    resources.ORGANIZER_ROLE_ID
  ];

  const uniqueIds = [...new Set(orderedIds)];

  const roles = uniqueIds.map(id => {
    const role = guild.roles.cache.get(id);

    if (!role || !role.editable || role.managed) {
      throw new Error(
        `Rôle absent ou non modifiable : ${id}`
      );
    }

    return role;
  });

    console.log('[SETUP] Hiérarchie réelle :',
    [...guild.roles.cache.values()]
      .sort((a, b) => b.comparePositionTo(a))
      .map(role => ({
        name: role.name,
        position: role.position,
        rawPosition: role.rawPosition,
        editable: role.editable,
        managed: role.managed
      }))
  );

  const availablePositions = roles
    .map(role => role.rawPosition)
    .sort((a, b) => a - b);

  if (
    availablePositions.some(
      position =>
        position <= 0 ||
        position >= botHighestRole.rawPosition
    )
  ) {
    throw new Error(
      'Hiérarchie invalide : les rôles Boombot doivent être placés sous le rôle du bot.'
    );
  }

  console.log(
    `[SETUP] Position du bot : ${botHighestRole.rawPosition}`
  );

  console.log(
    '[SETUP] Positions disponibles :',
    availablePositions
  );

  await guild.roles.setPositions(
    roles.map((role, index) => ({
      role: role.id,
      position: availablePositions[index]
    }))
  );

  console.log('✅ Hiérarchie des rôles configurée');
}

// ============================================================
// ORDRE DES CATÉGORIES ET SALONS
// ============================================================

async function organizeChannels(guild, resources) {
  await guild.channels.fetch();

  const positions = [];

  let rootPosition = 0;

  for (const definition of ROOT_CHANNELS) {
    positions.push({
      channel: resources[definition.key],
      position: rootPosition++
    });
  }

  for (const category of CATEGORIES) {
    positions.push({
      channel: resources[category.key],
      position: rootPosition++
    });

    category.channels.forEach((definition, index) => {
      positions.push({
        channel: resources[definition.key],
        position: index
      });
    });
  }

  for (const entry of positions) {
    if (
      !entry.channel ||
      !guild.channels.cache.has(entry.channel)
    ) {
      throw new Error(
        'Salon manquant pendant la réorganisation.'
      );
    }
  }

  await guild.channels.setPositions(positions);

  console.log('✅ Ordre des catégories et salons configuré');
}

module.exports = {
  saveResources,

  ensureRole,
  installRoles,

  ensureChannel,
  installChannels,

  buildCategoryPermissions,
  buildChannelPermissions,
  buildOnboardingPermissions,

  secureEveryoneRole,
  organizeRoles,
  organizeChannels
};