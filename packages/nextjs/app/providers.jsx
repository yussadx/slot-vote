"use client";
import { useState } from "react";
import { WagmiProvider, createConfig, http, injected } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import scaffold from "../scaffold.config";
const config = createConfig({
  chains: scaffold.targetNetworks,
  connectors: [injected({ target: "metaMask" })],
  transports: { 31337: http("http://127.0.0.1:8545") },
  ssr: true,
  pollingInterval: 2000,
});
export default function Providers({ children }) {
  const [client] = useState(() => new QueryClient());
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
