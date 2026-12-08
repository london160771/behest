import { MongoClient } from 'mongodb';
import { createMongoAuthStore, ensureAuthIndexes } from './mongoAuth.js';

const DUPLICATE_KEY = 11000;
const noId = { projection: { _id: 0 } };

async function insertUnique(col, rec) {
  try {
    await col.insertOne({ ...rec });
    return true;
  } catch (e) {
    if (e.code === DUPLICATE_KEY) return false;
    throw e;
  }
}

export async function ensureIndexes(db) {
  await Promise.all([
    db.collection('mandates').createIndex({ hash: 1 }, { unique: true }),
    db.collection('mandates').createIndex({ agentToken: 1, createdAt: -1 }),
    db.collection('behests').createIndex({ nonce: 1 }, { unique: true }),
    db.collection('behests').createIndex({ agentToken: 1, status: 1, createdAt: -1 }),
    db.collection('usedNonces').createIndex({ nonce: 1 }, { unique: true }),
    db.collection('checkins').createIndex({ agentToken: 1, mandateHash: 1, at: -1 }),
    db.collection('revocations').createIndex({ mandateHash: 1 }, { unique: true }),
    db.collection('receipts').createIndex({ id: 1 }, { unique: true }),
    db.collection('receipts').createIndex({ agentToken: 1, at: -1 }),
    ensureAuthIndexes(db),
  ]);
}

export function createMongoStore(db) {
  const c = (name) => db.collection(name);

  return {
    kind: 'mongo',
    ...createMongoAuthStore(db, insertUnique),
    insertMandate: (rec) => insertUnique(c('mandates'), { spentCents: 0, ...rec }),
    getMandate: (agentToken, hash) => c('mandates').findOne({ agentToken, hash }, noId),
    latestMandate: (agentToken) => c('mandates').findOne({ agentToken }, { ...noId, sort: { createdAt: -1 } }),
    async setMandateStatus(agentToken, hash, status) {
      return (await c('mandates').updateOne({ agentToken, hash }, { $set: { status } })).matchedCount === 1;
    },
    async addSpend(agentToken, hash, amountCents, totalCapCents) {
      const res = await c('mandates').updateOne({ agentToken, hash, spentCents: { $lte: totalCapCents - amountCents } }, { $inc: { spentCents: amountCents } });
      return res.modifiedCount === 1;
    },
    async listRecords(agentToken) {
      const [mandates, checkins, revocations] = await Promise.all(['mandates', 'checkins', 'revocations'].map((n) => c(n).find({ agentToken }, noId).toArray()));
      return { mandates, checkins, revocations };
    },
    insertRevocation: (rec) => insertUnique(c('revocations'), rec),
    async isRevoked(agentToken, mandateHash) {
      return (await c('revocations').countDocuments({ agentToken, mandateHash }, { limit: 1 })) > 0;
    },
    insertCheckin: (rec) => insertUnique(c('checkins'), rec),
    async lastCheckinAt(agentToken, mandateHash) {
      const last = await c('checkins').findOne({ agentToken, mandateHash }, { ...noId, sort: { at: -1 } });
      return last ? Date.parse(last.at) : null;
    },
    consumeNonce: (agentToken, nonce, at) => insertUnique(c('usedNonces'), { agentToken, nonce, at }),
    async isNonceUsed(_agentToken, nonce) {
      return (await c('usedNonces').countDocuments({ nonce }, { limit: 1 })) > 0;
    },
    insertBehest: (rec) => insertUnique(c('behests'), rec),
    listBehests: (agentToken, status) => c('behests').find({ agentToken, ...(status ? { status } : {}) }, noId).sort({ createdAt: -1 }).toArray(),
    async markDelivered(agentToken, nonces) {
      await c('behests').updateMany({ agentToken, nonce: { $in: nonces }, status: 'queued' }, { $set: { status: 'delivered' } });
    },
    async setBehestStatus(agentToken, nonce, status) {
      return (await c('behests').updateOne({ agentToken, nonce }, { $set: { status } })).matchedCount === 1;
    },
    insertReceipt: (rec) => insertUnique(c('receipts'), rec),
    getReceipt: (id) => c('receipts').findOne({ id }, noId),
    listReceipts: (agentToken) => c('receipts').find({ agentToken }, noId).sort({ at: -1 }).toArray(),
  };
}

let cached;

export async function connectMongoStore(uri, dbName) {
  if (!cached) {
    cached = (async () => {
      const client = await new MongoClient(uri).connect();
      const db = client.db(dbName);
      await ensureIndexes(db);
      return { client, store: createMongoStore(db) };
    })();
    cached.catch(() => {
      cached = undefined;
    });
  }
  return (await cached).store;
}
