const {
  ChannelType
} = require('discord.js');

const {
  ROLES,
  RANK_ROLES,
  CATEGORIES,
  ROOT_CHANNELS
} = require('../config/template');

const {
  loadEmojiManifest
} = require('./setupEmojis');

async function validateSetup(client, guild, resources) {
  const errors = [];

  const roles = await guild.roles.fetch();
  const channels = await guild.channels.fetch();

  const emojis =
    await client.application.emojis.fetch();

  // ==========================================================
  // VALIDATION DES RÔLES
  // ==========================================================

  const roleIds = new Set();

  function validateRole(key, id) {
    const role = roles.get(id);

    if (!role || role.managed || !role.editable) {
      errors.push(`Rôle invalide : ${key}`);
      return;
    }

    if (roleIds.has(id)) {
      errors.push(`Rôle dupliqué : ${key}`);
    }

    roleIds.add(id);

    if (role.permissions.bitfield !== 0n) {
      errors.push(`Permissions globales inattendues : ${key}`);
    }
  }

  for (const definition of ROLES) {
    validateRole(
      definition.key,
      resources[definition.key]
    );
  }

  for (const definition of RANK_ROLES) {
    validateRole(
      definition.key,
      resources.RANK_ROLES?.[definition.key]
    );
  }

  // ==========================================================
  // VALIDATION DES SALONS
  // ==========================================================

  const channelIds = new Set();

  function validateChannel(key, type, parentId) {
    const id = resources[key];
    const channel = channels.get(id);

    if (!channel || channel.type !== type) {
      errors.push(`Salon invalide : ${key}`);
      return;
    }

    if (channelIds.has(id)) {
      errors.push(`Salon dupliqué : ${key}`);
    }

    channelIds.add(id);

    if (
      (channel.parentId || null) !==
      (parentId || null)
    ) {
      errors.push(`Catégorie incorrecte : ${key}`);
    }
  }

  for (const definition of ROOT_CHANNELS) {
    validateChannel(
      definition.key,
      definition.type,
      null
    );
  }

  for (const category of CATEGORIES) {
    validateChannel(
      category.key,
      ChannelType.GuildCategory,
      null
    );

    for (const definition of category.channels) {
      validateChannel(
        definition.key,
        definition.type,
        resources[category.key]
      );
    }
  }

  // ==========================================================
  // VALIDATION DES EMOJIS
  // ==========================================================

  const manifest = loadEmojiManifest();

  for (const [key, definition] of Object.entries(manifest)) {
    const id =
      resources.EMOJI_ASSETS?.[definition.filename];

    const emoji = emojis.get(id);

    if (!emoji) {
      errors.push(`Emoji manquant : ${key}`);
      continue;
    }

    if (
      Boolean(emoji.animated) !==
      definition.animated
    ) {
      errors.push(`Animation incorrecte : ${key}`);
    }

    const formatted =
      `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>`;

    const reference = key.startsWith('RANK_')
      ? resources.RANK_EMOJIS?.[key.slice(5)]
      : resources.EMOJIS?.[key];

    const expected = key.endsWith('_ID')
      ? emoji.id
      : formatted;

    if (reference !== expected) {
      errors.push(`Référence emoji invalide : ${key}`);
    }
  }

  // ==========================================================
  // VALIDATION DU PROPRIÉTAIRE
  // ==========================================================

  if (resources.BOT_OWNER_ID !== guild.ownerId) {
    errors.push('Identifiant du propriétaire incorrect.');
  }

  if (errors.length > 0) {
    throw new Error(
      'Configuration invalide :\n' +
      errors.join('\n')
    );
  }

  console.log('✅ Rôles validés');
  console.log('✅ Catégories et salons validés');
  console.log('✅ Emojis et références validés');
  console.log('✅ Propriétaire validé');

  return true;
}

module.exports = {
  validateSetup
};