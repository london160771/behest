const HASH_TEXT = /^[0-9a-f]{64}$/;

export function anchorValueHex(mandateHash) {
  const text = String(mandateHash).toLowerCase();
  if (!HASH_TEXT.test(text)) throw new Error('Mandate hash must be 64 hex characters');
  return [...text].map((c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
}

export function mandateHashFromValueHex(valueHex) {
  if (typeof valueHex !== 'string' || valueHex.length % 2 !== 0) return null;
  const text = valueHex.match(/../g)?.map((b) => String.fromCharCode(parseInt(b, 16))).join('') ?? '';
  return HASH_TEXT.test(text) ? text : null;
}
