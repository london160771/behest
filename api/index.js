import { BehestError } from '../core/errors.js';
import { errorResponse } from './_lib/http.js';
import { handle } from './_lib/router.js';
import { productionDeps } from './_lib/deps.js';

async function serve(request) {
  let deps;
  try {
    deps = await productionDeps();
  } catch (e) {
    return errorResponse(new BehestError('STORE_UNAVAILABLE', `Database connection failed: ${e.message}`));
  }
  return handle(request, deps);
}

export { serve as GET, serve as POST, serve as DELETE };
