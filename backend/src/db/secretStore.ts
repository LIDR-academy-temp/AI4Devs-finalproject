import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export interface PlatformSecrets {
  apiKey?: string;
  /** The secret the receiver uses, typed by the tester. */
  signingSecret?: string;
  /** The secret of `stripe listen`, read from its output. It signs what reaches the ingest endpoint. */
  listenerSecret?: string | undefined;
}

/** The secret for signing the deliveries to a platform. */
export function deliverySecret(platform: { secretSource: 'cli' | 'manual' }, secrets: PlatformSecrets): string | undefined {
  return platform.secretSource === 'cli' ? secrets.listenerSecret : secrets.signingSecret;
}

/** Keys and signing secrets live here and not in the database. Unencrypted: a stated limit of a local tool. */
export interface SecretStore {
  get(platformId: number): PlatformSecrets;
  set(platformId: number, secrets: PlatformSecrets): void;
}

export function memorySecretStore(): SecretStore {
  const all = new Map<number, PlatformSecrets>();
  return {
    get: (id) => all.get(id) ?? {},
    set: (id, secrets) => void all.set(id, { ...all.get(id), ...secrets }),
  };
}

export function fileSecretStore(file: string): SecretStore {
  const read = (): Record<string, PlatformSecrets> => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {});
  return {
    get: (id) => read()[id] ?? {},
    set(id, secrets) {
      const all = read();
      all[id] = { ...all[id], ...secrets };
      writePrivateFile(file, JSON.stringify(all, null, 2));
    },
  };
}

/** Written to a temporary file and renamed, so a crash never leaves half a file. */
export function writePrivateFile(file: string, content: string): void {
  mkdirSync(dirname(file), { recursive: true });
  const temporary = `${file}.tmp`;
  writeFileSync(temporary, content, { mode: 0o600 });
  chmodSync(temporary, 0o600);
  renameSync(temporary, file);
}
