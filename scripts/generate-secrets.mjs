import { randomBytes } from 'node:crypto';
const secret = (bytes = 48) => randomBytes(bytes).toString('base64url');
console.log(`JWT_ACCESS_SECRET=${secret()}`);
console.log(`JWT_REFRESH_SECRET=${secret()}`);
console.log(`ORDER_TOKEN_PEPPER=${secret()}`);
console.log(`DATA_ENCRYPTION_KEY_BASE64=${randomBytes(32).toString('base64')}`);
