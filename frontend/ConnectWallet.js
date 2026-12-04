import React, { useState } from "react";
import { ethers } from "ethers";

const ConnectWallet = () => {
    const [walletAddress, setWalletAddress] = useState("");

    const connectWallet = async () => {
        if (window.ethereum) {
            try {
                const provider = new ethers.BrowserProvider(window.ethereum);
                const signer = await provider.getSigner();
                const address = await signer.getAddress();
                setWalletAddress(address);
                console.log("Connected Wallet:", address);
            } catch (error) {
                console.error("Connection failed:", error);
            }
        } else {
            alert("MetaMask not detected!");
        }
    };

    return (
        <div>
            <button onClick={connectWallet}>Connect MetaMask</button>
            {walletAddress && <p>Connected Address: {walletAddress}</p>}
        </div>
    );
};

export default ConnectWallet;
