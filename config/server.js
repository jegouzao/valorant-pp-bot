const fs = require('fs');
const path = require('path');

const localPath = path.join(__dirname, 'server.local.js');

function loadServerConfig() {
  if (process.env.SERVER_CONFIG_JSON) {
    return JSON.parse(process.env.SERVER_CONFIG_JSON);
  }

  if (fs.existsSync(localPath)) {
    return require(localPath);
  }

  throw new Error(
    'Configuration serveur introuvable.'
  );
}

module.exports = loadServerConfig();