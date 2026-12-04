import { ethers } from "ethers";
import caseDiaryABI from "C:\Users\lenovo\blockchain-case-diary\frontend\src\abis\CaseDiarySystem.json";

export const contractAddress = "0x1961C7F0E7b6307aa832E57aA1ed13Ef897c9845";

export const contractABI = caseDiaryABI.abi;

export const getContract = async () => {
    if (!window.ethereum) {
        alert("MetaMask is required!");
        return null;
    }

    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    return new ethers.Contract(contractAddress, contractABI, signer);
};
