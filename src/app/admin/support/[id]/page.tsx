import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import TicketReply from "./TicketReply";

export const metadata: Metadata = { title: "Ticket — Admin" };

export default async function TicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = createServiceClient();
  const { data: ticket } = await s.from("support_tickets").select("*, organizations ( name )").eq("id", id).single();
  if (!ticket) notFound();
  const { data: messages } = await s.from("support_ticket_messages")
    .select("*").eq("ticket_id", id).order("created_at", { ascending: true });

  const org = (ticket.organizations as unknown as { name?: string } | null)?.name;

  return (
    <>
      <header>
        <h1 className="display">{ticket.subject}</h1>
        <p>
          From {ticket.opened_by_email} · {org ?? "no org"} · <span className="pill">{ticket.priority}</span> <span className="pill">{ticket.status}</span>
        </p>
      </header>

      <div className="card" style={{ padding: 24, marginBottom: 16, whiteSpace: "pre-wrap" }}>
        <div className="eyebrow">Initial message · {new Date(ticket.created_at).toLocaleString()}</div>
        <div style={{ marginTop: 10 }}>{ticket.body}</div>
      </div>

      {(messages ?? []).map((m) => (
        <div key={m.id} className="card" style={{ padding: 20, marginBottom: 10 }}>
          <div className="eyebrow">
            {m.author_type === "platform" ? "You" : m.author_name ?? "Customer"}
            {m.is_internal && <span className="pill pill-highlight" style={{ marginLeft: 8 }}>Internal note</span>}
            <span className="text-subtle" style={{ marginLeft: 8, textTransform: "none" }}>
              · {new Date(m.created_at).toLocaleString()}
            </span>
          </div>
          <div style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{m.body}</div>
        </div>
      ))}

      <TicketReply ticketId={ticket.id} currentStatus={ticket.status} />
    </>
  );
}
