import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, RotateCcw, Files, Bug, CheckCircle2, Cpu } from 'lucide-react';
import { Uploader } from './Uploader';
import { DiffViewer } from './DiffViewer';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { ReviewSkeleton } from './ui/Skeleton';
import { Toast, type ToastMessage } from './ui/Toast';
import { API_BASE_URL } from '../config/api';
import type { ReviewResult } from '../types/review';

export const Dashboard: React.FC = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [originalMap, setOriginalMap] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<string>('ALL');
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = (type: 'success' | 'error', text: string) => {
    setToast({ id: String(Date.now()), type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  };

  const handleRunReview = async (files: File[], maxAttempts: number) => {
    setIsUploading(true);
    setError(null);
    setResult(null);
    setSelectedFile('ALL');

    const localContents: Record<string, string> = {};
    const formData = new FormData();

    for (const file of files) {
      formData.append('files', file);
      try {
        localContents[file.name] = await file.text();
      } catch {
        // Fallback handled by backend original_content
      }
    }
    setOriginalMap(localContents);
    formData.append('max_attempts', String(maxAttempts));

    try {
      const response = await axios.post<ReviewResult>(
        `${API_BASE_URL}/api/review`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      setResult(response.data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const apiErr = (err.response?.data as { error?: string } | undefined)?.error;
        setError(apiErr || err.message || 'Failed to communicate with review API.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred during review.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const totalBefore =
    result?.files.reduce(
      (acc, f) =>
        acc + (f.before?.flake8?.issues?.length || 0) + (f.before?.mypy?.issues?.length || 0),
      0
    ) ?? 0;

  const totalAfter =
    result?.files.reduce((acc, f) => {
      if (f.after) {
        return acc + (f.after.flake8?.issues?.length || 0) + (f.after.mypy?.issues?.length || 0);
      }
      return acc + (f.before?.flake8?.issues?.length || 0) + (f.before?.mypy?.issues?.length || 0);
    }, 0) ?? 0;

  const visibleFiles =
    result?.files.filter((f) => selectedFile === 'ALL' || f.path === selectedFile) ?? [];

  return (
    <div className="flex flex-col gap-10 pb-12">
      {!result && (
        <section className="space-y-6">
          <Uploader onRunReview={handleRunReview} isUploading={isUploading} />

          {isUploading && (
            <div className="space-y-4">
              <div className="bg-nb-yellow text-nb-ink nb-border nb-shadow-md px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-nb-ink animate-ping" />
                  <span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider">
                    RUNNING FLAKE8, MYPY &amp; GEMINI ITERATIVE PATCH LOOP...
                  </span>
                </div>
                <Badge variant="ink">SANDBOX ACTIVE</Badge>
              </div>
              <ReviewSkeleton />
            </div>
          )}

          {error && (
            <Card variant="coral" shadow="md" className="p-5 flex items-start sm:items-center gap-4" role="alert">
              <ShieldAlert className="w-6 h-6 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider">
                  REVIEW EXECUTION ERROR
                </h3>
                <p className="font-mono text-sm font-semibold">{error}</p>
              </div>
            </Card>
          )}
        </section>
      )}

      <AnimatePresence>
        {result && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="space-y-8"
          >
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-[3px] border-nb-border pb-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="mint">STATUS: {result.final_status.toUpperCase()}</Badge>
                  <Badge variant="default">
                    {result.metrics.files} {result.metrics.files === 1 ? 'FILE' : 'FILES'}
                  </Badge>
                </div>
                <h1 className="text-3xl sm:text-4xl font-display font-bold uppercase tracking-tight">
                  REVIEW TELEMETRICS &amp; DIFFS
                </h1>
              </div>

              <Button
                variant="primary"
                size="md"
                leftIcon={<RotateCcw className="w-4 h-4" />}
                onClick={() => {
                  setResult(null);
                  setError(null);
                }}
              >
                NEW REVIEW
              </Button>
            </div>

            {/* Telemetrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card variant="default" shadow="md" interactive className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold uppercase text-nb-text-muted">
                    FILES
                  </span>
                  <Files className="w-4 h-4 text-nb-text" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <p className="font-display text-4xl font-bold">{result.metrics.files}</p>
              </Card>

              <Card variant="coral" shadow="md" interactive className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold uppercase">ISSUES BEFORE</span>
                  <Bug className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <p className="font-display text-4xl font-bold">{totalBefore}</p>
              </Card>

              <Card variant="mint" shadow="md" interactive className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold uppercase">ISSUES AFTER</span>
                  <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <p className="font-display text-4xl font-bold">{totalAfter}</p>
              </Card>

              <Card variant="yellow" shadow="md" interactive className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold uppercase">LLM ATTEMPTS</span>
                  <Cpu className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <p className="font-display text-4xl font-bold">{result.attempts}</p>
              </Card>
            </div>

            {/* Multi-file Filter Bar */}
            {result.files.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase text-nb-text-muted mr-2">
                  FILTER FILE:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFile('ALL')}
                  className={[
                    'px-3 py-1.5 font-mono text-xs font-bold uppercase nb-border-2 cursor-pointer',
                    selectedFile === 'ALL'
                      ? 'bg-nb-yellow text-nb-ink nb-shadow-sm'
                      : 'bg-nb-surface text-nb-text hover:bg-nb-surface-muted',
                  ].join(' ')}
                >
                  ALL ({result.files.length})
                </button>
                {result.files.map((f) => (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => setSelectedFile(f.path)}
                    className={[
                      'px-3 py-1.5 font-mono text-xs font-bold nb-border-2 cursor-pointer',
                      selectedFile === f.path
                        ? 'bg-nb-yellow text-nb-ink nb-shadow-sm'
                        : 'bg-nb-surface text-nb-text hover:bg-nb-surface-muted',
                    ].join(' ')}
                  >
                    {f.path}
                  </button>
                ))}
              </div>
            )}

            {/* File Review Cards */}
            <div className="space-y-8">
              {visibleFiles.map((file) => (
                <DiffViewer
                  key={file.path}
                  file={file}
                  originalFallback={originalMap[file.path]}
                  onNotify={notify}
                />
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};
