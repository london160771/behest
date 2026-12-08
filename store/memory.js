import { collection, newest } from './memoryCollection.js';
import { createMemoryAuthStore } from './memoryAuth.js';

export function createMemoryStore() {
  const mandates = collection([['hash']]);
  const behests = collection([['nonce']]);
  const nonces = collection([['nonce']]);
  const checkins = collection();
  const revocations = collection([['mandateHash']]);
  const receipts = collection([['id']]);
  const scoped = (agentToken) => (r) => r.agentToken === agentToken;

  return {
    kind: 'memory',
    ...createMemoryAuthStore(),
    async insertMandate(rec) {
      return mandates.insert({ spentCents: 0, ...rec });
    },
    async getMandate(agentToken, hash) {
      return mandates.findOne((r) => r.agentToken === agentToken && r.hash === hash);
    },
    async latestMandate(agentToken) {
      return mandates.find(scoped(agentToken)).sort(newest('createdAt'))[0] ?? null;
    },
    async setMandateStatus(agentToken, hash, status) {
      return mandates.update((r) => r.agentToken === agentToken && r.hash === hash, (r) => void (r.status = status));
    },
    async addSpend(agentToken, hash, amountCents, totalCapCents) {
      return mandates.update(
        (r) => r.agentToken === agentToken && r.hash === hash,
        (r) => {
          if (r.spentCents + amountCents > totalCapCents) return false;
          r.spentCents += amountCents;
        },
      );
    },
    async listRecords(agentToken) {
      const byAgent = scoped(agentToken);
      return { mandates: mandates.find(byAgent), checkins: checkins.find(byAgent), revocations: revocations.find(byAgent) };
    },
    async insertRevocation(rec) {
      return revocations.insert(rec);
    },
    async isRevoked(agentToken, mandateHash) {
      return Boolean(revocations.findOne((r) => r.agentToken === agentToken && r.mandateHash === mandateHash));
    },
    async insertCheckin(rec) {
      return checkins.insert(rec);
    },
    async lastCheckinAt(agentToken, mandateHash) {
      const last = checkins.find((r) => r.agentToken === agentToken && r.mandateHash === mandateHash).sort(newest('at'))[0];
      return last ? Date.parse(last.at) : null;
    },
    async consumeNonce(agentToken, nonce, at) {
      return nonces.insert({ agentToken, nonce, at });
    },
    async isNonceUsed(agentToken, nonce) {
      return Boolean(nonces.findOne((r) => r.nonce === nonce));
    },
    async insertBehest(rec) {
      return behests.insert(rec);
    },
    async listBehests(agentToken, status) {
      return behests.find((r) => r.agentToken === agentToken && (!status || r.status === status)).sort(newest('createdAt'));
    },
    async markDelivered(agentToken, nonces) {
      behests.updateAll((r) => r.agentToken === agentToken && nonces.includes(r.nonce) && r.status === 'queued', (r) => void (r.status = 'delivered'));
    },
    async setBehestStatus(agentToken, nonce, status) {
      return behests.update((r) => r.agentToken === agentToken && r.nonce === nonce, (r) => void (r.status = status));
    },
    async insertReceipt(rec) {
      return receipts.insert(rec);
    },
    async getReceipt(id) {
      return receipts.findOne((r) => r.id === id);
    },
    async listReceipts(agentToken) {
      return receipts.find(scoped(agentToken)).sort(newest('at'));
    },
  };
}
