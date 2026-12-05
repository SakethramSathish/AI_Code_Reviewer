export interface Flake8Issue {
  path: string;
  line: number;
  col: number;
  code: string;
  message: string;
}

export interface MypyIssue {
  path: string;
  line: number;
  type: string;
  message: string;
}

export interface StaticReport {
  flake8: {
    tool: string;
    issues: Flake8Issue[];
    raw: string;
    returncode: number;
  };
  mypy: {
    tool: string;
    issues: MypyIssue[];
    raw: string;
    returncode: number;
  };
}

export interface LLMIssue {
  line?: number | string;
  severity?: string;
  message: string;
}

export interface LLMJson {
  summary?: string;
  issues?: LLMIssue[];
  patch?: string | null;
  verification?: string;
}

export interface LLMResponse {
  raw?: string;
  json?: LLMJson | null;
  parse_error?: string;
  error?: string;
}

export interface FileResult {
  path: string;
  before: StaticReport;
  after: StaticReport | null;
  diff: string | null;
  patched: boolean;
  llm_responses: LLMResponse[];
  attempts: number;
  original_content?: string | null;
  patched_content: string | null;
}

export interface ReviewResult {
  final_status: string;
  attempts: number;
  metrics: { files: number };
  files: FileResult[];
}
