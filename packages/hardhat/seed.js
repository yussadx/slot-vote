const { ethers } = require("hardhat");
const { SlotVote } =
  require("../nextjs/contracts/deployedContracts.json")[31337];
async function seed() {
  const [_, a, b] = await ethers.getSigners();
  const poll = await ethers.getContractAt("SlotVote", SlotVote.address);
  for (const [signer, slot] of [
    [a, 1],
    [b, 2],
  ]) {
    if (!(await poll.choiceOf(signer.address)))
      await (await poll.connect(signer).vote(slot)).wait();
  }
}
seed().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
