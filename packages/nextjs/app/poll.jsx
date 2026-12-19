"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
  useWriteContract,
  usePublicClient,
} from "wagmi";
import { useScaffoldReadContract } from "../hooks/scaffold-eth";
import contracts from "../contracts/deployedContracts.json";
const contract = contracts[31337].SlotVote;
const short = (s) => s.slice(0, 6) + "…" + s.slice(-4);
const date = (v, options = { day: "numeric", month: "long" }) =>
  new Date(Number(v) * 1000).toLocaleString("ru-RU", {
    ...options,
    timeZone: "Asia/Yekaterinburg",
  });
export default function Poll({ voting = false }) {
  const { address, chainId } = useAccount();
  const { connectAsync, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();
  const client = usePublicClient({ chainId: 31337 });
  const [pick, setPick] = useState(0),
    [busy, setBusy] = useState(""),
    [error, setError] = useState(""),
    [receipt, setReceipt] = useState(null);
  const poll = useScaffoldReadContract({
    contractName: "SlotVote",
    functionName: "results",
    query: { refetchInterval: 4000 },
  });
  const mine = useScaffoldReadContract({
    contractName: "SlotVote",
    functionName: "choiceOf",
    args: [address],
  });
  useEffect(() => {
    setReceipt(null);
    setPick(0);
    setError("");
  }, [address]);
  const [dates, values, open] = poll.data || [[], [], false];
  const counts = values.map(Number),
    total = counts.reduce((s, n) => s + n, 0),
    max = Math.max(...counts);
  const leaders = dates.filter((_, i) => counts[i] === max);
  const choice = mine.data || 0;
  async function act() {
    setError("");
    try {
      setBusy("Ожидаем ответа кошелька…");
      if (!address) {
        await connectAsync({ connector: connectors[0] });
        return;
      }
      if (chainId !== 31337) {
        await switchChainAsync({ chainId: 31337 });
        return;
      }
      setBusy("Подтвердите голос в кошельке…");
      const hash = await writeContractAsync({
        ...contract,
        account: address,
        chainId: 31337,
        functionName: "vote",
        args: [pick],
      });
      setBusy("Ждём включения в блок…");
      const tx = await client.waitForTransactionReceipt({
        hash,
        timeout: 60000,
      });
      if (tx.status !== "success") throw Error("reverted");
      setReceipt({ hash, block: tx.blockNumber.toString(), address });
      await Promise.all([mine.refetch(), poll.refetch()]);
    } catch (e) {
      setError(
        /reject|denied/i.test(e.message)
          ? "Запрос отклонён в кошельке."
          : !address
            ? "Не удалось подключиться. Проверьте расширение MetaMask."
            : e.shortMessage || "Проверьте сеть и обновите результаты.",
      );
    } finally {
      setBusy("");
    }
  }
  const done = receipt?.address === address && receipt;
  return (
    <main>
      <header>
        <strong>
          <i>✓</i> Слот
        </strong>
        <nav>
          <Link className={!voting ? "active" : ""} href="/">
            Результаты
          </Link>
          <Link className={voting ? "active" : ""} href="/vote">
            Голосование
          </Link>
        </nav>
        <button
          className="wallet"
          disabled={!!busy}
          onClick={address ? () => disconnect() : act}
          title={address ? "Отключить кошелёк" : "Подключить MetaMask"}
        >
          {address ? "●  " + short(address) + "  ×" : "Подключить MetaMask"}
        </button>
      </header>
      <section>
        <div>
          <small>
            {poll.data
              ? open
                ? "●  ИДЁТ ГОЛОСОВАНИЕ"
                : "ОПРОС ЗАВЕРШЁН"
              : "ОПРОС ГРУППЫ"}
          </small>
          <h1>Когда встречаемся?</h1>
          <span>Практикум по блокчейну · Екатеринбург, 18:00</span>
        </div>
        <div className="art" aria-hidden="true">
          <em>✓</em>
        </div>
      </section>
      {error && <aside role="alert">Ошибка. {error}</aside>}
      {!poll.data || poll.isError ? (
        <p>Нет данных. Проверьте узел Hardhat и адрес контракта.</p>
      ) : (
        <article>
          <h2>
            {voting ? "Выберите одну дату" : "Результаты опроса"}
            <span>
              {voting ? "Один голос на адрес" : "Всего голосов: " + total}
            </span>
          </h2>
          {dates.map((d, i) => {
            const percent = total ? Math.round((counts[i] * 100) / total) : 0;
            const selected = (choice || pick) === i + 1;
            const label = (
              <>
                <b>{date(d)}</b>
                <span>{date(d, { weekday: "long" })}</span>
              </>
            );
            return voting ? (
              <button
                key={i}
                aria-pressed={selected}
                className={"row " + (selected ? "chosen" : "")}
                disabled={!!choice || !!busy || !open || !!done}
                onClick={() => setPick(i + 1)}
              >
                <u />
                {label}
                <strong>{choice === i + 1 ? "Ваш голос" : "18:00"}</strong>
              </button>
            ) : (
              <div key={i} className="row">
                {label}
                <div className="track">
                  <div style={{ width: percent + "%" }} />
                </div>
                <b>{counts[i]}</b>
                <span>{percent}%</span>
              </div>
            );
          })}
          <footer>
            {voting ? (
              <>
                {done ? (
                  <div role="status">
                    <b>✓ Голос принят</b> · Блок № {done.block}
                    <br />
                    <code>{done.hash}</code>
                  </div>
                ) : (
                  <span role="status">
                    {busy ||
                      (choice
                        ? "Голос уже учтён"
                        : open
                          ? "После отправки изменить выбор нельзя"
                          : "Голосование завершено")}
                  </span>
                )}
                {choice || done || !open ? (
                  <Link className="cta" href="/">
                    Результаты →
                  </Link>
                ) : (
                  <button
                    className="cta"
                    onClick={act}
                    disabled={
                      !!busy ||
                      !!(
                        address &&
                        chainId === 31337 &&
                        (!pick || mine.data === undefined)
                      )
                    }
                  >
                    {!address
                      ? "Подключить MetaMask"
                      : chainId !== 31337
                        ? "Перейти в Hardhat"
                        : "Проголосовать →"}
                  </button>
                )}
              </>
            ) : (
              <>
                <b>
                  {!total
                    ? "Пока нет голосов"
                    : leaders.length > 1
                      ? "Поровну голосов у лидеров: " +
                        leaders.map((v) => date(v)).join(", ")
                      : (open ? "Лидирует" : "Выбрана дата") +
                        " · " +
                        date(leaders[0])}
                </b>
                {open && (
                  <Link className="cta" href="/vote">
                    {choice ? "Мой голос" : "Выбрать дату"} →
                  </Link>
                )}
              </>
            )}
          </footer>
        </article>
      )}
      <div className="meta">
        <span>Hardhat · 31337 · {short(contract.address)}</span>
        {dates.length > 0 && (
          <span>Окончание опроса · {date(dates[0])}, 18:00 (UTC+5)</span>
        )}
      </div>
    </main>
  );
}
