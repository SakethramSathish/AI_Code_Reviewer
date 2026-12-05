import React, { useState } from 'react';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import py from 'react-syntax-highlighter/dist/esm/languages/hljs/python';
import { a11yLight, atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import {
  FileCode2,
  Copy,
  Download,
  Columns2,
  GitCompare,
  Bug,
  Bot,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useTheme } from '../context/useTheme';
import type { FileResult } from '../types/review';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Tabs } from './ui/Tabs';

SyntaxHighlighter.registerLanguage('python', py);

interface DiffViewerProps {
  file: FileResult;
  originalFallback?: string;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  file,
  originalFallback,
  onNotify,
}) => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<string>('side-by-side');

  const syntaxStyle = theme === 'dark' ? atomOneDark : a11yLight;

  const originalCode =
    file.original_content ?? originalFallback ?? '# Original source unavailable';
  const improvedCode =
    file.patched && file.patched_content
      ? file.patched_content
      : originalCode;

  const beforeFlake = file.before?.flake8?.issues?.length || 0;
  const beforeMypy = file.before?.mypy?.issues?.length || 0;
  const beforeTotal = beforeFlake + beforeMypy;

  const afterFlake = file.after
    ? file.after.flake8?.issues?.length || 0
    : beforeFlake;
  const afterMypy = file.after
    ? file.after.mypy?.issues?.length || 0
    : beforeMypy;
  const afterTotal = afterFlake + afterMypy;

  const latestLLM = file.llm_responses?.[0]?.json;
  const llmError = file.llm_responses?.[0]?.error;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(improvedCode);
      onNotify('success', `Copied ${file.path} to clipboard`);
    } catch {
      onNotify('error', 'Clipboard permission denied');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([improvedCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.path.replace(/\.py$/i, '') + (file.patched ? '_patched.py' : '.py');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('success', `Downloaded ${a.download}`);
  };

  const tabItems = [
    { id: 'side-by-side', label: 'SIDE-BY-SIDE', icon: <Columns2 className="w-3.5 h-3.5" /> },
    { id: 'diff', label: 'UNIFIED DIFF', icon: <GitCompare className="w-3.5 h-3.5" /> },
    {
      id: 'static',
      label: 'STATIC ISSUES',
      badge: `${beforeTotal}→${afterTotal}`,
      icon: <Bug className="w-3.5 h-3.5" />,
    },
    { id: 'llm', label: 'AI ANALYSIS', icon: <Bot className="w-3.5 h-3.5" /> },
  ];

  return (
    <Card variant="default" shadow="lg" className="overflow-hidden">
      {/* File Header */}
      <div className="bg-nb-yellow text-nb-ink border-b-[3px] border-nb-border px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileCode2 className="w-5 h-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            <h3 className="font-mono font-bold text-base sm:text-lg truncate">
              {file.path}
            </h3>
          </div>
          <Badge variant={file.patched ? 'mint' : 'default'}>
            {file.patched ? 'PATCHED' : 'UNCHANGED'}
          </Badge>
          <Badge variant="ink">
            ISSUES: {beforeTotal} → {afterTotal}
          </Badge>
          <Badge variant="default">
            {file.attempts} {file.attempts === 1 ? 'ATTEMPT' : 'ATTEMPTS'}
          </Badge>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="surface"
            size="sm"
            leftIcon={<Copy className="w-3.5 h-3.5" />}
            onClick={handleCopy}
          >
            COPY
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleDownload}
          >
            DOWNLOAD
          </Button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="bg-nb-surface-muted border-b-[3px] border-nb-border px-4 sm:px-6 py-3">
        <Tabs
          items={tabItems}
          activeId={activeTab}
          onChange={setActiveTab}
          ariaLabel={`Views for ${file.path}`}
        />
      </div>

      {/* Tab Content */}
      {activeTab === 'side-by-side' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 divide-y-[3px] xl:divide-y-0 xl:divide-x-[3px] divide-nb-border">
          {/* Original */}
          <div className="flex flex-col min-w-0">
            <div className="bg-nb-surface-muted border-b-2 border-nb-border px-4 py-2.5 flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider">
                ORIGINAL_SRC
              </span>
              <Badge variant="coral">BEFORE ({beforeTotal})</Badge>
            </div>
            <div className="p-4 bg-nb-surface-code flex-1 overflow-x-auto text-[13px] font-mono leading-relaxed max-h-[520px]">
              <SyntaxHighlighter
                language="python"
                style={syntaxStyle}
                showLineNumbers
                customStyle={{ background: 'transparent', padding: 0, margin: 0 }}
              >
                {originalCode}
              </SyntaxHighlighter>
            </div>
          </div>

          {/* Patched */}
          <div className="flex flex-col min-w-0">
            <div className="bg-nb-surface-muted border-b-2 border-nb-border px-4 py-2.5 flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider">
                {file.patched ? 'PATCHED_SRC' : 'FINAL_SRC'}
              </span>
              <Badge variant={afterTotal < beforeTotal ? 'mint' : 'default'}>
                AFTER ({afterTotal})
              </Badge>
            </div>
            <div className="p-4 bg-nb-surface-code flex-1 overflow-x-auto text-[13px] font-mono leading-relaxed max-h-[520px]">
              <SyntaxHighlighter
                language="python"
                style={syntaxStyle}
                showLineNumbers
                customStyle={{ background: 'transparent', padding: 0, margin: 0 }}
              >
                {improvedCode}
              </SyntaxHighlighter>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'diff' && (
        <div className="p-4 sm:p-6 bg-nb-surface-code">
          {!file.diff ? (
            <div className="py-10 text-center font-mono text-sm text-nb-text-muted uppercase">
              No unified diff generated (no patch applied).
            </div>
          ) : (
            <div className="nb-border-2 bg-nb-surface overflow-x-auto max-h-[520px]">
              <pre className="font-mono text-xs sm:text-[13px] leading-relaxed p-4">
                {file.diff.split('\n').map((line, i) => {
                  let lineClass = 'text-nb-text';
                  if (line.startsWith('+') && !line.startsWith('+++')) {
                    lineClass = 'bg-nb-mint/25 text-nb-text font-semibold';
                  } else if (line.startsWith('-') && !line.startsWith('---')) {
                    lineClass = 'bg-nb-coral/25 text-nb-text font-semibold';
                  } else if (line.startsWith('@@')) {
                    lineClass = 'bg-nb-yellow/35 text-nb-text font-bold';
                  }
                  return (
                    <div key={i} className={`px-2 -mx-2 ${lineClass}`}>
                      {line || ' '}
                    </div>
                  );
                })}
              </pre>
            </div>
          )}
        </div>
      )}

      {activeTab === 'static' && (
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 bg-nb-surface">
          {/* Before */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b-2 border-nb-border pb-2">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                BEFORE PATCH
              </h4>
              <Badge variant="coral">{beforeTotal} ISSUES</Badge>
            </div>
            {beforeTotal === 0 ? (
              <p className="font-mono text-xs text-nb-text-muted py-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Zero Flake8 or Mypy issues detected.
              </p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {file.before.flake8.issues.map((iss, idx) => (
                  <div key={`bf-${idx}`} className="bg-nb-surface-muted p-3 nb-border-2 font-mono text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="yellow">FLAKE8 {iss.code}</Badge>
                      <span className="font-bold">LINE {iss.line}:{iss.col}</span>
                    </div>
                    <p className="text-nb-text">{iss.message}</p>
                  </div>
                ))}
                {file.before.mypy.issues.map((iss, idx) => (
                  <div key={`bm-${idx}`} className="bg-nb-surface-muted p-3 nb-border-2 font-mono text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="coral">MYPY {iss.type}</Badge>
                      <span className="font-bold">LINE {iss.line}</span>
                    </div>
                    <p className="text-nb-text">{iss.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* After */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b-2 border-nb-border pb-2">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                AFTER PATCH
              </h4>
              <Badge variant={afterTotal === 0 ? 'mint' : 'default'}>
                {afterTotal} ISSUES
              </Badge>
            </div>
            {afterTotal === 0 ? (
              <div className="bg-nb-mint/20 p-4 nb-border-2 font-mono text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                ALL STATIC CHECKS PASSED CLEANLY.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {(file.after?.flake8?.issues ?? file.before.flake8.issues).map((iss, idx) => (
                  <div key={`af-${idx}`} className="bg-nb-surface-muted p-3 nb-border-2 font-mono text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="yellow">FLAKE8 {iss.code}</Badge>
                      <span className="font-bold">LINE {iss.line}:{iss.col}</span>
                    </div>
                    <p className="text-nb-text">{iss.message}</p>
                  </div>
                ))}
                {(file.after?.mypy?.issues ?? file.before.mypy.issues).map((iss, idx) => (
                  <div key={`am-${idx}`} className="bg-nb-surface-muted p-3 nb-border-2 font-mono text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="coral">MYPY {iss.type}</Badge>
                      <span className="font-bold">LINE {iss.line}</span>
                    </div>
                    <p className="text-nb-text">{iss.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'llm' && (
        <div className="p-4 sm:p-6 bg-nb-surface space-y-5">
          {llmError && (
            <div className="bg-nb-coral text-nb-ink p-4 nb-border-2 font-mono text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{llmError}</span>
            </div>
          )}

          {!latestLLM ? (
            <p className="font-mono text-xs text-nb-text-muted uppercase py-6 text-center">
              No structured LLM response available for this file.
            </p>
          ) : (
            <>
              <div className="bg-nb-surface-muted p-4 nb-border-2 space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-nb-text-muted">
                  REVIEW SUMMARY
                </span>
                <p className="text-sm sm:text-base font-medium leading-relaxed">
                  {latestLLM.summary || 'No summary provided.'}
                </p>
              </div>

              {latestLLM.issues && latestLLM.issues.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                    LLM-DETECTED ISSUES ({latestLLM.issues.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {latestLLM.issues.map((iss, idx) => (
                      <div key={idx} className="bg-nb-surface-muted p-3.5 nb-border-2 font-mono text-xs space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          {iss.line !== undefined && (
                            <Badge variant="yellow">LINE {iss.line}</Badge>
                          )}
                          {iss.severity && (
                            <Badge variant={iss.severity.toLowerCase() === 'error' ? 'coral' : 'default'}>
                              {iss.severity}
                            </Badge>
                          )}
                        </div>
                        <p className="text-nb-text leading-relaxed">{iss.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {latestLLM.verification && (
                <div className="bg-nb-mint/20 p-4 nb-border-2 space-y-1.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                    VERIFICATION STEPS
                  </span>
                  <p className="font-mono text-xs leading-relaxed">{latestLLM.verification}</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Card>
  );
};
