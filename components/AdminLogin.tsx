"use client";

import { FormEvent, useState } from "react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error || "Unable to log in.");
      setLoading(false);
      return;
    }

    window.location.reload();
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <a className="logo" href="/">ELI<span>VISUALS</span></a>
        <p className="eyebrow">Private dashboard</p>
        <h1>Manage your portfolio</h1>
        <p>Upload projects, update your resume, and review client inquiries.</p>
        <label>
          Admin password
          <input
            autoFocus
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button className="button button-primary" disabled={loading} type="submit">
          {loading ? "Signing in…" : "Sign in"}
        </button>
        {error && <p className="form-message error">{error}</p>}
      </form>
    </main>
  );
}
