const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const solc = require('solc');
const { ethers } = require('ethers');

async function main() {
    const solPath = path.join(__dirname, 'Blockchain', 'casediary .sol');
    const source = fs.readFileSync(solPath, 'utf8');

    const input = {
        language: 'Solidity',
        sources: { 'CaseDiarySystem.sol': { content: source } },
        settings: {
            evmVersion: 'paris',
            optimizer: { enabled: true, runs: 200 },
            outputSelection: { '*': { '*': ['abi', 'evm.bytecode'] } }
        }
    };

    const output = JSON.parse(solc.compile(JSON.stringify(input)));
    if (output.errors) {
        const errors = output.errors.filter(e => e.severity === 'error');
        if (errors.length > 0) {
            console.error(errors.map(e => e.formattedMessage).join('\n'));
            process.exit(1);
        }
    }

    const contractOutput = output.contracts['CaseDiarySystem.sol']['CaseDiarySystem'];
    const abi = contractOutput.abi;
    const bytecode = '0x' + contractOutput.evm.bytecode.object;

    // Save ABI artifact so backend routes stay synced with the compiled contract
    const artifactPath = path.join(__dirname, 'Blockchain', 'CaseDiarySystemArtifact.json');
    fs.writeFileSync(artifactPath, JSON.stringify({ abi }, null, 2), 'utf8');

    const provider = new ethers.JsonRpcProvider(process.env.GANACHE_URL || 'http://127.0.0.1:7545');
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    // Fund the .env wallet from Ganache account[0] if needed
    const balance = await provider.getBalance(wallet.address);
    if (balance < ethers.parseEther('10')) {
        const faucetSigner = await provider.getSigner(0);
        const fundTx = await faucetSigner.sendTransaction({
            to: wallet.address,
            value: ethers.parseEther('100')
        });
        await fundTx.wait();
        console.log('Funded wallet:', wallet.address);
    }

    const factory = new ethers.ContractFactory(abi, bytecode, wallet);
    const contract = await factory.deploy([wallet.address]);
    await contract.waitForDeployment();
    const deployedAddress = await contract.getAddress();
    console.log('Deployed CaseDiarySystem at:', deployedAddress);

    // Assign IO role (1) to the default .env wallet so createFIR works immediately
    const tx = await contract.assignRoleOnSignup(wallet.address, 1);
    await tx.wait();
    console.log('Assigned Role.IO to:', wallet.address);

    // Update CONTRACT_ADDRESS in backend/.env if it changed
    const envPath = path.join(__dirname, '.env');
    let envText = fs.readFileSync(envPath, 'utf8');
    if (/^CONTRACT_ADDRESS=.*/m.test(envText)) {
        envText = envText.replace(/^CONTRACT_ADDRESS=.*/m, `CONTRACT_ADDRESS=${deployedAddress}`);
    } else {
        envText += `\nCONTRACT_ADDRESS=${deployedAddress}\n`;
    }
    fs.writeFileSync(envPath, envText, 'utf8');
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});

