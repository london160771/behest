import { describe, expect, it } from 'vitest';
import { serializeTypeValue } from '@concordium/web-sdk';
import { setMetadataParameters, setMetadataTypeSchema, toBase64 } from '../core/setMetadataSchema.js';
import gate0 from '../evidence/gate0.json' with { type: 'json' };

const payload = gate0.steps.find((s) => s.name.startsWith('build_set_metadata')).raw;

describe('core/setMetadataSchema (wallet anchoring, PRD §16 P4)', () => {
  it('serializes the MCP parameter_json to exactly the MCP parameter_hex', () => {
    const schema = setMetadataTypeSchema();
    const param = serializeTypeValue(setMetadataParameters(payload.parameter_json), schema.buffer);
    expect(Buffer.from(param.buffer).toString('hex')).toBe(payload.parameter_hex);
  });

  it('encodes the schema as base64 for the wallet', () => {
    expect(toBase64(Uint8Array.from([1, 2, 3]))).toBe('AQID');
  });
});
