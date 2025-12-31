import { useState } from "react";

type Status = "idle" | "pass" | "fail";

export default function App() {
  const [host, setHost] = useState("send.nhs.net");
  const [port, setPort] = useState("587");
  const [user, setUser] = useState("kch.notifications@nhs.net");
  const [pass, setPass] = useState("");

  const [to, setTo] = useState("david.sewoke@nhs.net");
  const [subject, setSubject] = useState("STARTTLS test – success");
  const [text, setText] = useState(
    "Hi David,\n\nConfirming SMTP STARTTLS + AUTH succeeded and a message can be sent via send.nhs.net:587 as kch.notifications@nhs.net.\n\nKind regards,\nDavid"
  );

  const [loadingVerify, setLoadingVerify] = useState(false);
  const [loadingSend, setLoadingSend] = useState(false);

  const [verifyStatus, setVerifyStatus] = useState<Status>("idle");
  const [verifyMsg, setVerifyMsg] = useState("");

  const [sendStatus, setSendStatus] = useState<Status>("idle");
  const [sendMsg, setSendMsg] = useState("");

  async function verify() {
    setLoadingVerify(true);
    setVerifyStatus("idle");
    setVerifyMsg("");

    try {
      const resp = await fetch("http://localhost:8787/api/test-starttls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host, port: Number(port), user, pass })
      });

      const data = await resp.json();

      if (data.ok) {
        setVerifyStatus("pass");
        setVerifyMsg(data.message || "PASS");
      } else {
        setVerifyStatus("fail");
        setVerifyMsg(data.error || "FAIL");
      }
    } catch (e: any) {
      setVerifyStatus("fail");
      setVerifyMsg(e?.message ?? String(e));
    } finally {
      setLoadingVerify(false);
    }
  }

  async function sendMail() {
    setLoadingSend(true);
    setSendStatus("idle");
    setSendMsg("");

    try {
      const resp = await fetch("http://localhost:8787/api/send-test-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host,
          port: Number(port),
          user,
          pass,
          to,
          subject,
          text
        })
      });

      const data = await resp.json();

      if (data.ok) {
        setSendStatus("pass");
        setSendMsg(`Sent OK. messageId: ${data.messageId || "(no id returned)"}`);
      } else {
        setSendStatus("fail");
        setSendMsg(data.error || "Send failed");
      }
    } catch (e: any) {
      setSendStatus("fail");
      setSendMsg(e?.message ?? String(e));
    } finally {
      setLoadingSend(false);
    }
  }

  const disabled = !host || !port || !user || !pass;

  return (
    <div style={{ padding: 24, fontFamily: "system-ui, Segoe UI, Arial", maxWidth: 760 }}>
      <h2>NHS.net STARTTLS tester</h2>

      <div style={{ display: "grid", gap: 10 }}>
        <label>
          Host
          <input value={host} onChange={(e) => setHost(e.target.value)} style={{ width: "100%" }} />
        </label>

        <label>
          Port
          <input value={port} onChange={(e) => setPort(e.target.value)} style={{ width: "100%" }} />
        </label>

        <label>
          Username
          <input value={user} onChange={(e) => setUser(e.target.value)} style={{ width: "100%" }} />
        </label>

        <label>
          Password
          <input
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            type="password"
            style={{ width: "100%" }}
          />
        </label>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button onClick={verify} disabled={loadingVerify || disabled}>
            {loadingVerify ? "Verifying..." : "Verify STARTTLS + AUTH"}
          </button>
          {verifyStatus !== "idle" && (
            <span>
              <b>{verifyStatus.toUpperCase()}</b> {verifyMsg}
            </span>
          )}
        </div>

        <hr style={{ margin: "12px 0" }} />

        <h3 style={{ margin: 0 }}>Send a real test email</h3>

        <label>
          To
          <input value={to} onChange={(e) => setTo(e.target.value)} style={{ width: "100%" }} />
        </label>

        <label>
          Subject
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            style={{ width: "100%" }}
          />
        </label>

        <label>
          Message
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            style={{ width: "100%" }}
          />
        </label>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button onClick={sendMail} disabled={loadingSend || disabled || !to}>
            {loadingSend ? "Sending..." : "Send test email"}
          </button>
          {sendStatus !== "idle" && (
            <span>
              <b>{sendStatus.toUpperCase()}</b> {sendMsg}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
