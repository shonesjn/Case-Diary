import { useState } from "react";
import { ethers } from "ethers";
import { contractABI, contractAddress } from "../config"; // Import Smart Contract details

const FIRCreation = ({ user }) => {
  const [firNumber, setFirNumber] = useState("");

  const createFIR = async () => {
    if (!window.ethereum) return alert("Please install MetaMask");

    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(contractAddress, contractABI, signer);

    try {
      const tx = await contract.createFIR(firNumber);
      await tx.wait();
      alert("FIR Created Successfully!");
    } catch (error) {
      console.error("FIR creation failed", error);
    }
  };

  return (
    <div>
      <input type="text" onChange={(e) => setFirNumber(e.target.value)} placeholder="Enter FIR Number" />
      <button onClick={createFIR}>Create FIR</button>
    </div>
  );
};

export default FIRCreation;
