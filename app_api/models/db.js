const mongoose = require('mongoose');
const host = process.env.DB_HOST || '127.0.0.1';
const dbURI = `mongodb://${host}/travlr`;
const connect = () => mongoose.connect(dbURI, { serverSelectionTimeoutMS: 5000 });
mongoose.connection.on('connected', () => console.log(`Mongoose connected to ${dbURI}`));
mongoose.connection.on('disconnected', () => console.log('Mongoose disconnected'));
require('./travlr');
module.exports = { mongoose, connect };
