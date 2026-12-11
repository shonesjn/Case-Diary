const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const LOCAL_IPFS_DIR = path.join(__dirname, '..', 'storage', 'ipfs');
const PINATA_PIN_URL = 'https://api.pinata.cloud/pinning/pinFileToIPFS';
const DEFAULT_PINATA_GATEWAY = 'https://gateway.pinata.cloud/ipfs';
const PUBLIC_IPFS_GATEWAY = 'https://ipfs.io/ipfs';

class IpfsServiceError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = 'IpfsServiceError';
    this.statusCode = statusCode;
  }
}

function getPinataHeaders() {
  const jwt = (process.env.PINATA_JWT || '').trim();
  if (jwt) {
    return { Authorization: `Bearer ${jwt}` };
  }
  const apiKey = (process.env.PINATA_API_KEY || '').trim();
  const secretKey = (process.env.PINATA_SECRET_API_KEY || '').trim();
  if (apiKey && secretKey) {
    return {
      pinata_api_key: apiKey,
      pinata_secret_api_key: secretKey
    };
  }
  return null;
}

function getGatewayBaseUrl() {
  const raw = (process.env.PINATA_GATEWAY || DEFAULT_PINATA_GATEWAY).trim();
  return raw.replace(/\/+$/, '');
}

function getActiveProvider() {
  if (getPinataHeaders()) return 'pinata';
  if ((process.env.IPFS_API_URL || '').trim()) return 'kubo-local-node';
  return 'local-ipfs-fallback';
}

function getIpfsStatus() {
  const provider = getActiveProvider();
  return {
    provider,
    configured: provider === 'pinata' || provider === 'kubo-local-node',
    gatewayUrl: getGatewayBaseUrl()
  };
}

function isValidCid(cid) {
  if (typeof cid !== 'string') return false;
  const trimmed = cid.trim();
  // CIDv0 (Qm..., 46 chars base58) or CIDv1 (baf..., lowercase alphanumeric)
  return /^Qm[1-9A-HJ-NP-Za-km-z]{44}$/.test(trimmed) || /^b[a-z2-7]{30,}$/i.test(trimmed);
}

/**
 * Generates a deterministic CIDv1-shaped base32 identifier from raw bytes
 * for local content-addressed fallback when Pinata keys are not configured.
 */
function computeLocalCid(buffer) {
  const digest = crypto.createHash('sha256').update(buffer).digest();
  // Base32 (RFC 4648 lowercase, no padding)
  const alphabet = 'abcdefghijklmnopqrstuvwxyz234567';
  let bits = 0;
  let value = 0;
  let out = '';
  // Prepend 0x01 (CIDv1) + 0x55 (raw) + 0x12 (sha2-256) + 0x20 (32 bytes)
  const cidBytes = Buffer.concat([Buffer.from([0x01, 0x55, 0x12, 0x20]), digest]);
  for (const byte of cidBytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += alphabet[(value << (5 - bits)) & 31];
  }
  return `b${out}`;
}

function ensureLocalIpfsDir() {
  if (!fs.existsSync(LOCAL_IPFS_DIR)) {
    fs.mkdirSync(LOCAL_IPFS_DIR, { recursive: true });
  }
}

async function uploadToPinata(buffer, metadata, headers) {
  const form = new FormData();
  const fileName = metadata.originalName || 'evidence-file';
  const mimeType = metadata.mimeType || 'application/octet-stream';
  form.append('file', new Blob([buffer], { type: mimeType }), fileName);

  form.append(
    'pinataMetadata',
    JSON.stringify({
      name: fileName,
      keyvalues: {
        firNumber: String(metadata.firNumber || ''),
        evidenceType: String(metadata.evidenceType || ''),
        sha256Hash: String(metadata.sha256Hash || '')
      }
    })
  );
  form.append('pinataOptions', JSON.stringify({ cidVersion: 1 }));

  const response = await fetch(PINATA_PIN_URL, {
    method: 'POST',
    headers,
    body: form
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new IpfsServiceError(
      `Pinata upload failed (${response.status}): ${errText || response.statusText}`,
      response.status === 401 || response.status === 403 ? 502 : response.status
    );
  }

  const data = await response.json();
  if (!data || !data.IpfsHash) {
    throw new IpfsServiceError('Pinata response did not include an IPFS CID (IpfsHash).', 502);
  }

  return data.IpfsHash;
}

async function uploadToKuboNode(buffer, metadata, apiUrl) {
  const form = new FormData();
  const fileName = metadata.originalName || 'evidence-file';
  const mimeType = metadata.mimeType || 'application/octet-stream';
  form.append('file', new Blob([buffer], { type: mimeType }), fileName);

  const baseUrl = apiUrl.replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/api/v0/add?cid-version=1&pin=true`, {
    method: 'POST',
    body: form
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new IpfsServiceError(`Local IPFS node upload failed (${response.status}): ${errText}`, 502);
  }

  const data = await response.json();
  if (!data || !data.Hash) {
    throw new IpfsServiceError('Local IPFS node did not return a CID.', 502);
  }
  return data.Hash;
}

/**
 * Upload an evidence file buffer to IPFS (Pinata -> Kubo -> local CID fallback).
 */
async function uploadToIpfs(buffer, metadata = {}) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new IpfsServiceError('Invalid or empty file buffer for IPFS upload.', 400);
  }

  const start = performance.now();
  const provider = getActiveProvider();
  let cid;

  if (provider === 'pinata') {
    cid = await uploadToPinata(buffer, metadata, getPinataHeaders());
  } else if (provider === 'kubo-local-node') {
    cid = await uploadToKuboNode(buffer, metadata, process.env.IPFS_API_URL.trim());
  } else {
    if (String(process.env.IPFS_ALLOW_LOCAL_FALLBACK || 'true').toLowerCase() === 'false') {
      throw new IpfsServiceError(
        'IPFS provider not configured. Set PINATA_JWT (or PINATA_API_KEY & PINATA_SECRET_API_KEY) in backend/.env.',
        503
      );
    }
    ensureLocalIpfsDir();
    cid = computeLocalCid(buffer);
    const dataPath = path.join(LOCAL_IPFS_DIR, cid);
    const metaPath = path.join(LOCAL_IPFS_DIR, `${cid}.meta.json`);
    fs.writeFileSync(dataPath, buffer);
    fs.writeFileSync(
      metaPath,
      JSON.stringify(
        {
          cid,
          originalName: metadata.originalName || 'evidence',
          mimeType: metadata.mimeType || 'application/octet-stream',
          size: buffer.length,
          pinnedAt: new Date().toISOString()
        },
        null,
        2
      )
    );
  }

  const ipfsTimeMs = Number((performance.now() - start).toFixed(2));
  const gatewayBase = getGatewayBaseUrl();

  return {
    cid,
    storageRef: `ipfs://${cid}`,
    gatewayUrl: `${gatewayBase}/${cid}`,
    provider,
    ipfsTimeMs
  };
}

/**
 * Retrieve an evidence file from IPFS by its CID.
 */
async function retrieveFromIpfs(cid) {
  const cleanCid = String(cid || '').trim();
  if (!isValidCid(cleanCid)) {
    throw new IpfsServiceError('Invalid IPFS CID format.', 400);
  }

  const start = performance.now();

  // 1. Check local Kubo node if configured
  const kuboUrl = (process.env.IPFS_API_URL || '').trim();
  if (kuboUrl) {
    const baseUrl = kuboUrl.replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/api/v0/cat?arg=${encodeURIComponent(cleanCid)}`, {
      method: 'POST'
    });
    if (res.ok) {
      const arrayBuf = await res.arrayBuffer();
      return {
        buffer: Buffer.from(arrayBuf),
        mimeType: res.headers.get('content-type') || 'application/octet-stream',
        provider: 'kubo-local-node',
        retrievalTimeMs: Number((performance.now() - start).toFixed(2))
      };
    }
  }

  // 2. Check local CID fallback store if present
  const localDataPath = path.join(LOCAL_IPFS_DIR, cleanCid);
  const localMetaPath = path.join(LOCAL_IPFS_DIR, `${cleanCid}.meta.json`);
  if (fs.existsSync(localDataPath)) {
    const buffer = fs.readFileSync(localDataPath);
    let meta = {};
    if (fs.existsSync(localMetaPath)) {
      meta = JSON.parse(fs.readFileSync(localMetaPath, 'utf8'));
    }
    return {
      buffer,
      mimeType: meta.mimeType || 'application/octet-stream',
      originalName: meta.originalName || cleanCid,
      provider: 'local-ipfs-fallback',
      retrievalTimeMs: Number((performance.now() - start).toFixed(2))
    };
  }

  // 3. Fetch from Pinata gateway (with public ipfs.io fallback)
  const gateways = [getGatewayBaseUrl(), PUBLIC_IPFS_GATEWAY];
  let lastStatus = 404;

  for (const gw of gateways) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(`${gw}/${cleanCid}`, { signal: controller.signal });
      clearTimeout(timeout);

      if (res.ok) {
        const arrayBuf = await res.arrayBuffer();
        return {
          buffer: Buffer.from(arrayBuf),
          mimeType: res.headers.get('content-type') || 'application/octet-stream',
          provider: gw.includes('pinata') ? 'pinata-gateway' : 'ipfs-public-gateway',
          retrievalTimeMs: Number((performance.now() - start).toFixed(2))
        };
      }
      lastStatus = res.status;
    } catch (_) {
      lastStatus = 504;
    }
  }

  if (lastStatus === 404 || lastStatus === 410) {
    throw new IpfsServiceError(
      `Content for CID ${cleanCid} is unavailable or unpinned on IPFS.`,
      404
    );
  }
  throw new IpfsServiceError(
    `Failed to retrieve CID ${cleanCid} from IPFS gateways (status ${lastStatus}).`,
    502
  );
}

module.exports = {
  IpfsServiceError,
  getIpfsStatus,
  isValidCid,
  uploadToIpfs,
  retrieveFromIpfs
};
