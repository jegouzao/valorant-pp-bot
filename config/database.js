const mongoose = require('mongoose');

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGO_URI) {
    throw new Error(
      'La variable MONGO_URI est manquante.'
    );
  }

  await mongoose.connect(process.env.MONGO_URI);

  console.log('✅ MongoDB connecté');

  return mongoose.connection;
}

module.exports = {
  connectDatabase
};