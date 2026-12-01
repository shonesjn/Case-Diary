const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const STORAGE_DIR = path.join(__dirname, '..', 'storage', 'evidence');

function ensureStorageDir() {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }
}

function getMasterKey() {
  const configured = process.env.EVIDENCE_MASTER_KEY;
  if (configured && /^[0-9a-fA-F]{64}$/.test(configured.trim())) {
    return Buffer.from(configured.trim(), 'hex');
  }
  // Deterministic 32-byte fallback for local dev when EVIDENCE_MASTER_KEY is not set
  return crypto
    .createHash('sha256')
    .update(process.env.PRIVATE_KEY || 'casesecure-local-dev-key')
    .digest();
}

function computeSha256(buffer) {
  const start = performance.now();
  const hash = crypto.createHash('sha256').update(buffer).digest('hex');
  const hashTimeMs = Number((performance.now() - start).toFixed(3));
  return { hash, hashTimeMs };
}

function encryptAndStoreEvidence(buffer, metadata) {
  ensureStorageDir();
  const start = performance.now();

  const key = getMasterKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const storageRef = `${Date.now()}-${crypto.randomUUID()}`;
  const encPath = path.join(STORAGE_DIR, `${storageRef}.enc`);
  const metaPath = path.join(STORAGE_DIR, `${storageRef}.meta.json`);

  fs.writeFileSync(encPath, encrypted);
  fs.writeFileSync(
    metaPath,
    JSON.stringify(
      {
        storageRef,
        algorithm: 'aes-256-gcm',
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex'),
        originalName: metadata.originalName,
        mimeType: metadata.mimeType,
        size: metadata.size
      },
      null,
      2
    ),
    'utf8'
  );

  const encryptTimeMs = Number((performance.now() - start).toFixed(3));
  return { storageRef, encryptTimeMs };
}

function decryptStoredEvidence(storageRef) {
  const safeRef = path.basename(storageRef);
  const encPath = path.join(STORAGE_DIR, `${safeRef}.enc`);
  const metaPath = path.join(STORAGE_DIR, `${safeRef}.meta.json`);

  if (!fs.existsSync(encPath) || !fs.existsSync(metaPath)) {
    throw new Error('Encrypted evidence file not found in off-chain storage');
  }

  const start = performance.now();
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const encrypted = fs.readFileSync(encPath);

  const key = getMasterKey();
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(meta.iv, 'hex')
  );
  decipher.setAuthTag(Buffer.from(meta.authTag, 'hex'));
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  const decryptTimeMs = Number((performance.now() - start).toFixed(3));

  return { buffer: decrypted, meta, decryptTimeMs };
}

module.exports = {
  computeSha256,
  encryptAndStoreEvidence,
  decryptStoredEvidence
};
