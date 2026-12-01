const {
  PermissionsBitField
} = require('discord.js');

const {
  CATEGORIES,
  ROOT_CHANNELS
} = require('../config/template');

const {
  buildCategoryPermissions,
  buildChannelPermissions,
  buildOnboardingPermissions
} = require('./setupResources');

// ============================================================
// COMPARAISON DES PERMISSIONS
// ============================================================

function compareOverwrites(channel, expected, errors) {
  const actual = channel.permissionOverwrites.cache;

  const expectedIds = new Set(
    expected.map(entry => entry.id)
  );

  for (const entry of expected) {
    const overwrite = actual.get(entry.id);

    if (!overwrite) {
      errors.push(
        `${channel.name} : permission manquante pour ${entry.id}`
      );

      continue;
    }

    const expectedAllow = new PermissionsBitField(
      entry.allow || []
    ).bitfield;

    const expectedDeny = new PermissionsBitField(
      entry.deny || []
    ).bitfield;

    if (overwrite.allow.bitfield !== expectedAllow) {
      errors.push(
        `${channel.name} : autorisations incorrectes pour ${entry.id}`
      );
    }

    if (overwrite.deny.bitfield !== expectedDeny) {
      errors.push(
        `${channel.name} : restrictions incorrectes pour ${entry.id}`
      );
    }
  }

  for (const overwrite of actual.values()) {
    if (!expectedIds.has(overwrite.id)) {
      errors.push(
        `${channel.name} : permission supplémentaire non prévue (${overwrite.id})`
      );
    }
  }
}

// ============================================================
// AUDIT COMPLET DES RESSOURCES INSTALLÉES
// ============================================================

async function auditPermissions(guild, resources) {
  const errors = [];

  await guild.roles.fetch();

  const channels = await guild.channels.fetch();

  // Permissions globales

  if (guild.roles.everyone.permissions.bitfield !== 0n) {
    errors.push(
      '@everyone possède encore des permissions globales.'
    );
  }

  // Onboarding

  for (const definition of ROOT_CHANNELS) {
    const channel = channels.get(
      resources[definition.key]
    );

    if (!channel) {
      errors.push(`Salon absent : ${definition.name}`);
      continue;
    }

    compareOverwrites(
      channel,
      buildOnboardingPermissions(guild),
      errors
    );
  }

  // Catégories et salons permanents

  for (const category of CATEGORIES) {
    const categoryChannel = channels.get(
      resources[category.key]
    );

    if (!categoryChannel) {
      errors.push(`Catégorie absente : ${category.name}`);
      continue;
    }

    compareOverwrites(
      categoryChannel,
      buildCategoryPermissions(
        guild,
        category,
        resources
      ),
      errors
    );

    for (const definition of category.channels) {
      const channel = channels.get(
        resources[definition.key]
      );

      if (!channel) {
        errors.push(`Salon absent : ${definition.name}`);
        continue;
      }

      compareOverwrites(
        channel,
        buildChannelPermissions(
          guild,
          category,
          definition,
          resources
        ),
        errors
      );
    }
  }

  if (errors.length > 0) {
    console.error(
      '❌ Audit des permissions :\n' +
      errors.join('\n')
    );

    throw new Error(
      `Audit des permissions échoué : ${errors.length} anomalie(s).`
    );
  }

  console.log('🔒 Audit des permissions réussi');

  return true;
}

module.exports = {
  auditPermissions
};