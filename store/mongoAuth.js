const noId = { projection: { _id: 0 } };

export async function ensureAuthIndexes(db) {
  await Promise.all([
    db.collection('challenges').createIndex({ nonce: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('agentKeys').createIndex({ keyHash: 1 }, { unique: true }),
    db.collection('agentKeys').createIndex({ agentToken: 1, id: 1 }, { unique: true }),
  ]);
}

export function createMongoAuthStore(db, insertUnique) {
  const c = (name) => db.collection(name);
  return {
    insertChallenge: (rec) => insertUnique(c('challenges'), { ...rec, usedAt: null }),
    async consumeChallenge(nonce, account, nowIso) {
      return c('challenges').findOneAndUpdate({ nonce, account, usedAt: null, expiresAt: { $gt: nowIso } }, { $set: { usedAt: nowIso } }, { ...noId, returnDocument: 'after' });
    },
    insertSession: (rec) => insertUnique(c('sessions'), rec),
    getSession: (tokenHash, nowIso) => c('sessions').findOne({ tokenHash, expiresAt: { $gt: nowIso } }, noId),
    async deleteSession(tokenHash) {
      return (await c('sessions').deleteOne({ tokenHash })).deletedCount === 1;
    },
    insertAgentKey: (rec) => insertUnique(c('agentKeys'), { ...rec, revokedAt: null }),
    findAgentKey: (keyHash) => c('agentKeys').findOne({ keyHash, revokedAt: null }, noId),
    listAgentKeys: (agentToken) => c('agentKeys').find({ agentToken }, { projection: { _id: 0, keyHash: 0 } }).sort({ createdAt: -1 }).toArray(),
    async revokeAgentKey(agentToken, id, nowIso) {
      return (await c('agentKeys').updateOne({ agentToken, id, revokedAt: null }, { $set: { revokedAt: nowIso } })).modifiedCount === 1;
    },
  };
}
