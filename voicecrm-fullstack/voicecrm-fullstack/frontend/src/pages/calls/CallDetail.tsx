import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Bot, CalendarClock, FileText, Pause, Play, Sparkles, StickyNote, Target, UserPlus, Volume2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardBody, CardHeader, Button } from '@/components/ui/primitives';
import { StatusBadge, LeadScorePill } from '@/components/ui/StatusBadge';
import { LoadingState, ErrorState } from '@/components/ui/States';
import { TranscriptViewer } from '@/components/domain/TranscriptViewer';
import { Waveform } from '@/components/domain/Waveform';
import { Avatar } from '@/components/ui/primitives';
import { formatDateTime, formatDuration } from '@/utils/format';
import * as callService from '@/services/callService';
import type { Call } from '@/types';

export function CallDetail() {
  const { id } = useParams();
  const [call, setCall] = useState<Call | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [analysisSource, setAnalysisSource] = useState<'llm' | 'simulated' | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(false);
    callService
      .getCall(id)
      .then(setCall)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState label="Loading call details…" />;
  if (error || !call) return <ErrorState title="Unable to load call details" description="This call may have been removed." />;

  const isLive = call.status === 'In Progress';

  const handleReanalyze = async () => {
    if (!id) return;
    setReanalyzing(true);
    try {
      const result = await callService.reanalyzeCall(id);
      setCall(result);
      setAnalysisSource(result.analysisSource);
    } catch {
      // keep whatever analysis was already showing
    } finally {
      setReanalyzing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={`Call with ${call.customerName}`}
        breadcrumbs={[{ label: 'Calls', to: '/calls' }, { label: call.customerName }]}
        actions={<StatusBadge status={call.status} />}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left: recording + transcript */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardBody>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={call.customerName} />
                  <div>
                    <p className="font-display text-sm font-semibold text-ink-900">{call.customerName}</p>
                    <p className="text-xs text-ink-500">{formatDateTime(call.date)} · {call.agentName}</p>
                  </div>
                </div>
                {isLive ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-signal-50 px-3 py-1.5 text-xs font-semibold text-signal-700">
                    <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-signal-600" /> Live Call
                  </div>
                ) : (
                  <span className="font-mono text-sm text-ink-500">{formatDuration(call.durationSec)}</span>
                )}
              </div>

              {/* AI Voice Conversation visualization */}
              <div className="mt-5 flex items-center gap-4 rounded-xl bg-ink-50 px-4 py-4">
                <button
                  onClick={() => setPlaying((p) => !p)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-signal-600 text-white hover:bg-signal-700"
                  aria-label={playing ? 'Pause recording' : 'Play recording'}
                  disabled={call.transcript.length === 0}
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
                </button>
                <Waveform active={playing || isLive} height={28} className="flex-1" />
                <Volume2 className="h-4 w-4 shrink-0 text-ink-400" />
                <span className="w-12 shrink-0 text-right font-mono text-xs text-ink-400">
                  {isLive ? 'Live' : formatDuration(call.durationSec)}
                </span>
              </div>
              {call.transcript.length === 0 && (
                <p className="mt-2 text-center text-xs text-ink-400">No recording is available for this call outcome.</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <p className="flex items-center gap-2 font-display text-sm font-semibold text-ink-800">
                <FileText className="h-4 w-4 text-ink-400" /> Transcript
              </p>
            </CardHeader>
            <CardBody>
              <TranscriptViewer lines={call.transcript} />
            </CardBody>
          </Card>
        </div>

        {/* Right: AI analysis + actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-display text-sm font-semibold text-ink-800">
                <Bot className="h-4 w-4 text-signal-500" /> AI Analysis
              </p>
              <Button
                variant="outline"
                size="sm"
                icon={<Sparkles className="h-3.5 w-3.5" />}
                onClick={handleReanalyze}
                disabled={reanalyzing || call.transcript.length === 0}
              >
                {reanalyzing ? 'Analyzing…' : 'Re-analyze with AI'}
              </Button>
            </CardHeader>
            <CardBody className="space-y-4">
              {analysisSource && (
                <p className="text-xs text-ink-400">
                  {analysisSource === 'llm' ? 'Freshly analyzed by a live LLM (OpenRouter).' : 'Freshly re-analyzed (simulated engine).'}
                </p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wide text-ink-400">Intent</span>
                <StatusBadge status={call.analysis.intent} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wide text-ink-400">Sentiment</span>
                <StatusBadge status={call.analysis.sentiment} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wide text-ink-400">Lead Score</span>
                <LeadScorePill score={call.analysis.leadScore} />
              </div>
              <div>
                <p className="mb-1 text-xs uppercase tracking-wide text-ink-400">Summary</p>
                <p className="text-sm text-ink-700">{call.analysis.summary}</p>
              </div>
              <div>
                <p className="mb-1 text-xs uppercase tracking-wide text-ink-400">Next Action</p>
                <p className="text-sm font-medium text-ink-800">{call.analysis.nextAction}</p>
              </div>
              {call.analysis.followUpAt && (
                <div className="flex items-center gap-2 rounded-lg bg-info-50 px-3 py-2 text-xs font-medium text-info-600">
                  <CalendarClock className="h-3.5 w-3.5" /> Follow-up: {formatDateTime(call.analysis.followUpAt)}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <p className="font-display text-sm font-semibold text-ink-800">CRM Actions</p>
            </CardHeader>
            <CardBody className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" icon={<Target className="h-3.5 w-3.5" />}>
                Update CRM
              </Button>
              <Button variant="outline" size="sm" icon={<UserPlus className="h-3.5 w-3.5" />}>
                Create Task
              </Button>
              <Button variant="outline" size="sm" icon={<StickyNote className="h-3.5 w-3.5" />}>
                Add Note
              </Button>
              <Button variant="outline" size="sm" icon={<CalendarClock className="h-3.5 w-3.5" />}>
                Schedule Follow-up
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
