const { ethers, artifacts } = require("hardhat");
const fs = require("node:fs");
async function main() {
  const { timestamp } = await ethers.provider.getBlock("latest");
  // 18:00 in Yekaterinburg (UTC+5), starting one week from today.
  const first =
    Math.floor((timestamp + 5 * 3600) / 86400) * 86400 + 7 * 86400 + 13 * 3600;
  const contract = await ethers.deployContract("SlotVote", [
    [first, first + 86400, first + 172800],
  ]);
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  const { abi } = await artifacts.readArtifact("SlotVote");
  fs.writeFileSync(
    "packages/nextjs/contracts/deployedContracts.json",
    JSON.stringify({ 31337: { SlotVote: { address, abi } } }, null, 2),
  );
  console.log("SlotVote", address);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
