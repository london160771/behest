import { describe, expect, it } from 'vitest';
import { makeApiWorld } from './helpers/apiWorld.js';

describe('api: wallet sign-in (FR-AUTH-001)', () => {
  it('signs in with a signed challenge and sets an httpOnly session cookie', async () => {
    const w = await makeApiWorld();
    const ch = await w.call('POST', '/api/auth/challenge', { body: { account: w.alice.address } });
    expect(ch.status).toBe(200);
    const signature = await w.alice.signText(ch.body.message);
    const res = await w.call('POST', '/api/auth/verify', { body: { account: w.alice.address, nonce: ch.body.nonce, signature } });
    expect(res.status).toBe(200);
    expect(res.headers.get('set-cookie')).toMatch(/behest_session=.+; HttpOnly; Secure; SameSite=Lax/);
    const me = await w.call('GET', '/api/me/agents', { cookie: res.headers.get('set-cookie').split(';')[0] });
    expect(me.body).toMatchObject({ account: w.alice.address, agents: [{ agentToken: 'AgentA' }] });
  });

  it('rejects a reused challenge', async () => {
    const w = await makeApiWorld();
    const ch = await w.call('POST', '/api/auth/challenge', { body: { account: w.alice.address } });
    const body = { account: w.alice.address, nonce: ch.body.nonce, signature: await w.alice.signText(ch.body.message) };
    expect((await w.call('POST', '/api/auth/verify', { body })).status).toBe(200);
    expect((await w.call('POST', '/api/auth/verify', { body })).body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects an expired challenge', async () => {
    const w = await makeApiWorld();
    const ch = await w.call('POST', '/api/auth/challenge', { body: { account: w.alice.address } });
    w.setNow(w.now() + 6 * 60 * 1000);
    const res = await w.call('POST', '/api/auth/verify', { body: { account: w.alice.address, nonce: ch.body.nonce, signature: await w.alice.signText(ch.body.message) } });
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects a signature from the wrong account', async () => {
    const w = await makeApiWorld();
    const ch = await w.call('POST', '/api/auth/challenge', { body: { account: w.alice.address } });
    const res = await w.call('POST', '/api/auth/verify', { body: { account: w.alice.address, nonce: ch.body.nonce, signature: await w.bob.signText(ch.body.message) } });
    expect(res.status).toBe(403);
    expect(res.body.error).toMatchObject({ code: 'BAD_SIGNATURE', retryable: false });
  });

  it('logs out and the session stops working', async () => {
    const w = await makeApiWorld();
    const cookie = await w.signIn(w.alice);
    expect((await w.call('POST', '/api/auth/logout', { cookie })).status).toBe(200);
    expect((await w.call('GET', '/api/me/agents', { cookie })).body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects requests with no session or a forged one', async () => {
    const w = await makeApiWorld();
    expect((await w.call('GET', '/api/me/agents')).status).toBe(401);
    expect((await w.call('GET', '/api/me/agents', { cookie: 'behest_session=forged' })).status).toBe(401);
  });

  it('rate-limits sign-in with 429 and retryable true (FR-RL-001)', async () => {
    const w = await makeApiWorld({ limits: { auth: 2, check: 2, verify: 2 } });
    const body = { account: w.alice.address };
    await w.call('POST', '/api/auth/challenge', { body });
    await w.call('POST', '/api/auth/challenge', { body });
    const res = await w.call('POST', '/api/auth/challenge', { body });
    expect(res.status).toBe(429);
    expect(res.body.error).toMatchObject({ code: 'RATE_LIMITED', retryable: true });
    expect((await w.call('POST', '/api/auth/challenge', { body, ip: '2.2.2.2' })).status).toBe(200);
  });

  it('returns structured errors for bad input and unknown routes', async () => {
    const w = await makeApiWorld();
    expect((await w.call('POST', '/api/auth/challenge', { body: { account: 'nope' } })).body.error).toMatchObject({ code: 'BAD_REQUEST', retryable: false, nextAction: expect.any(String) });
    expect((await w.call('GET', '/api/nope')).status).toBe(404);
  });
});
