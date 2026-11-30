export interface SourceChunk {
  id: string;
  sourceUrl: string;
  sourceTitle: string;
  content: string;
  contentHash: string;
  characterCount: number;
}

export interface GroundedLesson {
  id: string;
  title: string;
  sourceUrl: string;
  sourceDomain: string;
  chunks: SourceChunk[];
  keyTopics: string[];
  lastFetchedAt: string;
  isStale?: boolean;
}

export interface ClaimVerification {
  claim: string;
  supported: boolean;
  confidence: number; // 0 to 1
  reasoning: string;
  sources: string[];
}

export interface VerificationBadgeData {
  totalClaimsChecked: number;
  supportedCount: number;
  unsupportedCount: number;
  sourcesCount: number;
  badgeLabel: string;
  claims: ClaimVerification[];
}

export interface OlostepTelemetryEvent {
  id: string;
  timestamp: string;
  endpoint: 'scrapes' | 'searches' | 'maps' | 'crawls' | 'answers' | 'batches' | 'schedules';
  input: string;
  status: 'SUCCESS' | 'ERROR' | 'CACHED' | 'RATE_LIMITED';
  latencyMs: number;
  creditsUsed: number;
  sourceLinks: { url: string; title?: string }[];
  errorMessage?: string;
}

export interface GroundedRetestQuestion {
  id: string;
  concept: string;
  question_text: string;
  options: {
    id: string;
    text: string;
    misconception_id: string | null;
  }[];
  correct_answer: string;
  solution_steps: string;
  source_url: string;
  supporting_passage: string;
}
