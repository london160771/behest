import { describe, expect, it } from 'vitest';
import { anchorValueHex, mandateHashFromValueHex } from '../core/anchorValue.js';

describe('anchor value encoding', () => {
  const hash = '9b05190289e9ab1dc78a671653abcd022c30eeada6fa1b943769bb35a964174d';

  it('encodes the hash as 64 printable ASCII characters', () => {
    const hex = anchorValueHex(hash.toUpperCase());
    expect(hex).toHaveLength(128);
    expect(hex.match(/../g).every((b) => parseInt(b, 16) >= 0x30 && parseInt(b, 16) <= 0x66)).toBe(true);
  });

  it('round-trips and rejects anything else', () => {
    expect(mandateHashFromValueHex(anchorValueHex(hash))).toBe(hash);
    expect(mandateHashFromValueHex(hash)).toBeNull();
    expect(mandateHashFromValueHex('abc')).toBeNull();
    expect(mandateHashFromValueHex(undefined)).toBeNull();
    expect(() => anchorValueHex('xyz')).toThrow();
  });
});
