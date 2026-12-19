const { ethers, network } = require("hardhat");
const assert = require("node:assert/strict");
describe("SlotVote", function () {
  let poll, a, b, start;
  beforeEach(async () => {
    [a, b] = await ethers.getSigners();
    start = (await ethers.provider.getBlock("latest")).timestamp + 100;
    poll = await ethers.deployContract("SlotVote", [
      [start, start + 10, start + 20],
    ]);
  });
  const counts = async () => Array.from((await poll.results())[1]);
  it("stores the choice and increments only slot 2", async () => {
    assert.equal(await poll.choiceOf(a.address), 0n);
    await poll.vote(2);
    assert.equal(await poll.choiceOf(a.address), 2n);
    assert.deepEqual(await counts(), [0n, 1n, 0n]);
  });
  it("emits VoteCast with the new count", async () => {
    await poll.vote(3);
    const receipt = await (await poll.connect(b).vote(3)).wait();
    assert.equal(receipt.logs.length, 1);
    const event = poll.interface.parseLog(receipt.logs[0]);
    assert.equal(event.name, "VoteCast");
    assert.deepEqual([...event.args], [b.address, 3n, 2n]);
  });
  it("rejects a second vote without changing counts", async () => {
    await poll.vote(1);
    await assert.rejects(poll.vote(2), /Already voted/);
    assert.deepEqual(await counts(), [1n, 0n, 0n]);
  });
  for (const n of [0, 4])
    it("rejects slot " + n, async () => {
      await assert.rejects(poll.vote(n), /Invalid slot/);
      assert.equal(await poll.choiceOf(a.address), 0n);
    });
  it("allows a tie between two addresses", async () => {
    await poll.vote(1);
    await poll.connect(b).vote(2);
    assert.deepEqual(await counts(), [1n, 1n, 0n]);
  });
  it("closes exactly at the first start", async () => {
    await network.provider.send("evm_setNextBlockTimestamp", [start]);
    await assert.rejects(poll.vote(1), /Poll closed/);
    assert.equal((await poll.results())[2], false);
  });
  it("rejects duplicate dates", async () => {
    await assert.rejects(
      ethers.deployContract("SlotVote", [[start, start, start + 20]]),
      /Invalid schedule/,
    );
  });
});
