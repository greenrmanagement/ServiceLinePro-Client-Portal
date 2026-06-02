import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Phone, ChevronDown, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

interface CallLog {
  id: string;
  caller_number: string;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
  status: string;
  summary: string;
  transcript: { role: string; content: string }[] | null;
}

export default function CallsPage() {
  const [calls, setCalls] = useState<CallLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 25;

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError('');
      let query = supabase.from('call_logs').select('*').order('started_at', { ascending: false });
      if (startDate) query = query.gte('started_at', startDate);
      if (endDate) query = query.lte('started_at', endDate + 'T23:59:59');
      const { data, error } = await query;
      if (error) { setError('Failed to load call logs.'); setLoading(false); return; }
      setCalls((data as unknown as CallLog[]) || []);
      setLoading(false);
    };
    fetch();
  }, [startDate, endDate]);

  const paginated = calls.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(calls.length / PAGE_SIZE);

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
      <h1 className="text-xl font-semibold text-foreground">Call Log</h1>

      <div className="flex gap-3">
        <Input type="date" value={startDate} onChange={e => { setStartDate(e.target.value); setPage(0); }} className="w-40" />
        <Input type="date" value={endDate} onChange={e => { setEndDate(e.target.value); setPage(0); }} className="w-40" />
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton-shimmer h-12 w-full rounded" />)}</div>
      ) : calls.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Phone className="h-12 w-12 mb-3 opacity-30" />
          <p className="text-sm">No calls recorded yet. Calls will appear here once your AI agent starts handling them.</p>
        </div>
      ) : (
        <>
          <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-table-header text-muted-foreground">
                  <th className="px-4 py-3 text-left font-medium w-8"></th>
                  <th className="px-4 py-3 text-left font-medium">Date/Time</th>
                  <th className="px-4 py-3 text-left font-medium">Caller Number</th>
                  <th className="px-4 py-3 text-left font-medium">Duration</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Summary</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(call => (
                  <React.Fragment key={call.id}>
                    <tr className="border-t hover:bg-table-hover cursor-pointer transition-colors" onClick={() => setExpandedId(expandedId === call.id ? null : call.id)}>
                      <td className="px-4 py-3">{expandedId === call.id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</td>
                      <td className="px-4 py-3 text-foreground">{format(new Date(call.started_at), 'MMM d, yyyy h:mm a')}</td>
                      <td className="px-4 py-3 text-muted-foreground">{call.caller_number}</td>
                      <td className="px-4 py-3 text-muted-foreground">{Math.floor(call.duration_seconds / 60)}:{String(call.duration_seconds % 60).padStart(2, '0')}</td>
                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">{call.status}</Badge></td>
                      <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{call.summary || '—'}</td>
                    </tr>
                    {expandedId === call.id && (
                      <tr>
                        <td colSpan={6} className="bg-muted/30 px-6 py-4">
                          {call.transcript?.length ? (
                            <div className="space-y-1.5 max-h-80 overflow-y-auto">
                              {call.transcript.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'assistant' ? 'justify-end' : 'justify-start'}`}>
                                  <div className={`max-w-[75%] rounded-lg px-3 py-1.5 text-xs ${msg.role === 'assistant' ? 'bg-primary/10 text-foreground' : 'bg-muted text-foreground'}`}>
                                    {msg.content}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-muted-foreground">No transcript available.</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{calls.length} calls</span>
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
