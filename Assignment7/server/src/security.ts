import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";

const KEY_LENGTH = 64;

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      KEY_LENGTH,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => {
        if (error) {
          reject(error);
        } else {
          resolve(key);
        }
      }
    );
  });
}

// Securely hash a password using a random salt.
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt);

  return `${salt}:${key.toString("hex")}`;
}

// Verify a password against its stored hash.
export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split(":");

  if (parts.length !== 2) {
    return false;
  }

  const [salt, hash] = parts;

  if (
    !/^[a-f0-9]{32}$/.test(salt) ||
    !/^[a-f0-9]{128}$/.test(hash)
  ) {
    return false;
  }

  const storedKey = Buffer.from(hash, "hex");
  const suppliedKey = await deriveKey(password, salt);

  return timingSafeEqual(storedKey, suppliedKey);
}

// Generate a random authentication token.
export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

// Hash session tokens before storing them.
export function hashToken(token: string): string {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}