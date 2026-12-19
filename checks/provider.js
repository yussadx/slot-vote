let connected = false;
window.ethereum = {
  isMetaMask: true,
  on() {},
  removeListener() {},
  async request({ method, params = [] }) {
    if (method === "eth_accounts" && !connected) return [];
    if (method === "wallet_requestPermissions") {
      connected = true;
      return [];
    }
    if (method === "eth_requestAccounts") {
      connected = true;
      method = "eth_accounts";
    }
    if (method === "eth_sendTransaction" && window.rejectVote)
      throw Object.assign(Error("User rejected request"), { code: 4001 });
    const r = await fetch("http://127.0.0.1:8545", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: 10, jsonrpc: "2.0", method, params }),
    });
    const data = await r.json();
    if (data.error) throw Object.assign(Error(data.error.message), data.error);
    return method === "eth_accounts" ? data.result.slice(0, 1) : data.result;
  },
};
