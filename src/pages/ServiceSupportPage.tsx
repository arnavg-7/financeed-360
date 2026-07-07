import { useState } from "react";
import { Search, Mic, ArrowRight, Paperclip, HelpCircle, MessageSquarePlus } from "lucide-react";
import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import RaiseQueryModal from "../components/RaiseQueryModal";
import FeedbackModal from "../components/FeedbackModal";
import FaqModal from "../components/FaqModal";
import Toast from "../components/Toast";
import { initialTickets, supportFaqs, type Ticket, type TicketStatus } from "../data/tickets";

const statusStyles: Record<TicketStatus, string> = {
  Closed: "bg-slate-100 text-slate-600",
  "In Review": "bg-amber-50 text-amber-700",
  Rejected: "bg-rose-50 text-rose-600",
};

export default function ServiceSupportPage() {
  const [query, setQuery] = useState("");
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [showRaiseQuery, setShowRaiseQuery] = useState(false);
  const [showFaq, setShowFaq] = useState(false);
  const [feedbackTicket, setFeedbackTicket] = useState<Ticket | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filteredTickets = tickets.filter(
    (ticket) =>
      ticket.subject.toLowerCase().includes(query.toLowerCase()) ||
      ticket.category.toLowerCase().includes(query.toLowerCase())
  );

  function handleRaiseQuery(category: string, subject: string, description: string) {
    const newTicket: Ticket = {
      id: `#2024${String(1000 + tickets.length + Math.floor(Math.random() * 90)).slice(1)}`,
      category,
      subject,
      status: "In Review",
    };
    setTickets((prev) => [newTicket, ...prev]);
    setShowRaiseQuery(false);
    setToast("🎉 Query submitted successfully!");
    void description;
  }

  return (
    <Shell>
      <PageHeader title="Service & Support" />

      <div className="rounded-2xl bg-gradient-to-r from-sky-100 via-sky-50 to-white px-10 py-9">
        <h1 className="text-center text-xl font-semibold text-slate-900">
          Hi, Aaron! What Can We Help You With?
        </h1>
        <div className="mx-auto mt-5 flex max-w-xl items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm">
          <Search size={18} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="flex-1 text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          <Mic size={18} className="text-slate-400" />
        </div>
      </div>

      <div className="flex flex-1 gap-6">
        <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Ticket history</h2>
            <button className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              View All
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-4">
            {filteredTickets.map((ticket) => (
              <div key={ticket.id} className="rounded-xl border border-slate-100 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">{ticket.id}</p>
                    <h3 className="mt-1 text-[15px] font-semibold text-slate-900">
                      {ticket.category}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">{ticket.subject}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    {ticket.closedOn && (
                      <span className="text-sm text-slate-500">
                        Closed on: <span className="font-medium text-slate-700">{ticket.closedOn}</span>
                      </span>
                    )}
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[ticket.status]}`}
                    >
                      {ticket.status}
                    </span>
                    {ticket.status === "Closed" && (
                      <button
                        onClick={() => setFeedbackTicket(ticket)}
                        className="rounded-xl bg-[#12294f] px-4 py-2 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                      >
                        Leave Feedback
                      </button>
                    )}
                  </div>
                </div>

                {ticket.attachment && (
                  <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">
                    <Paperclip size={13} />
                    {ticket.attachment}
                  </span>
                )}
              </div>
            ))}

            {filteredTickets.length === 0 && (
              <p className="py-12 text-center text-sm text-slate-400">No tickets match your search.</p>
            )}
          </div>
        </div>

        <div className="flex w-80 shrink-0 flex-col gap-6">
          <button
            onClick={() => setShowFaq(true)}
            className="flex flex-col rounded-2xl bg-white p-6 text-left"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Frequently Asked Questions</h3>
              <ArrowRight size={18} className="text-slate-400" />
            </div>
            <div className="mt-6 flex flex-1 items-center justify-center py-6">
              <HelpCircle size={72} className="text-sky-200" strokeWidth={1.25} />
            </div>
          </button>

          <button
            onClick={() => setShowRaiseQuery(true)}
            className="flex flex-col rounded-2xl bg-[#12294f] p-6 text-left"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Raise a Query</h3>
              <ArrowRight size={18} className="text-white/70" />
            </div>
            <div className="mt-6 flex flex-1 items-center justify-center py-6">
              <MessageSquarePlus size={72} className="text-white/20" strokeWidth={1.25} />
            </div>
          </button>
        </div>
      </div>

      {showRaiseQuery && (
        <RaiseQueryModal onClose={() => setShowRaiseQuery(false)} onSubmit={handleRaiseQuery} />
      )}

      {showFaq && <FaqModal faqs={supportFaqs} onClose={() => setShowFaq(false)} />}

      {feedbackTicket && (
        <FeedbackModal
          ticketSubject={feedbackTicket.subject}
          onClose={() => setFeedbackTicket(null)}
          onSubmit={() => {
            setFeedbackTicket(null);
            setToast("🎉 Thanks for your feedback!");
          }}
        />
      )}

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </Shell>
  );
}
