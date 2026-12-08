import { createHash, randomBytes } from 'node:crypto';
import { SECRET_BYTES } from '../../config/app.js';

export const newSecret = (prefix = '') => prefix + randomBytes(SECRET_BYTES).toString('base64url');
export const hashSecret = (secret) => createHash('sha256').update(secret).digest('hex');
export const newPublicId = () => randomBytes(16).toString('base64url');
