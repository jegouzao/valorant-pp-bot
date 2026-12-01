const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  SlashCommandBuilder,
  REST,
  Routes,
  MessageFlags
} = require('discord.js');

const ServerConfig = require('../models/ServerConfig');

const {
  installRoles,
  installChannels,
  secureEveryoneRole,
  organizeRoles,
  organizeChannels
} = require('./setupResources');

const {
  installEmojis,
  loadEmojiManifest
} = require('./setupEmojis');

const {
  validateSetup
} = require('./validateSetup');

const {
  auditPermissions
} = require('./auditPermissions');

const setupLocks = new Set();

// ============================================================
// COMMANDE /SETUP
// ============================================================

const setupCommand = new SlashCommandBuilder()
  .setName('setup')
  .setDescription('Installer Boombot sur ce serveur')
  .setDefaultMemberPermissions(
    PermissionFlagsBits.Administrator
  )
  .addStringOption(option =>
    option
      .setName('confirmation')
      .setDescription('Écris INSTALLER pour confirmer')
      .setRequired(true)
  );

// ============================================================
// VÉRIFICATIONS PRÉALABLES
// ============================================================

async function validateInstallation(guild) {
      if (process.env.ALLOW_SERVER_SETUP !== 'true') {
    throw new Error(
      'Installation désactivée. ALLOW_SERVER_SETUP doit être explicitement activé.'
    );
  }

  const members = await guild.members.fetch();

  const otherMembers = members.filter(member =>
    !member.user.bot &&
    member.id !== guild.ownerId
  );

  if (otherMembers.size > 0) {
    throw new Error(
      'Le serveur contient déjà des membres humains. Installation refusée.'
    );
  }
  const botMember = await guild.members.fetchMe();

  if (
    !botMember.permissions.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    throw new Error(
      'Boombot doit disposer de la permission Administrateur pendant l’installation.'
    );
  }

  if (!guild.features.includes('COMMUNITY')) {
    throw new Error(
      'Active le mode Communauté avant de lancer /setup.'
    );
  }

  loadEmojiManifest();

  await guild.roles.fetch();
  await guild.channels.fetch();

  return true;
}

// ============================================================
// INSTALLATION
// ============================================================

async function handleSetup(interaction, client, guildId) {
  if (
    !interaction.inGuild() ||
    interaction.guildId !== guildId
  ) {
    return interaction.reply({
      content: 'Ce serveur n’est pas autorisé.',
      flags: MessageFlags.Ephemeral
    });
  }

  const guild = interaction.guild;

  if (interaction.user.id !== guild.ownerId) {
    return interaction.reply({
      content: 'Seul le propriétaire du serveur peut lancer cette installation.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (
    interaction.options.getString('confirmation') !==
    'INSTALLER'
  ) {
    return interaction.reply({
      content: 'Confirmation incorrecte. Écris INSTALLER.',
      flags: MessageFlags.Ephemeral
    });
  }

  if (setupLocks.has(guildId)) {
    return interaction.reply({
      content: 'Une installation est déjà en cours.',
      flags: MessageFlags.Ephemeral
    });
  }

  setupLocks.add(guildId);

  let installationClaimed = false;

  try {
    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    await validateInstallation(guild);

    await ServerConfig.init();

    const existing = await ServerConfig
      .findOne({ guildId })
      .lean();

    if (existing?.status === 'ready') {
      return interaction.editReply(
        'Ce serveur est déjà configuré.'
      );
    }

    if (existing?.status === 'installing') {
      return interaction.editReply(
        'Une installation est déjà enregistrée comme active. Une récupération manuelle est nécessaire.'
      );
    }

    // Première installation : refuser les serveurs
    // contenant déjà des membres humains autres
    // que leur propriétaire.

    if (!existing) {
      const members = await guild.members.fetch();

      const otherMembers = members.filter(member =>
        !member.user.bot &&
        member.id !== guild.ownerId
      );

      if (otherMembers.size > 0) {
        throw new Error(
          'L’installation initiale est réservée à un serveur vierge, sans autres membres humains.'
        );
      }

      await ServerConfig.create({
        guildId,
        status: 'pending',
        resources: {},
        setupBy: interaction.user.id
      });
    }

    // Verrou persistant MongoDB

    const configuration =
      await ServerConfig.findOneAndUpdate(
        {
          guildId,
          status: {
            $in: ['pending', 'failed']
          }
        },
        {
          $set: {
            status: 'installing',
            setupBy: interaction.user.id,
            lastError: null
          }
        },
        {
          returnDocument: 'after'
        }
      ).lean();

    if (!configuration) {
      throw new Error(
        'Impossible de verrouiller cette installation.'
      );
    }

    installationClaimed = true;

    const resources = configuration.resources || {};

    resources.BOT_OWNER_ID = guild.ownerId;

    await interaction.editReply(
      '⏳ Étape 1/5 — Création des rôles...'
    );

    await installRoles(guild, resources);
    await organizeRoles(guild, resources);

    await interaction.editReply(
      '⏳ Étape 2/5 — Création des catégories et salons...'
    );

    await installChannels(guild, resources);
    await organizeChannels(guild, resources);

    await interaction.editReply(
      '⏳ Étape 3/5 — Importation des emojis...'
    );

    await installEmojis(
      client,
      guild,
      resources
    );

    await interaction.editReply(
      '⏳ Étape 4/5 — Vérification des ressources...'
    );

   await validateSetup(
  client,
  guild,
  resources
);

// Sécurisation des permissions globales
await secureEveryoneRole(guild);

// Vérification des permissions enregistrées
await auditPermissions(
  guild,
  resources
);

    // L’installation n’est pas encore finalisée.
    // Les panneaux et l’audit des permissions
    // seront ajoutés à l’étape suivante.

const result = await ServerConfig.updateOne(
  {
    guildId,
    status: 'installing'
  },
  {
    $set: {
      resources,
      status: 'ready',
      installedAt: new Date(),
      lastError: null
    }
  }
);

if (result.matchedCount !== 1) {
  throw new Error(
    'Impossible de finaliser la configuration.'
  );
}

installationClaimed = false;

try {
  await interaction.editReply(
    '✅ Infrastructure Boombot installée.\n' +
    '🔒 Configuration et permissions validées.\n' +
    '💾 Ressources enregistrées dans MongoDB.\n\n' +
    '🔄 Redémarre Boombot pour initialiser les panneaux.'
  );
} catch (error) {
  console.error(
    'Impossible de transmettre la confirmation :',
    error.message
  );
}

console.log(
  '✅ Installation terminée — redémarrage nécessaire'
);

  } catch (error) {
    console.error('❌ Erreur setup :', error);

    if (installationClaimed) {
      await ServerConfig.updateOne(
        {
          guildId,
          status: 'installing'
        },
        {
          $set: {
            status: 'failed',
            lastError: error.message
          }
        }
      ).catch(console.error);
    }

    const payload = {
      content:
        '❌ Installation interrompue.\n' +
        error.message.slice(0, 1500)
    };

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(payload).catch(console.error);
    } else {
      await interaction.reply({
        ...payload,
        flags: MessageFlags.Ephemeral
      }).catch(console.error);
    }

  } finally {
    setupLocks.delete(guildId);
  }
}

// ============================================================
// DÉMARRAGE EN MODE INSTALLATION
// ============================================================

async function startSetupMode(guildId) {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers
    ]
  });

  client.once('clientReady', async () => {
    try {
      const guild = await client.guilds.fetch(guildId);

      const rest = new REST({ version: '10' })
        .setToken(process.env.TOKEN);

      await rest.put(
        Routes.applicationGuildCommands(
          client.user.id,
          guild.id
        ),
        {
          body: [
            setupCommand.toJSON()
          ]
        }
      );

      console.log('⚙️ Mode installation actif');
      console.log('✅ Commande /setup disponible');

    } catch (error) {
      console.error(
        '❌ Initialisation du setup :',
        error
      );

      client.destroy();
      process.exit(1);
    }
  });

  client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName !== 'setup') return;

    await handleSetup(
      interaction,
      client,
      guildId
    );
  });

  await client.login(process.env.TOKEN);
}

module.exports = {
  startSetupMode
};