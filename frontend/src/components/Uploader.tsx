import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  FileCode2,
  X,
  Play,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface UploaderProps {
  onRunReview: (files: File[], maxAttempts: number) => void;
  isUploading: boolean;
}

const SAMPLE_PYTHON_CODE = `import math

def add(a: int, b: int) -> int:
    return a +  b

def area_of_circle(r):
    return math.pi * r * r

def greet(name: str):
    print("Hello " + name)

x = add(10, "20")
y  =  area_of_circle(5)
greet("Developer")
print(   x  ,y    )
`;

export const Uploader: React.FC<UploaderProps> = ({ onRunReview, isUploading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [maxAttempts, setMaxAttempts] = useState<number>(3);
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const addFiles = (incoming: FileList | File[]) => {
    setValidationMsg(null);
    const list = Array.from(incoming);
    const validPy = list.filter((f) => f.name.toLowerCase().endsWith('.py'));
    const rejectedCount = list.length - validPy.length;

    if (rejectedCount > 0) {
      setValidationMsg(`Skipped ${rejectedCount} non-Python file(s). Only .py files are supported.`);
    }

    if (validPy.length > 0) {
      setStagedFiles((prev) => {
        const existingNames = new Set(prev.map((p) => p.name));
        const uniqueNew = validPy.filter((f) => !existingNames.has(f.name));
        return [...prev, ...uniqueNew];
      });
    }
  };

  const removeFile = (name: string) => {
    setStagedFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const handleLoadSample = () => {
    setValidationMsg(null);
    const sampleFile = new File([SAMPLE_PYTHON_CODE], 'sample_buggy.py', {
      type: 'text/x-python',
    });
    setStagedFiles((prev) => {
      const filtered = prev.filter((f) => f.name !== 'sample_buggy.py');
      return [sampleFile, ...filtered];
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!isUploading && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="space-y-8">
      {/* Editorial Hero Header */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="yellow">01 // FLAKE8</Badge>
          <Badge variant="mint">02 // MYPY</Badge>
          <Badge variant="default">03 // GEMINI PATCH LOOP</Badge>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold uppercase tracking-tight leading-[1.02]">
          STATIC ANALYSIS MEETS{' '}
          <span className="inline-block bg-nb-yellow text-nb-ink px-2.5 py-0.5 nb-border nb-shadow-sm">
            AUTONOMOUS
          </span>{' '}
          PATCHING.
        </h1>

        <p className="max-w-2xl text-base sm:text-lg text-nb-text-muted font-medium leading-relaxed">
          Drop one or more <code className="font-mono font-bold text-nb-text bg-nb-surface-muted px-1.5 py-0.5 nb-border-2">.py</code> files.
          We run Flake8 and Mypy in an isolated sandbox, iterate with Gemini to fix issues, and verify every patch before accepting.
        </p>
      </section>

      {/* Main Two-Column Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Dropzone & Staged Queue */}
        <div className="lg:col-span-7 space-y-5">
          <div
            role="button"
            tabIndex={0}
            aria-label="Drop Python files here or press Enter to browse"
            onDragOver={(e) => {
              e.preventDefault();
              if (!isUploading) setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !isUploading) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={[
              'relative p-8 sm:p-12 nb-border nb-shadow-lg cursor-pointer transition-all duration-100 nb-dot-grid',
              isDragOver
                ? 'bg-nb-yellow text-nb-ink -translate-x-1 -translate-y-1'
                : 'bg-nb-mint text-nb-ink hover:-translate-x-0.5 hover:-translate-y-0.5',
              isUploading ? 'opacity-70 cursor-not-allowed' : '',
            ].join(' ')}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".py"
              className="hidden"
              disabled={isUploading}
              onChange={(e) => {
                if (e.target.files) {
                  addFiles(e.target.files);
                  e.target.value = '';
                }
              }}
            />

            <div className="bg-nb-surface text-nb-text nb-border nb-shadow-md p-6 sm:p-8 flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-nb-yellow text-nb-ink nb-border nb-shadow-sm flex items-center justify-center mb-5">
                <UploadCloud className="w-7 h-7" strokeWidth={2.5} aria-hidden="true" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-display font-bold uppercase tracking-tight mb-2">
                {isDragOver ? 'RELEASE TO STAGE FILES' : 'DROP PYTHON SCRIPTS'}
              </h2>
              <p className="font-mono text-xs sm:text-sm text-nb-text-muted max-w-md mb-6">
                Accepts <span className="font-bold text-nb-text">.py</span> source files. Multiple files supported in one batch.
              </p>

              <Button
                variant="primary"
                size="md"
                disabled={isUploading}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                BROWSE .PY FILES
              </Button>
            </div>
          </div>

          {validationMsg && (
            <div
              role="alert"
              className="bg-nb-coral text-nb-ink nb-border nb-shadow-sm px-4 py-3 font-mono text-xs font-bold uppercase"
            >
              {validationMsg}
            </div>
          )}

          {/* Staged Files List */}
          <Card variant="default" shadow="md" className="p-5">
            <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b-2 border-nb-border">
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base uppercase tracking-tight">
                  STAGED QUEUE
                </h3>
                <Badge variant={stagedFiles.length > 0 ? 'yellow' : 'muted'}>
                  {stagedFiles.length} {stagedFiles.length === 1 ? 'FILE' : 'FILES'}
                </Badge>
              </div>
              {stagedFiles.length > 0 && (
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => setStagedFiles([])}
                  className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-nb-text-muted hover:text-nb-text cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  CLEAR
                </button>
              )}
            </div>

            {stagedFiles.length === 0 ? (
              <p className="font-mono text-xs text-nb-text-muted py-4 text-center uppercase">
                No files staged yet. Drop a .py file above or load the sample script.
              </p>
            ) : (
              <ul className="space-y-2.5" aria-label="Staged Python files">
                {stagedFiles.map((file) => (
                  <li
                    key={file.name}
                    className="flex items-center justify-between gap-3 bg-nb-surface-muted px-3.5 py-2.5 nb-border-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileCode2 className="w-4 h-4 shrink-0 text-nb-text" strokeWidth={2.5} aria-hidden="true" />
                      <span className="font-mono text-sm font-bold truncate">{file.name}</span>
                      <span className="font-mono text-xs text-nb-text-muted shrink-0">
                        {formatBytes(file.size)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => removeFile(file.name)}
                      aria-label={`Remove ${file.name}`}
                      className="p-1 bg-nb-surface text-nb-text nb-border-2 hover:bg-nb-coral hover:text-nb-ink cursor-pointer disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Right: Configuration & Action */}
        <div className="lg:col-span-5 space-y-5">
          <Card variant="default" shadow="md" className="p-6 space-y-6">
            <div className="border-b-2 border-nb-border pb-3">
              <h3 className="font-display font-bold text-lg uppercase tracking-tight">
                EXECUTION CONFIG
              </h3>
              <p className="font-mono text-xs text-nb-text-muted mt-1">
                Configure iterative LLM repair attempts per file.
              </p>
            </div>

            {/* Max Attempts Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="font-mono text-xs font-bold uppercase tracking-wider">
                  MAX LLM ATTEMPTS
                </label>
                <Badge variant="ink">{maxAttempts} / 5</Badge>
              </div>
              <div className="grid grid-cols-5 gap-2" role="group" aria-label="Max LLM attempts">
                {[1, 2, 3, 4, 5].map((num) => {
                  const selected = maxAttempts === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      disabled={isUploading}
                      onClick={() => setMaxAttempts(num)}
                      aria-pressed={selected}
                      className={[
                        'h-11 font-mono font-bold text-sm nb-border-2 cursor-pointer transition-all',
                        selected
                          ? 'bg-nb-yellow text-nb-ink nb-shadow-sm -translate-x-0.5 -translate-y-0.5'
                          : 'bg-nb-surface-muted text-nb-text hover:bg-nb-surface',
                        isUploading ? 'opacity-50 cursor-not-allowed' : '',
                      ].join(' ')}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary & Sample CTAs */}
            <div className="space-y-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                disabled={stagedFiles.length === 0 || isUploading}
                leftIcon={<Play className="w-4 h-4 fill-current" aria-hidden="true" />}
                onClick={() => onRunReview(stagedFiles, maxAttempts)}
              >
                {isUploading ? 'ANALYZING & PATCHING...' : `RUN REVIEW (${stagedFiles.length})`}
              </Button>

              <Button
                variant="surface"
                size="md"
                className="w-full"
                disabled={isUploading}
                leftIcon={<Sparkles className="w-4 h-4" aria-hidden="true" />}
                onClick={handleLoadSample}
              >
                LOAD SAMPLE BUGGY SCRIPT
              </Button>
            </div>
          </Card>

          <Card variant="muted" shadow="sm" className="p-5 space-y-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-nb-text">
              VERIFICATION GUARANTEES
            </h4>
            <ul className="space-y-2.5 text-xs font-mono text-nb-text-muted">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0 text-nb-text mt-0.5" strokeWidth={2.5} aria-hidden="true" />
                <span>Static checks run with real Flake8 &amp; Mypy binaries inside a temporary sandbox.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 shrink-0 text-nb-text mt-0.5" strokeWidth={2.5} aria-hidden="true" />
                <span>Patches are only accepted if Flake8 issue count strictly decreases; otherwise auto-rolled back.</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};
