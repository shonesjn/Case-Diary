require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');
const {
  computeSha256,
  decryptStoredEvidence
} = require('../services/evidenceCryptoService');
const {
  IpfsServiceError,
  getIpfsStatus,
  isValidCid,
  uploadToIpfs,
  retrieveFromIpfs
} = require('../services/ipfsService');

const router = express.Router();

const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/json',
  'application/rtf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.oasis.opendocument.text'
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB limit
  fileFilter: (req, file, cb) => {
    const allowed =
      file.mimetype.startsWith('image/') ||
      file.mimetype.startsWith('video/') ||
      ALLOWED_DOC_MIMES.has(file.mimetype);
    if (!allowed) {
      return cb(new Error('Unsupported file type. Allowed: images, PDFs, documents, and videos.'));
    }
    cb(null, true);
  }
});

function getContractContext() {
  const providerUrl = process.env.GANACHE_URL || 'http://127.0.0.1:7545';
  const privateKey = process.env.PRIVATE_KEY;
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const artifactPath = path.join(__dirname, '..', 'Blockchain', 'CaseDiarySystemArtifact.json');

  if (!fs.existsSync(artifactPath)) {
    throw new Error('Contract ABI artifact not found. Run "npm run deploy" first.');
  }

  const { abi } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  const provider = new ethers.JsonRpcProvider(providerUrl);
  const wallet = new ethers.Wallet(privateKey, provider);
  const contract = new ethers.Contract(contractAddress, abi, wallet);
  return { contract, wallet };
}

function formatEvidenceItem(item, txHash = '') {
  const ipfsCid = item.ipfsCid || '';
  const { gatewayUrl } = getIpfsStatus();
  return {
    evidenceId: item.evidenceId.toString(),
    firNumber: item.firNumber.toString(),
    evidenceType: item.evidenceType,
    description: item.description,
    fileName: item.fileName,
    mimeType: item.mimeType,
    fileSize: Number(item.fileSize),
    sha256Hash: item.sha256Hash,
    storageRef: item.storageRef,
    ipfsCid,
    gatewayUrl: ipfsCid ? `${gatewayUrl}/${ipfsCid}` : '',
    registeredBy: item.registeredBy,
    currentCustodian: item.currentCustodian,
    registeredAt: Number(item.registeredAt),
    transactionHash: txHash,
    exists: Boolean(item.exists)
  };
}

// Get active IPFS provider status
router.get('/ipfs/status', (req, res) => {
  res.json({ success: true, ...getIpfsStatus() });
});

// Register new evidence (upload + SHA-256 + AES-256-GCM + on-chain registration)
router.post('/register', (req, res) => {
  upload.single('file')(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({
        success: false,
        message: uploadErr.message || 'File upload failed'
      });
    }

    try {
      const { firNumber, evidenceType, description } = req.body;
      const file = req.file;

      if (!firNumber || !/^\d+$/.test(String(firNumber).trim())) {
        return res.status(400).json({ success: false, message: 'Valid numeric FIR number is required.' });
      }
      if (!evidenceType || !evidenceType.trim()) {
        return res.status(400).json({ success: false, message: 'Evidence type is required.' });
      }
      if (!description || !description.trim()) {
        return res.status(400).json({ success: false, message: 'Evidence description is required.' });
      }
      if (!file) {
        return res.status(400).json({ success: false, message: 'Evidence file is required.' });
      }

      const { hash: sha256Hash, hashTimeMs } = computeSha256(file.buffer);
      const {
        cid: ipfsCid,
        storageRef,
        gatewayUrl,
        provider: ipfsProvider,
        ipfsTimeMs
      } = await uploadToIpfs(file.buffer, {
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        firNumber: String(firNumber).trim(),
        evidenceType: evidenceType.trim(),
        sha256Hash
      });

      const { contract } = getContractContext();
      const txStart = performance.now();
      const tx = await contract.registerEvidence(
        ethers.toBigInt(String(firNumber).trim()),
        evidenceType.trim(),
        description.trim(),
        file.originalname,
        file.mimetype,
        file.size,
        sha256Hash,
        storageRef,
        ipfsCid
      );
      const receipt = await tx.wait();
      const txTimeMs = Number((performance.now() - txStart).toFixed(2));

      let evidenceId = null;
      for (const log of receipt.logs) {
        try {
          const parsed = contract.interface.parseLog(log);
          if (parsed && parsed.name === 'EvidenceRegistered') {
            evidenceId = parsed.args.evidenceId.toString();
            break;
          }
        } catch (_) {}
      }

      res.status(201).json({
        success: true,
        message: 'Evidence uploaded to IPFS and sealed on-chain successfully',
        evidenceId,
        firNumber: String(firNumber).trim(),
        sha256Hash,
        ipfsCid,
        storageRef,
        gatewayUrl,
        ipfsProvider,
        transactionHash: tx.hash,
        gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : null,
        metrics: { hashTimeMs, ipfsTimeMs, txTimeMs }
      });
    } catch (error) {
      console.error('Error registering evidence:', error);
      const status = error instanceof IpfsServiceError ? error.statusCode : 500;
      res.status(status).json({
        success: false,
        message: error instanceof IpfsServiceError
          ? error.message
          : 'Failed to register evidence on blockchain',
        error: error.reason || error.message
      });
    }
  });
});

// Retrieve all registered evidence for an FIR (with registration txHash from events)
router.get('/fir/:firNumber', async (req, res) => {
  try {
    const firNum = String(req.params.firNumber || '').trim();
    if (!/^\d+$/.test(firNum)) {
      return res.status(400).json({ success: false, message: 'Invalid FIR number' });
    }

    const { contract } = getContractContext();
    const firBigInt = ethers.toBigInt(firNum);
    const [items, events] = await Promise.all([
      contract.getEvidenceByFIR(firBigInt),
      contract.queryFilter(contract.filters.EvidenceRegistered(null, firBigInt), 0, 'latest')
    ]);

    const txByEvidenceId = {};
    for (const ev of events) {
      txByEvidenceId[ev.args.evidenceId.toString()] = ev.transactionHash;
    }

    const formatted = items.map((item) =>
      formatEvidenceItem(item, txByEvidenceId[item.evidenceId.toString()] || '')
    );

    res.json({
      success: true,
      firNumber: firNum,
      data: formatted
    });
  } catch (error) {
    console.error('Error fetching FIR evidence:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch evidence for FIR',
      error: error.reason || error.message
    });
  }
});

// Verify a submitted file's SHA-256 fingerprint against the blockchain record
router.post('/:evidenceId/verify', (req, res) => {
  upload.single('file')(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({
        success: false,
        message: uploadErr.message || 'File upload failed'
      });
    }

    const verifyStart = performance.now();
    try {
      const rawId = String(req.params.evidenceId || '').trim();
      if (!/^\d+$/.test(rawId) || Number(rawId) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Evidence ID. Must be a positive integer.'
        });
      }

      const evId = ethers.toBigInt(rawId);
      const { contract, wallet } = getContractContext();

      // Check existence first
      const item = await contract.evidenceItems(evId);
      if (!item || !item.exists) {
        return res.status(404).json({
          success: false,
          message: `Evidence ID ${rawId} not found on the blockchain.`
        });
      }

      // Check authorization
      const callerAddress = (
        req.body?.callerAddress ||
        req.headers['x-wallet-address'] ||
        wallet.address
      ).trim();

      if (!ethers.isAddress(callerAddress)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: invalid caller wallet address.'
        });
      }

      const authorized = await contract.isAuthorizedForEvidence(evId, callerAddress);
      if (!authorized) {
        return res.status(403).json({
          success: false,
          message: `Access denied: wallet ${callerAddress} is not authorized to verify Evidence #${rawId}.`
        });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'Please upload a file to verify.'
        });
      }

      const { hash: computedHash, hashTimeMs } = computeSha256(file.buffer);
      const [isMatch, registeredHash, firNumber] = await contract.verifyEvidenceHash(
        evId,
        computedHash
      );

      const verifyTimeMs = Number((performance.now() - verifyStart).toFixed(3));

      res.json({
        success: true,
        evidenceId: rawId,
        firNumber: firNumber.toString(),
        result: isMatch ? 'VERIFIED' : 'TAMPERED',
        match: Boolean(isMatch),
        registeredHash,
        computedHash,
        fileName: file.originalname,
        fileSize: file.size,
        hashTimeMs,
        verifyTimeMs
      });
    } catch (error) {
      console.error('Error verifying evidence:', error);
      res.status(500).json({
        success: false,
        message: 'Verification failed',
        error: error.reason || error.message
      });
    }
  });
});

// Retrieve evidence directly by IPFS CID (with optional authorization check if evidenceId is passed)
router.get('/cid/:cid', async (req, res) => {
  try {
    const cid = String(req.params.cid || '').trim();
    if (!isValidCid(cid)) {
      return res.status(400).json({ success: false, message: 'Invalid IPFS CID format.' });
    }

    const evidenceIdParam = req.query?.evidenceId ? String(req.query.evidenceId).trim() : '';
    if (evidenceIdParam) {
      if (!/^\d+$/.test(evidenceIdParam) || Number(evidenceIdParam) <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid Evidence ID' });
      }
      const { contract, wallet } = getContractContext();
      const evId = ethers.toBigInt(evidenceIdParam);
      const callerAddress = (
        req.query?.address ||
        req.headers['x-wallet-address'] ||
        wallet.address
      ).trim();

      if (!ethers.isAddress(callerAddress)) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
      const authorized = await contract.isAuthorizedForEvidence(evId, callerAddress);
      if (!authorized) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    const retrieved = await retrieveFromIpfs(cid);
    res.setHeader('Content-Type', retrieved.mimeType || 'application/octet-stream');
    res.setHeader('X-IPFS-CID', cid);
    res.setHeader('X-IPFS-Provider', retrieved.provider);
    if (retrieved.originalName) {
      res.setHeader('Content-Disposition', `attachment; filename="${retrieved.originalName}"`);
    }
    res.send(retrieved.buffer);
  } catch (error) {
    console.error('Error retrieving evidence by CID:', error);
    const status = error instanceof IpfsServiceError ? error.statusCode : 500;
    res.status(status).json({
      success: false,
      message: error.message || 'Failed to retrieve evidence from IPFS'
    });
  }
});

// Download evidence file from IPFS (fallback to legacy encrypted store if no CID)
router.get('/:evidenceId/download', async (req, res) => {
  try {
    const rawId = String(req.params.evidenceId || '').trim();
    if (!/^\d+$/.test(rawId) || Number(rawId) <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid Evidence ID' });
    }

    const evId = ethers.toBigInt(rawId);
    const { contract, wallet } = getContractContext();
    const item = await contract.getEvidenceDetails(evId);

    const callerAddress = (
      req.query?.address ||
      req.headers['x-wallet-address'] ||
      wallet.address
    ).trim();

    if (!ethers.isAddress(callerAddress)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const authorized = await contract.isAuthorizedForEvidence(evId, callerAddress);
    if (!authorized) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (item.ipfsCid && item.ipfsCid.trim()) {
      const retrieved = await retrieveFromIpfs(item.ipfsCid.trim());
      res.setHeader('Content-Type', item.mimeType || retrieved.mimeType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${item.fileName || 'evidence'}"`);
      res.setHeader('X-IPFS-CID', item.ipfsCid.trim());
      res.setHeader('X-IPFS-Provider', retrieved.provider);
      return res.send(retrieved.buffer);
    }

    const { buffer, meta } = decryptStoredEvidence(item.storageRef);
    res.setHeader('Content-Type', meta.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${meta.originalName || 'evidence'}"`);
    res.send(buffer);
  } catch (error) {
    console.error('Error downloading evidence:', error);
    const status = error instanceof IpfsServiceError ? error.statusCode : 500;
    res.status(status).json({
      success: false,
      message: error instanceof IpfsServiceError ? error.message : 'Failed to retrieve evidence file',
      error: error.reason || error.message
    });
  }
});

module.exports = router;
