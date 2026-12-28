export type GameScreen = 'menu' | 'playing' | 'ending' | 'dlc_cama';

export type ActiveView =
  | 'prologue'
  | 'desk_hub'
  | 'adam_phone'
  | 'zoey_phone'
  | 'scene'
  | 'evidence'
  | 'board'
  | 'browser'
  | 'audio';

export type PrologueChoice = 'trust_lily' | 'cautious_lily';

/**
 * Legacy-compatible view target union so existing data files (storyActs.ts, chatsData.ts)
 * and new ActiveView callers both typecheck cleanly. Legacy keys ('workstation', 'phones', 'desk')
 * are normalized automatically by store.setActiveView().
 */
export type WorkspaceTab = ActiveView | 'workstation' | 'phones' | 'desk';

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

export interface AudioVolumes {
  master: number;
  music: number;
  sfx: number;
  voice: number;
}

export interface CharacterProfile {
  id: string;
  name: string;
  handle?: string;
  role: string;
  phone?: string;
  accentColor: string;
  initials: string;
  portraitFile: string;
  bio: string;
  statusTag: string;
  voicePersona: string;
  revealedBio?: { flag: string; bio: string; statusTag: string; displayName?: string };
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
  sender: string;
  text: string;
  timestamp: string;
  image?: string;
  attachmentImage?: string;
  attachmentTitle?: string;
  attachmentId?: string;
  audioClipId?: string;
  audioCaption?: string;
  delayMs?: number;
}

export type ChatMessage = ChatMessageItem;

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
  journalEntry?: {
    title: string;
    detail: string;
    tag: 'lead' | 'confession' | 'identity' | 'clue';
  };
  nextAutoNodeId?: string;
}

export interface ChatThreadConfig {
  id: string;
  phone: 'adam' | 'zoey';
  contactId: string;
  title: string;
  subtitle: string;
  dynamicTitle?: {
    flag: string;
    title: string;
    subtitle: string;
  };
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
  uvSecret?: string;
  uvHotspot?: { x: number; y: number; label: string };
  pinPosition: { x: number; y: number };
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
  voiceFile: string;
  unlockedByFlag?: string;
  waveformSeed: number;
  hasHiddenFrequency?: {
    targetHz: number;
    tolerance: number;
    hiddenLabel: string;
    hiddenTranscript: string;
    unlockFlag: string;
    unlockEvidence?: string;
  };
  transcript: Array<{
    time: string;
    seconds: number;
    speaker: string;
    line: string;
    stageDirection?: string;
  }>;
}

export interface SceneHotspot {
  id: string;
  x: number;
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
  lockedHint?: string;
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
  hints: [string, string, string];
}

export interface GameNotification {
  id: string;
  title: string;
  body: string;
  tab?: WorkspaceTab;
  createdAt: number;
}

export interface CaseJournalEntry {
  id: string;
  act: number;
  timestamp: string;
  title: string;
  detail: string;
  tag: 'lead' | 'confession' | 'identity' | 'clue';
}

export interface IncomingCallEvent {
  recordingId: string;
  callerId: string;
  callerName: string;
  subtitle: string;
}

export interface ZoeyPhotoItem {
  id: string;
  title: string;
  date: string;
  location: string;
  image: string;
  camera: string;
  gps: string;
  exifNote: string;
  clueHighlight: string;
}

export interface ZoeyNoteItem {
  id: string;
  title: string;
  date: string;
  body: string[];
  pinned?: boolean;
}

export interface SaveSlotPayload {
  saveVersion?: number;
  slotId: string;
  savedAt: string;
  act: number;
  actTitle: string;
  objectiveTitle: string;
  state: SerializedGameState;
}

export interface SerializedGameState {
  saveVersion?: number;
  prologueCompleted?: boolean;
  phoneCompareMode?: boolean;
  currentAct: number;
  flags: Record<string, boolean | string | number>;
  trust: Record<string, number>;
  unlockedEvidence: string[];
  inspectedUvIds: string[];
  solvedConnections: string[];
  solvedAudioClues: string[];
  heardCalls: string[];
  inspectedHotspots: string[];
  inspectedZoeyPhotos: string[];
  boardPositions: Record<string, { x: number; y: number }>;
  caseJournal: CaseJournalEntry[];
  seenActs: number[];
  chatLogs: Record<string, ChatMessageItem[]>;
  activeChatNodes: Record<string, string | null>;
  visitedNodes: string[];
  unreadThreads: string[];
  unlockedThreads: string[];
  unlockedEndings: EndingId[];
  activeEnding: EndingId | null;
  playtimeSeconds: number;
  dlcCompleted?: boolean;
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
