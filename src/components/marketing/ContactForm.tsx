"use client";

import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "ok" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) {
        const body = await r.json().catch(() => ({}));
        throw new Error(body?.error ?? "Could not send");
      }
      setStatus("ok");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send");
    }
  }

  if (status === "ok") {
    return (
      <div className="card" style={{ padding: 32 }}>
        <h3 style={{ fontSize: 18, marginBottom: 8 }}>Thanks — we&apos;ll be in touch.</h3>
        <p className="text-muted" style={{ fontSize: 14, margin: 0 }}>
          A real person will reply within one business day.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card" style={{ padding: 32 }}>
      <h3 style={{ fontSize: 20, marginBottom: 20 }}>Send us a message</h3>
      <div className="field">
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" required />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
      </div>
      <div className="field">
        <label htmlFor="subject">Subject</label>
        <input id="subject" name="subject" />
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={6} required />
      </div>
      {error && <div className="field"><span className="error">{error}</span></div>}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="btn btn-primary"
        style={{ width: "100%", justifyContent: "center" }}
      >
        {status === "submitting" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
