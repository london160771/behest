import { describe } from 'vitest';
import { createMemoryStore } from '../store/memory.js';
import { storeContract } from './helpers/storeContract.js';

describe('store/memory contract', () => storeContract(async () => createMemoryStore()));
