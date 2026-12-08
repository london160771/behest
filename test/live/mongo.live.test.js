import { describe } from 'vitest';
import { connectMongoStore } from '../../store/mongo.js';
import { storeContract } from '../helpers/storeContract.js';

const uri = process.env.MONGODB_URI;

describe.skipIf(!uri)('live: store/mongo contract (needs MONGODB_URI)', () => storeContract(() => connectMongoStore(uri, 'behest_test')));
