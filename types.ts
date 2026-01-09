export interface HashtagStrategy {
  popular: string[];
  niche: string[];
  specific: string[];
}

export interface CommentStrategy {
  type: 'hater' | 'fan' | 'question';
  comment: string;
  reply: string;
}

export interface AnalysisResult {
  videoAnalysis: string;
  viralHook: string;
  captions: string[];
  hashtags: HashtagStrategy;
  targetAudience: string;
  musicRecommendations: string[];
  simulatedComments: CommentStrategy[];
  storyStrategy: string;
  coverArtDescription: string;
}

export enum AnalysisState {
  IDLE,
  ANALYZING,
  COMPLETE,
  ERROR
}