import { describe } from 'vitest';
import { connectMongoStore } from '../../store/mongo.js';
import { storeContract } from '../helpers/storeContract.js';

const uri = process.env.BEHEST_LIVE_MONGO === '1' ? process.env.MONGODB_URI : null;

describe.skipIf(!uri)('live: store/mongo contract (needs BEHEST_LIVE_MONGO=1 and MONGODB_URI)', () => storeContract(() => connectMongoStore(uri, 'behest_test')));
