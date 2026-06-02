import { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { format } from 'date-fns';

interface SmsLog {
  id: string;
  lead_phone: string;
  direction: string;
  body: string;
  sent_at: string;
}

export default function SmsPage() {
  const [messages, setMessages] = useState<SmsLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 25;

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError('');
      let query = supabase.from('sms_logs').select('*').order('sent_at', { ascending: false });
      if (startDate) query = query.gte('sent_at', startDate);
      if (endDate) query = query.lte('sent_at', endDate + 'T23:59:59');
      const { data, error } = await query;
      if (error) { setError('Failed to load SMS logs.'); setLoading(false); return; }
      setMessages(data || []);
      setLoading(false);
    };
    fetch();
  }, [startDate, endDate]);

  // Group by lead_phone, showing latest message per phone
  const conversations = useMemo(() => {
    const map = new Map<string, { phone: string; lastMessage: SmsLog; count: number }>();
    for (const msg of messages) {
      const key = msg.lead_phone;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, { phone: key, lastMessage: msg, count: 1 });
      } else {
        existing.count++;
        if (new Date(msg.sent_at) > new Date(existing.lastMessage.sent_at)) {
          existing.lastMessage = msg;
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => new Date(b.lastMessage.sent_at).getTime() - new Date(a.lastMessage.sent_at).getTime());
  }, [messages]);

  const paginatedConvos = conversations.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(conversations.length / PAGE_SIZE);

  const conversationMessages = useMemo(() => {
    if (!selectedPhone) return [];
    return messages.filter(m => m.lead_phone === selectedPhone).sort((a, b) => new Date(a.sent_at).getTime() - new Date(b.sent_at).getTime());
  }, [messages, selectedPhone]);

  if (error) {
    return (
      <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive flex items-center justify-between">
        <span>{error}</span>
        <button onClick={() => window.location.reload()} className="text-primary hover:underline text-sm font-medium">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-foreground">SMS Log</h1>

      <div className="flex gap-3">
        <Input type="date" value={startDate} onChange={e => { setStartDate(e.target.value); setPage(0); }} className="w-40" />
        <Input type="date" value={endDate} onChange={e => { setEndDate(e.target.value); setPage(0); }} className="w-40" />
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton-shimmer h-12 w-full rounded" />)}</div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <MessageSquare className="h-12 w-12 mb-3 opacity-30" />
          <p className="text-sm">No SMS messages yet. Messages will appear here once your AI agent starts texting.</p>
        </div>
      ) : selectedPhone ? (
        <div>
          <Button variant="outline" size="sm" onClick={() => setSelectedPhone(null)} className="mb-3">← Back to conversations</Button>
          <div className="rounded-lg border bg-card shadow-sm p-4">
            <h2 className="text-sm font-medium text-foreground mb-3">{selectedPhone}</h2>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {conversationMessages.map(sms => (
                <div key={sms.id} className={`flex ${sms.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${sms.direction === 'outbound' ? 'bg-primary/10 text-foreground' : 'bg-muted text-foreground'}`}>
                    <p>{sms.body}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">{format(new Date(sms.sent_at), 'MMM d, h:mm a')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-table-header text-muted-foreground">
                  <th className="px-4 py-3 text-left font-medium">Date/Time</th>
                  <th className="px-4 py-3 text-left font-medium">Lead Phone</th>
                  <th className="px-4 py-3 text-left font-medium">Direction</th>
                  <th className="px-4 py-3 text-left font-medium">Message</th>
                </tr>
              </thead>
              <tbody>
                {paginatedConvos.map(convo => (
                  <tr key={convo.phone} className="border-t hover:bg-table-hover cursor-pointer transition-colors" onClick={() => setSelectedPhone(convo.phone)}>
                    <td className="px-4 py-3 text-foreground">{format(new Date(convo.lastMessage.sent_at), 'MMM d, yyyy h:mm a')}</td>
                    <td className="px-4 py-3 text-primary font-medium">{convo.phone}</td>
                    <td className="px-4 py-3">
                      {convo.lastMessage.direction === 'inbound'
                        ? <ArrowDownLeft className="h-4 w-4 text-stat-green" />
                        : <ArrowUpRight className="h-4 w-4 text-primary" />
                      }
                    </td>
                    <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{convo.lastMessage.body || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{conversations.length} conversations</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
