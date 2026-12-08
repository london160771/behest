const TYPE = { U8: 2, LIST: 16, STRUCT: 20, STRING: 22 };
const SIZE = { U8: 0, U32: 2 };
const NAMED_FIELDS = 0;

function u32le(n) {
  return [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >> 24) & 0xff];
}

function field(name, typeBytes) {
  const bytes = [...new TextEncoder().encode(name)];
  return [...u32le(bytes.length), ...bytes, ...typeBytes];
}

export function setMetadataTypeSchema() {
  const fields = [field('token_id', [TYPE.LIST, SIZE.U8, TYPE.U8]), field('key', [TYPE.STRING, SIZE.U32]), field('value', [TYPE.LIST, SIZE.U32, TYPE.U8])];
  return Uint8Array.from([TYPE.STRUCT, NAMED_FIELDS, ...u32le(fields.length), ...fields.flat()]);
}

function hexToBytes(hex) {
  return hex.match(/../g)?.map((b) => parseInt(b, 16)) ?? [];
}

export function setMetadataParameters(parameterJson) {
  return { token_id: hexToBytes(parameterJson.token_id), key: parameterJson.key, value: parameterJson.value };
}

export function toBase64(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
