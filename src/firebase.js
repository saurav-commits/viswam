
/**
 * Proxy to unified TypeScript Firebase hub.
 * Resolves resolution conflicts between src/firebase.js and src/firebase/
 */
import { app, db, auth, storage } from './firebase/index';

export { db, auth, storage };
export default app;
