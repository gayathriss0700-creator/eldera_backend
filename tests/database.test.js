const assert = require('node:assert/strict');
const { test } = require('node:test');
const mongoose = require('mongoose');
const connectDatabase = require('../src/config/database');

test('database connection uses MONGODB_URI or falls back to MONGO_URI', async () => {
  const originalMongodbUri = process.env.MONGODB_URI;
  const originalMongoUri = process.env.MONGO_URI;
  const originalConnect = mongoose.connect;
  const originalLog = console.log;
  const calls = [];
  mongoose.connect = async (...args) => {
    calls.push(args);
  };
  console.log = () => {};

  try {
    process.env.MONGODB_URI = 'mongodb://primary.example/eldera';
    process.env.MONGO_URI = 'mongodb://fallback.example/eldera';
    await connectDatabase();
    process.env.MONGODB_URI = '';
    await connectDatabase();
  } finally {
    mongoose.connect = originalConnect;
    console.log = originalLog;
    if (originalMongodbUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = originalMongodbUri;
    if (originalMongoUri === undefined) delete process.env.MONGO_URI;
    else process.env.MONGO_URI = originalMongoUri;
  }

  assert.deepEqual(calls, [
    ['mongodb://primary.example/eldera', { serverSelectionTimeoutMS: 10000 }],
    ['mongodb://fallback.example/eldera', { serverSelectionTimeoutMS: 10000 }]
  ]);
});
