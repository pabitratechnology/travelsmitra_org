'use client';

import { useQuery } from '@tanstack/react-query';
import { Headphones, Mail, MessageSquare } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { SupportTicketForm } from '@/components/SupportTicketForm';
import { dashboardService } from '@/services/catalog.service';
import { authService } from '@/services/auth.service';

export default function UserSupportPage() {
  const { data: meRes } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => authService.getMe(),
  });
  const user = meRes?.user as { fullName?: string; email?: string; phone?: string } | undefined;

  const { data: ticketsRes } = useQuery({
    queryKey: ['my-support-tickets', 'USER'],
    queryFn: () => dashboardService.getMySupportTickets('USER'),
  });

  const tickets = ticketsRes?.data || [];

  return (
    <DashboardShell
      title="Guest Support & Help Desk"
      subtitle="Need help with a booking, cancellation, refund, or wedding enquiry? Send a ticket directly to our guest concierge team — a confirmation email will be sent to your inbox."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white border border-ivory-deep rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3 border-b border-ivory-deep pb-4">
            <div className="h-10 w-10 rounded-xl bg-[#142C3E] text-amber-300 flex items-center justify-center shrink-0">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-forest">Create a Customer Support Ticket</h2>
              <p className="text-xs text-muted">Response SLA: within 24 hours · Auto-reply sent to your email</p>
            </div>
          </div>

          <SupportTicketForm
            desk="USER"
            defaults={{
              contactName: user?.fullName || '',
              contactEmail: user?.email || '',
              contactPhone: user?.phone || '',
            }}
          />
        </div>

        <div className="xl:col-span-5 bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-xl font-bold text-forest flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-gold-dark" />
            My Support Tickets ({tickets.length})
          </h2>

          {tickets.length === 0 ? (
            <div className="rounded-xl bg-[#FAF8F4] border border-ivory-deep p-6 text-center text-xs text-muted space-y-2">
              <Mail className="h-6 w-6 text-gold-dark mx-auto opacity-80" />
              <p>You have not submitted any support tickets yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map((t) => {
                const acts = (t.activities as Array<Record<string, unknown>> | undefined) || [];
                const lastReply = acts.find((a) => String(a.activityType) === 'EMAIL_REPLY');
                return (
                  <div key={String(t.id)} className="rounded-xl border border-ivory-deep bg-[#FAF8F4] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#142C3E]">
                        {String(t.referenceCode)}
                      </span>
                      <span className="badge-gold text-[10px]">{String(t.leadStatus).replace(/_/g, ' ')}</span>
                    </div>
                    <p className="text-xs font-bold text-forest">{String(t.destinationText || 'Support Request')}</p>
                    <p className="text-[11px] text-charcoal whitespace-pre-wrap line-clamp-3">
                      {String(t.specialRequirements || '')}
                    </p>
                    {lastReply && (
                      <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] text-emerald-900">
                        <strong className="block mb-0.5">Latest Support Reply:</strong>
                        {String(lastReply.summary)}
                      </div>
                    )}
                    <p className="text-[10px] text-muted">
                      Submitted {new Date(String(t.createdAt)).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
