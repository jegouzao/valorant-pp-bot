require('dotenv').config();

const fs = require('fs');
const path = require('path');

const {
  connectDatabase
} = require('./config/database');

const ServerConfig = require('./models/ServerConfig');

async function bootstrap() {
  console.log('🚀 Démarrage de Boombot V4');

  const guildId = process.env.GUILD_ID;

  if (!guildId || !/^\d{17,20}$/.test(guildId)) {
    throw new Error(
      'La variable GUILD_ID est manquante ou invalide.'
    );
  }

  await connectDatabase();
await ServerConfig.init();
  const installation = await ServerConfig
    .findOne({ guildId })
    .lean();

  // Installation V4 déjà configurée
  if (installation?.status === 'ready') {
    process.env.SERVER_CONFIG_JSON =
      JSON.stringify(installation.resources);

    console.log('✅ Configuration MongoDB chargée');
    console.log('🚀 Mode opérationnel');

    require('./index');
    return;
  }

  // Installation historique : compatibilité temporaire
  const localConfigPath = path.join(
    __dirname,
    'config',
    'server.local.js'
  );

if (
  !installation &&
  process.env.ALLOW_SERVER_SETUP !== 'true' &&
  (
    process.env.SERVER_CONFIG_JSON ||
    fs.existsSync(localConfigPath)
  )
) {
    console.log('⚠️ Configuration historique détectée');
    console.log('🚀 Mode compatibilité');

    require('./index');
    return;
  }

  // Nouvelle installation ou installation interrompue
  console.log('🛠️ Mode installation');

  const {
    startSetupMode
  } = require('./handlers/setup');

await startSetupMode(guildId);
}

bootstrap().catch(error => {
  console.error(
    '❌ Échec du démarrage :',
    error
  );

  process.exit(1);
});