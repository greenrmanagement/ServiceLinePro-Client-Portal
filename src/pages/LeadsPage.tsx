import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, Phone, MessageSquare, Bot, Globe, ChevronDown, ChevronRight, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

interface Lead {
  id: string;
  lead_phone: string;
  parsed_name: string;
  parsed_address: string;
  parsed_service: string;
  parsed_email: string;
  source_channel: string;
  lead_status: string;
  urgency: string;
  interaction_type: string;
  created_at: string;
  last_message_at: string;
}

interface CallLog {
  id: string;
  started_at: string;
  duration_seconds: number;
  status: string;
  summary: string;
  transcript: { role: string; content: string }[];
}

interface SmsLog {
  id: string;
  direction: string;
  body: string;
  sent_at: string;
}

const statusColors: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  reviewed: 'bg-stat-green/10 text-stat-green',
  contacted: 'bg-stat-amber/10 text-stat-amber',
  qualified: 'bg-stat-green/10 text-stat-green',
  booked: 'bg-stat-purple/10 text-stat-purple',
  lost: 'bg-muted text-muted-foreground',
  spam: 'bg-destructive/10 text-destructive',
};

const sourceIcons: Record<string, React.ElementType> = {
  phone: Phone,
  sms: MessageSquare,
  chatbot: Bot,
  gbp: Globe,
};

function formatDate(d: string | null) {
  if (!d) return '—';
  return format(new Date(d), 'MMM d, yyyy h:mm a');
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expandedPhone, setExpandedPhone] = useState<string | null>(null);
  const [reviewedLeads, setReviewedLeads] = useState<Set<string>>(new Set());
  const [detailTab, setDetailTab] = useState<'calls' | 'sms'>('calls');
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [smsLogs, setSmsLogs] = useState<SmsLog[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [expandedTranscript, setExpandedTranscript] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 25;

  useEffect(() => {
    const fetchLeads = async () => {
      setLoading(true);
      setError('');
      let query = supabase.from('leads').select('*').order('last_message_at', { ascending: false, nullsFirst: false });
      if (startDate) query = query.gte('created_at', startDate);
      if (endDate) query = query.lte('created_at', endDate + 'T23:59:59');
      const { data, error } = await query;
      if (error) { setError('Failed to load leads.'); setLoading(false); return; }
      setLeads(data || []);
      setLoading(false);
    };
    fetchLeads();
  }, [startDate, endDate]);

  const grouped = useMemo(() => {
    const map = new Map<string, Lead>();
    for (const lead of leads) {
      const key = lead.lead_phone || lead.id;
      const existing = map.get(key);
      if (!existing || new Date(lead.last_message_at || lead.created_at) > new Date(existing.last_message_at || existing.created_at)) {
        map.set(key, lead);
      }
    }
    return Array.from(map.values());
  }, [leads]);

  const filtered = useMemo(() => {
    if (!search) return grouped;
    const q = search.toLowerCase();
    return grouped.filter(l =>
      (l.parsed_name || '').toLowerCase().includes(q) ||
      (l.lead_phone || '').includes(q) ||
      (l.parsed_service || '').toLowerCase().includes(q)
    );
  }, [grouped, search]);

  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const loadDetails = async (lead: Lead) => {
    const phone = lead.lead_phone;
    if (expandedPhone === phone) { setExpandedPhone(null); return; }
    setExpandedPhone(phone);
    setDetailLoading(true);
    setDetailTab('calls');

    // Mark as reviewed locally when expanded
    if (lead.lead_status === 'new') {
      setReviewedLeads(prev => new Set(prev).add(lead.id));
    }

    const matchingLeadIds = leads.filter(l => l.lead_phone === phone).map(l => l.id);

    const [callsRes, smsRes] = await Promise.all([
      supabase.from('call_logs').select('*').in('lead_id', matchingLeadIds).order('started_at', { ascending: false }),
      supabase.from('sms_logs').select('*').eq('lead_phone', phone).order('sent_at', { ascending: true }),
    ]);

    setCallLogs((callsRes.data as unknown as CallLog[]) || []);
    setSmsLogs((smsRes.data as unknown as SmsLog[]) || []);
    setDetailLoading(false);
  };

  const getDisplayStatus = (lead: Lead) => {
    if (lead.lead_status === 'new' && reviewedLeads.has(lead.id)) return 'reviewed';
    return lead.lead_status;
  };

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
      <h1 className="text-xl font-semibold text-foreground">Leads</h1>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search name, phone, or service..." value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} className="pl-9" />
        </div>
        <Input type="date" value={startDate} onChange={e => { setStartDate(e.target.value); setPage(0); }} className="w-40" />
        <Input type="date" value={endDate} onChange={e => { setEndDate(e.target.value); setPage(0); }} className="w-40" />
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton-shimmer h-12 w-full rounded" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Users className="h-12 w-12 mb-3 opacity-30" />
          <p className="text-sm">No leads found. Leads will appear here once your AI agent starts capturing them.</p>
        </div>
      ) : (
        <>
          <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-table-header text-muted-foreground">
                  <th className="px-4 py-3 text-left font-medium"></th>
                  <th className="px-4 py-3 text-left font-medium">Name</th>
                  <th className="px-4 py-3 text-left font-medium">Phone</th>
                  <th className="px-4 py-3 text-left font-medium">Service</th>
                  <th className="px-4 py-3 text-left font-medium">Source</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Last Contact</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((lead) => {
                  const isExpanded = expandedPhone === lead.lead_phone;
                  const SourceIcon = sourceIcons[lead.source_channel] || Phone;
                  const displayStatus = getDisplayStatus(lead);
                  return (
                    <React.Fragment key={lead.lead_phone || lead.id}>
                      <tr
                        className="border-t hover:bg-table-hover cursor-pointer transition-colors"
                        onClick={() => loadDetails(lead)}
                      >
                        <td className="px-4 py-3">{isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</td>
                        <td className="px-4 py-3 font-medium text-foreground">{lead.parsed_name || '—'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{lead.lead_phone || '—'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{lead.parsed_service || '—'}</td>
                        <td className="px-4 py-3"><Badge variant="outline" className="gap-1 text-xs"><SourceIcon className="h-3 w-3" />{lead.source_channel}</Badge></td>
                        <td className="px-4 py-3"><Badge className={`text-xs ${statusColors[displayStatus] || ''}`}>{displayStatus}</Badge></td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(lead.last_message_at || lead.created_at)}</td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={7} className="bg-muted/30 px-6 py-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 text-xs">
                              <div><span className="text-muted-foreground">Name:</span> <span className="text-foreground font-medium">{lead.parsed_name || '—'}</span></div>
                              <div><span className="text-muted-foreground">Phone:</span> <span className="text-foreground">{lead.lead_phone}</span></div>
                              <div><span className="text-muted-foreground">Email:</span> <span className="text-foreground">{lead.parsed_email || '—'}</span></div>
                              <div><span className="text-muted-foreground">Address:</span> <span className="text-foreground">{lead.parsed_address || '—'}</span></div>
                              <div><span className="text-muted-foreground">Service:</span> <span className="text-foreground">{lead.parsed_service || '—'}</span></div>
                              <div><span className="text-muted-foreground">Urgency:</span> <span className="text-foreground">{lead.urgency || '—'}</span></div>
                              <div><span className="text-muted-foreground">Status:</span> <Badge className={`text-xs ${statusColors[displayStatus] || ''}`}>{displayStatus}</Badge></div>
                            </div>

                            <div className="flex gap-4 border-b mb-3">
                              <button onClick={() => setDetailTab('calls')} className={`pb-2 text-sm font-medium ${detailTab === 'calls' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}>Calls</button>
                              <button onClick={() => setDetailTab('sms')} className={`pb-2 text-sm font-medium ${detailTab === 'sms' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}>SMS</button>
                            </div>

                            {detailLoading ? (
                              <div className="skeleton-shimmer h-20 w-full rounded" />
                            ) : detailTab === 'calls' ? (
                              callLogs.length === 0 ? (
                                <p className="text-xs text-muted-foreground">No calls recorded for this lead.</p>
                              ) : (
                                <div className="space-y-2">
                                  {callLogs.map(call => (
                                    <div key={call.id} className="rounded border bg-card p-3">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">{formatDate(call.started_at)}</span>
                                        <span className="text-muted-foreground">{Math.floor(call.duration_seconds / 60)}:{String(call.duration_seconds % 60).padStart(2, '0')}</span>
                                        <Badge variant="outline" className="text-xs">{call.status}</Badge>
                                      </div>
                                      {call.summary && <p className="mt-1 text-xs text-foreground">{call.summary}</p>}
                                      {call.transcript?.length > 0 && (
                                        <>
                                          <button onClick={() => setExpandedTranscript(expandedTranscript === call.id ? null : call.id)} className="mt-1 text-xs text-primary hover:underline">
                                            {expandedTranscript === call.id ? 'Hide transcript' : 'Show transcript'}
                                          </button>
                                          {expandedTranscript === call.id && (
                                            <div className="mt-2 space-y-1.5 max-h-60 overflow-y-auto">
                                              {call.transcript.map((msg, i) => (
                                                <div key={i} className={`flex ${msg.role === 'assistant' ? 'justify-end' : 'justify-start'}`}>
                                                  <div className={`max-w-[75%] rounded-lg px-3 py-1.5 text-xs ${msg.role === 'assistant' ? 'bg-primary/10 text-foreground' : 'bg-muted text-foreground'}`}>
                                                    {msg.content}
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )
                            ) : (
                              smsLogs.length === 0 ? (
                                <p className="text-xs text-muted-foreground">No SMS messages for this lead.</p>
                              ) : (
                                <div className="space-y-2 max-h-80 overflow-y-auto">
                                  {smsLogs.map(sms => (
                                    <div key={sms.id} className={`flex ${sms.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                                      <div className={`max-w-[75%] rounded-lg px-3 py-2 text-xs ${sms.direction === 'outbound' ? 'bg-primary/10 text-foreground' : 'bg-muted text-foreground'}`}>
                                        <p>{sms.body}</p>
                                        <p className="mt-1 text-[10px] text-muted-foreground">{formatDate(sms.sent_at)}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{filtered.length} leads</span>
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
