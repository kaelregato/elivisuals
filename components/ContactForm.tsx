"use client";

import { FormEvent, useState } from "react";

const initialState = {
  name: "",
  email: "",
  company: "",
  project_type: "VSL editing",
  budget: "",
  message: "",
  website: "",
};

export default function ContactForm() {
  const [form, setForm] = useState(initialState);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok) throw new Error(data.error || "Unable to send your message.");

      setStatus("success");
      setMessage("Thanks — your project details were sent successfully.");
      setForm(initialState);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to send your message.");
    }
  }

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="form-row">
        <label>
          Your name
          <input required value={form.name} onChange={(event) => update("name", event.target.value)} />
        </label>
        <label>
          Email address
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          Company or brand
          <input value={form.company} onChange={(event) => update("company", event.target.value)} />
        </label>
        <label>
          Project type
          <select
            value={form.project_type}
            onChange={(event) => update("project_type", event.target.value)}
          >
            <option>VSL editing</option>
            <option>Classic e-commerce ad</option>
            <option>AI animation</option>
            <option>Long-term editor</option>
            <option>Other</option>
          </select>
        </label>
      </div>

      <label>
        Estimated budget
        <select value={form.budget} onChange={(event) => update("budget", event.target.value)}>
          <option value="">Select a range</option>
          <option>Under $300</option>
          <option>$300–$700</option>
          <option>$700–$1,500</option>
          <option>$1,500+</option>
          <option>Monthly retainer</option>
        </select>
      </label>

      <label>
        Tell me about the project
        <textarea
          required
          minLength={10}
          rows={6}
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          placeholder="Share the product, number of videos, desired style, deadline, and any reference ads."
        />
      </label>

      <label className="honeypot" aria-hidden="true">
        Website
        <input
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) => update("website", event.target.value)}
        />
      </label>

      <div className="form-submit-row">
        <button className="button button-primary" disabled={status === "sending"} type="submit">
          {status === "sending" ? "Sending…" : "Send project inquiry"}
        </button>
        {message && <p className={`form-message ${status}`}>{message}</p>}
      </div>
    </form>
  );
}
