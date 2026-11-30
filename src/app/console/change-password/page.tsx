"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    if (form.newPassword !== form.confirmPassword) {
      setErr("Naya password aur confirm password match nahi kar rahe.");
      return;
    }
    if (form.newPassword.length < 6) {
      setErr("Naya password kam se kam 6 characters ka hona chahida.");
      return;
    }
    setLoading(true);
    const r = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
    });
    const data = await r.json();
    setLoading(false);
    if (!r.ok) { setErr(data.error || "Password change fail hoya."); return; }
    setMsg("Password safalta se badal gaya. Dobara login karo.");
    setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setTimeout(() => signOut({ callbackUrl: "/login" }), 1500);
  }

  return (
    <div style={{ maxWidth: 480 }}>
      <div className="mc-top">
        <div>
          <h1>Change Password</h1>
          <p>Apne account di security badlao — naya password set karo.</p>
        </div>
      </div>
      {msg ? <p className="alert ok">{msg}</p> : null}
      {err ? <p className="alert err">{err}</p> : null}
      <div className="card">
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="fld">
            <label htmlFor="cur">Current Password</label>
            <input id="cur" className="inp" type="password" autoComplete="current-password" required
              value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
          </div>
          <div className="fld">
            <label htmlFor="new">New Password</label>
            <input id="new" className="inp" type="password" autoComplete="new-password" required minLength={6}
              value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
          </div>
          <div className="fld">
            <label htmlFor="conf">Confirm New Password</label>
            <input id="conf" className="inp" type="password" autoComplete="new-password" required minLength={6}
              value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-g" disabled={loading} type="submit">
              {loading ? "Saving..." : "Change Password"}
            </button>
            <button className="btn btn-o" type="button" onClick={() => router.back()}>Cancel</button>
          </div>
          <p className="small">Security tip: strong password varto — uppercase, lowercase, number te symbol.</p>
        </form>
      </div>
    </div>
  );
}
