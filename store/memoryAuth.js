import { collection, newest } from './memoryCollection.js';

export function createMemoryAuthStore() {
  const challenges = collection([['nonce']]);
  const sessions = collection([['tokenHash']]);
  const agentKeys = collection([['keyHash'], ['id']]);

  return {
    async insertChallenge(rec) {
      return challenges.insert({ ...rec, usedAt: null });
    },
    async consumeChallenge(nonce, account, nowIso) {
      let found = null;
      challenges.update(
        (r) => r.nonce === nonce && r.account === account && r.usedAt === null && r.expiresAt > nowIso,
        (r) => {
          r.usedAt = nowIso;
          found = structuredClone(r);
        },
      );
      return found;
    },
    async insertSession(rec) {
      return sessions.insert(rec);
    },
    async getSession(tokenHash, nowIso) {
      return sessions.findOne((r) => r.tokenHash === tokenHash && r.expiresAt > nowIso);
    },
    async deleteSession(tokenHash) {
      return sessions.remove((r) => r.tokenHash === tokenHash);
    },
    async insertAgentKey(rec) {
      return agentKeys.insert({ ...rec, revokedAt: null });
    },
    async findAgentKey(keyHash) {
      return agentKeys.findOne((r) => r.keyHash === keyHash && r.revokedAt === null);
    },
    async listAgentKeys(agentToken) {
      return agentKeys
        .find((r) => r.agentToken === agentToken)
        .sort(newest('createdAt'))
        .map(({ keyHash: _keyHash, ...rest }) => rest);
    },
    async revokeAgentKey(agentToken, id, nowIso) {
      return agentKeys.update((r) => r.agentToken === agentToken && r.id === id && r.revokedAt === null, (r) => void (r.revokedAt = nowIso));
    },
  };
}
