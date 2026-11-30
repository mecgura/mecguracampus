"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import Link from "next/link";

export default function ParentChangePasswordPage() {
  const router = useRouter();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    if (form.newPassword !== form.confirmPassword) { setErr("Passwords match نahi kar rahe."); return; }
    if (form.newPassword.length < 6) { setErr("Naya password 6+ characters ka ho."); return; }
    setLoading(true);
    const r = await fetch("/api/auth/change-password", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
    });
    const data = await r.json();
    setLoading(false);
    if (!r.ok) { setErr(data.error || "Fail hoya."); return; }
    setMsg("Password badal gaya. Dobara login karo.");
    setTimeout(() => signOut({ callbackUrl: "/login" }), 1500);
  }

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: 20 }}>
      <Link href="/parent" className="small">← Parent Home</Link>
      <h1 style={{ margin: "16px 0" }}>Change Password</h1>
      {msg ? <p className="alert ok">{msg}</p> : null}
      {err ? <p className="alert err">{err}</p> : null}
      <div className="card">
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="fld"><label>Current Password</label>
            <input className="inp" type="password" required value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} /></div>
          <div className="fld"><label>New Password</label>
            <input className="inp" type="password" required minLength={6} value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })} /></div>
          <div className="fld"><label>Confirm New Password</label>
            <input className="inp" type="password" required minLength={6} value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} /></div>
          <button className="btn btn-g" disabled={loading} type="submit">{loading ? "Saving..." : "Change Password"}</button>
        </form>
      </div>
    </div>
  );
}
