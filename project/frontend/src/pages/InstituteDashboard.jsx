import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import registryAbi from "../registryAbi.json";

// These should match your deployed contract
const CONTRACT_ADDRESS = import.meta.env.VITE_REGISTRY_ADDRESS || "";

const InstituteDashboard = () => {
  const [account, setAccount] = useState("");
  const [form, setForm] = useState({
    name: "",
    rollNumber: "",
    department: "",
    yearOfPassing: "",
    certificateType: ""
  });
  const [status, setStatus] = useState("");

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask is required for institute login.");
      return;
    }
    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    setAccount(accounts[0]);
  };

  useEffect(() => {
    connectWallet().catch(console.error);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    if (!window.ethereum || !CONTRACT_ADDRESS) {
      alert("Contract address or MetaMask not configured");
      return;
    }

    try {
      setStatus("Issuing certificate on-chain...");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, registryAbi, signer);

      const hashInput = `${form.name}|${form.rollNumber}|${form.department}|${form.yearOfPassing}|${form.certificateType}`;
      const hashBytes = ethers.id(hashInput); // keccak256

      const tx = await contract.issueCertificate(
        hashBytes,
        form.rollNumber,
        Number(form.yearOfPassing)
      );
      await tx.wait();

      setStatus(`Certificate issued. HASH CODE: ${hashBytes}`);
    } catch (err) {
      console.error(err);
      setStatus("Failed to issue certificate");
    }
  };

  return (
    <div className="page">
      <header className="topbar">
        <h2>Institute Dashboard</h2>
        <div>{account ? `Connected: ${account}` : "Not connected"}</div>
      </header>
      <div className="content">
        <div className="card">
          <h3>Issue New Certificate</h3>
          <p className="subtitle">
            Fill student details, the system generates a HASH CODE stored on blockchain.
          </p>
          <form onSubmit={handleIssue} className="form">
            <div className="grid-2">
              <label>
                Student Name
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </label>
              <label>
                Roll Number
                <input
                  name="rollNumber"
                  value={form.rollNumber}
                  onChange={handleChange}
                  required
                />
              </label>
              <label>
                Department
                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                />
              </label>
              <label>
                Year of Passing
                <input
                  name="yearOfPassing"
                  type="number"
                  value={form.yearOfPassing}
                  onChange={handleChange}
                  required
                />
              </label>
              <label>
                Certificate Type
                <input
                  name="certificateType"
                  value={form.certificateType}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>
            <button type="submit" className="primary">
              Issue Certificate
            </button>
          </form>
          {status && <div className="info">{status}</div>}
        </div>
      </div>
    </div>
  );
};

export default InstituteDashboard;

