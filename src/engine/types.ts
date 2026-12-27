export type GameScreen = 'menu' | 'playing' | 'ending';

export type WorkspaceTab =
  | 'workstation'
  | 'scene'
  | 'desk'
  | 'board'
  | 'browser'
  | 'audio';

export type TypingSpeed = 'realistic' | 'fast' | 'instant';

export type MusicMood =
  | 'menu'
  | 'investigation'
  | 'boathouse'
  | 'vault8'
  | 'flashback'
  | 'tension'
  | 'epilogue';

export type EndingId = 'true_light' | 'ashes_vault8' | 'black_rose';

export interface CharacterProfile {
  id: string;
  name: string;
  handle?: string;
  role: string;
  phone?: string;
  accentColor: string;
  initials: string;
  portraitFile: string; // Drop-in path: ./assets/images/portraits/<id>.jpg
  bio: string;
  statusTag: string;
  voicePersona: string;
}

export interface ChatChoice {
  id: string;
  label: string;
  tone?: 'calm' | 'sharp' | 'empathetic' | 'confront';
  nextNodeId: string;
  setFlags?: Record<string, boolean | string | number>;
  trustDelta?: Record<string, number>;
}

export interface EvidenceConfrontation {
  prompt: string;
  expectedEvidenceId: string;
  wrongHint: string;
  successNodeId: string;
  setFlags?: Record<string, boolean | string | number>;
}

export interface ChatMessageItem {
  id: string;
  sender: string; // character id or 'adam' or 'system'
  text: string;
  timestamp: string;
  image?: string;
  audioClipId?: string;
  audioCaption?: string;
  delayMs?: number;
}

export interface ChatNode {
  id: string;
  messages: ChatMessageItem[];
  choices?: ChatChoice[];
  confrontation?: EvidenceConfrontation;
  unlockEvidence?: string[];
  unlockFlags?: Record<string, boolean | string | number>;
  triggerNotification?: {
    title: string;
    body: string;
    tab?: WorkspaceTab;
  };
  nextAutoNodeId?: string;
}

export interface ChatThreadConfig {
  id: string;
  phone: 'adam' | 'zoey';
  contactId: string;
  title: string;
  subtitle: string;
  unlockedByFlag?: string;
  initialMessages: ChatMessageItem[];
  nodes: Record<string, ChatNode>;
  startNodeId?: string;
  actTriggers?: Array<{
    requiredFlag: string;
    nodeId: string;
  }>;
}

export interface EvidenceItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'physical' | 'forensic' | 'digital' | 'document' | 'photo';
  actFound: number;
  image?: string;
  summary: string;
  details: string[];
  uvSecret?: string; // Hidden clue revealed under UV lamp on Adam's Desk!
  pinPosition: { x: number; y: number }; // Default position on Red-String Corkboard
  unlockedByDefault?: boolean;
}

export interface BoardConnection {
  id: string;
  fromId: string;
  toId: string;
  act: number;
  deductionTitle: string;
  deductionText: string;
  unlockFlag: string;
  unlockEvidence?: string[];
}

export interface AudioRecording {
  id: string;
  title: string;
  callerId: string;
  dateLabel: string;
  durationSec: number;
  voiceFile: string; // Drop-in Gemini 3.8 Flash TTS file: ./assets/audio/voices/<id>.mp3
  unlockedByFlag?: string;
  waveformSeed: number;
  hasHiddenFrequency?: {
    targetHz: number; // 0..100 slider position
    tolerance: number;
    hiddenLabel: string;
    hiddenTranscript: string;
    unlockFlag: string;
    unlockEvidence?: string;
  };
  transcript: Array<{
    time: string;
    speaker: string;
    line: string;
    stageDirection?: string;
  }>;
}

export interface SceneHotspot {
  id: string;
  x: number; // percentage 0..100
  y: number;
  label: string;
  description: string;
  detailText: string;
  unlockEvidence?: string;
  unlockFlag?: string;
  requiresFlashlight?: boolean;
}

export interface InteractiveScene {
  id: string;
  act: number;
  title: string;
  location: string;
  timestamp: string;
  image: string;
  mood: MusicMood;
  flashlightMode?: boolean;
  unlockedByFlag?: string;
  introNarrative: string[];
  hotspots: SceneHotspot[];
  completionFlag: string;
  completionText: string;
}

export interface ObjectiveDef {
  id: string;
  act: number;
  title: string;
  description: string;
  targetTab: WorkspaceTab;
  completedWhenFlag: string;
  hints: [string, string, string]; // 3-tier hint system!
}

export interface GameNotification {
  id: string;
  title: string;
  body: string;
  tab?: WorkspaceTab;
  createdAt: number;
}

export interface SaveSlotPayload {
  slotId: string;
  savedAt: string;
  act: number;
  actTitle: string;
  objectiveTitle: string;
  state: SerializedGameState;
}

export interface SerializedGameState {
  currentAct: number;
  flags: Record<string, boolean | string | number>;
  trust: Record<string, number>;
  unlockedEvidence: string[];
  inspectedUvIds: string[];
  solvedConnections: string[];
  solvedAudioClues: string[];
  inspectedHotspots: string[];
  chatLogs: Record<string, ChatMessageItem[]>;
  activeChatNodes: Record<string, string | null>;
  visitedNodes: string[];
  unreadThreads: string[];
  unlockedEndings: EndingId[];
  activeEnding: EndingId | null;
  playtimeSeconds: number;
}

declare global {
  interface Window {
    elmwoodDesktop?: {
      isDesktop: boolean;
      saveSlot: (slotId: string, payload: SaveSlotPayload) => Promise<{ ok: boolean; error?: string }>;
      loadSlot: (slotId: string) => Promise<{ ok: boolean; data: SaveSlotPayload | null }>;
      listSlots: () => Promise<{ ok: boolean; slots: Record<string, SaveSlotPayload> }>;
      toggleFullscreen: () => Promise<boolean>;
      quit: () => Promise<void>;
    };
  }
}
