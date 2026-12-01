const fs = require('fs');
const path = require('path');

const {
  saveResources
} = require('./setupResources');

const EMOJI_DIRECTORY = path.join(
  __dirname,
  '..',
  'assets',
  'emojis'
);

const MANIFEST_PATH = path.join(
  EMOJI_DIRECTORY,
  'manifest.json'
);

// ============================================================
// CHARGEMENT DU MANIFESTE
// ============================================================

function loadEmojiManifest() {
  const manifest = JSON.parse(
    fs.readFileSync(MANIFEST_PATH, 'utf8')
  );

  for (const [key, definition] of Object.entries(manifest)) {
    if (
      typeof definition.filename !== 'string' ||
      path.basename(definition.filename) !== definition.filename ||
      !/\.(png|gif)$/i.test(definition.filename)
    ) {
      throw new Error(
        `Fichier emoji invalide : ${key}`
      );
    }

    const filePath = path.join(
      EMOJI_DIRECTORY,
      definition.filename
    );

    if (!fs.existsSync(filePath)) {
      throw new Error(
        `Image emoji manquante : ${definition.filename}`
      );
    }
  }

  return manifest;
}

// ============================================================
// NOM NORMALISÉ DES EMOJIS
// ============================================================

function getEmojiName(filename) {
  return path
    .parse(filename)
    .name
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .slice(0, 32);
}

// ============================================================
// CRÉATION OU RÉCUPÉRATION D'UN EMOJI
// ============================================================

async function ensureEmoji(
  client,
  definition,
  existingId,
  existingEmojis
) {
  const name = getEmojiName(definition.filename);

  if (existingId) {
    const existing = existingEmojis.get(existingId);

    if (existing) {
      if (
        existing.name !== name ||
        Boolean(existing.animated) !== definition.animated
      ) {
        throw new Error(
          `Emoji enregistré incompatible : ${name}`
        );
      }

      console.log(`♻️ Emoji conservé : ${name}`);

      return existing;
    }
  }

  const collision = existingEmojis.find(
    emoji => emoji.name === name
  );

  if (collision) {
    throw new Error(
      `Emoji non enregistré déjà présent : ${name}`
    );
  }

  const attachment = fs.readFileSync(
    path.join(
      EMOJI_DIRECTORY,
      definition.filename
    )
  );

  const emoji = await client.application.emojis.create({
    attachment,
    name
  });

  existingEmojis.set(emoji.id, emoji);

  console.log(`✅ Emoji créé : ${name}`);

  return emoji;
}

// ============================================================
// FORMATAGE DES RÉFÉRENCES DISCORD
// ============================================================

function formatEmoji(emoji) {
  return `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>`;
}

// ============================================================
// INSTALLATION DES EMOJIS
// ============================================================

async function installEmojis(client, guild, resources) {
  const manifest = loadEmojiManifest();

  await client.application.fetch();

  const existingEmojis =
    await client.application.emojis.fetch();

  resources.EMOJI_ASSETS ??= {};
  resources.EMOJIS ??= {};
  resources.RANK_EMOJIS ??= {};

  const importedFiles = new Map();

  for (const [key, definition] of Object.entries(manifest)) {
    let emoji = importedFiles.get(
      definition.filename
    );

    if (!emoji) {
      emoji = await ensureEmoji(
        client,
        definition,
        resources.EMOJI_ASSETS[definition.filename],
        existingEmojis
      );

      importedFiles.set(
        definition.filename,
        emoji
      );

      resources.EMOJI_ASSETS[definition.filename] =
        emoji.id;
    }

    if (key.startsWith('RANK_')) {
      const rankName = key.slice(5);

      resources.RANK_EMOJIS[rankName] =
        formatEmoji(emoji);

    } else if (key.endsWith('_ID')) {
      resources.EMOJIS[key] = emoji.id;

    } else {
      resources.EMOJIS[key] =
        formatEmoji(emoji);
    }

    await saveResources(
      guild.id,
      resources
    );
  }

  console.log(
    `✅ ${importedFiles.size} emojis importés`
  );

  console.log(
    `✅ ${Object.keys(manifest).length} références configurées`
  );

  return resources;
}

module.exports = {
  loadEmojiManifest,
  installEmojis
};