const mongoose = require('mongoose');

const serverConfigSchema = new mongoose.Schema(
  {
    guildId: {
      type: String,
      required: true,
      unique: true
    },

    schemaVersion: {
      type: Number,
      default: 1
    },

    status: {
      type: String,
      enum: [
        'pending',
        'installing',
        'ready',
        'failed'
      ],
      default: 'pending'
    },

    resources: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({})
    },

    setupBy: {
      type: String,
      default: null
    },

    installedAt: {
      type: Date,
      default: null
    },

    lastError: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true,
    minimize: false
  }
);

module.exports =
  mongoose.models.ServerConfig ||
  mongoose.model('ServerConfig', serverConfigSchema);