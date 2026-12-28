import { create } from 'zustand';
import {
  ActiveView,
  AudioVolumes,
  CaseJournalEntry,
  ChatChoice,
  ChatMessageItem,
  EndingId,
  GameNotification,
  GameScreen,
  IncomingCallEvent,
  PrologueChoice,
  SaveSlotPayload,
  SerializedGameState,
  TypingSpeed,
  WorkspaceTab,
} from './types';
import { CHAT_THREADS } from '../data/chatsData';
import { BOARD_CONNECTIONS, EVIDENCE_ITEMS } from '../data/evidenceData';
import { ACT_TITLES, OBJECTIVES } from '../data/storyActs';
import { INTERACTIVE_SCENES } from '../data/scenesData';
import { audioEngine } from './audioEngine';

export const SAVE_SCHEMA_VERSION = 2;

const LOCAL_STORAGE_PREFIX = 'elmwood_ep4_slot_';
const DLC_COMPLETED_KEY = 'elmwood_ep4_dlc_completed';

function readDlcCompletedFlag(): boolean {
  try {
    return localStorage.getItem(DLC_COMPLETED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeDlcCompletedFlag(completed: boolean): void {
  try {
    localStorage.setItem(DLC_COMPLETED_KEY, completed ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

const VALID_ACTIVE_VIEWS = new Set<ActiveView>([
  'prologue',
  'desk_hub',
  'adam_phone',
  'zoey_phone',
  'scene',
  'evidence',
  'board',
  'browser',
  'audio',
]);

export function normalizeActiveView(view: ActiveView | WorkspaceTab): ActiveView {
  if (view === 'phones' || view === 'workstation') return 'adam_phone';
  if (view === 'desk') return 'evidence';
  if (VALID_ACTIVE_VIEWS.has(view as ActiveView)) return view as ActiveView;
  return 'desk_hub';
}

function isCompatibleSavePayload(payload: unknown): payload is SaveSlotPayload {
  if (!payload || typeof payload !== 'object') return false;
  const p = payload as Partial<SaveSlotPayload>;
  const version = p.saveVersion ?? p.state?.saveVersion;
  return (
    version === SAVE_SCHEMA_VERSION &&
    Boolean(p.state) &&
    typeof p.state === 'object' &&
    typeof p.state.currentAct === 'number'
  );
}

function readLocalSlotValidated(slotId: string): SaveSlotPayload | null {
  const key = `${LOCAL_STORAGE_PREFIX}${slotId}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isCompatibleSavePayload(parsed)) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
    return null;
  }
}

// Active delivery timers tracked globally so startNewGame / loadFromSlot cancel them cleanly!
const activeTimeouts = new Set<number>();

function scheduleTimeout(fn: () => void, ms: number) {
  const id = window.setTimeout(() => {
    activeTimeouts.delete(id);
    fn();
  }, ms);
  activeTimeouts.add(id);
  return id;
}

function clearAllTimeouts() {
  activeTimeouts.forEach((id) => window.clearTimeout(id));
  activeTimeouts.clear();
}

function defaultBoardPositions(): Record<string, { x: number; y: number }> {
  const pos: Record<string, { x: number; y: number }> = {};
  for (const e of EVIDENCE_ITEMS) {
    pos[e.id] = { ...e.pinPosition };
  }
  return pos;
}

function buildInitialSerializedState(): SerializedGameState {
  const chatLogs: Record<string, ChatMessageItem[]> = {};
  const activeChatNodes: Record<string, string | null> = {};
  const unreadThreads: string[] = [];
  const unlockedThreads: string[] = [];

  for (const thread of CHAT_THREADS) {
    chatLogs[thread.id] = [...thread.initialMessages];
    activeChatNodes[thread.id] = thread.startNodeId ?? null;
    if (!thread.unlockedByFlag) {
      unlockedThreads.push(thread.id);
    }
    if (thread.id === 'chat_lily' || thread.id === 'chat_unknown_brian') {
      unreadThreads.push(thread.id);
    }
  }

  return {
    saveVersion: SAVE_SCHEMA_VERSION,
    prologueCompleted: false,
    phoneCompareMode: false,
    currentAct: 1,
    flags: {},
    trust: { lily: 0, damon: 0, rajan: 0, amanda: 0 },
    unlockedEvidence: EVIDENCE_ITEMS.filter((e) => e.unlockedByDefault).map((e) => e.id),
    inspectedUvIds: [],
    solvedConnections: [],
    solvedAudioClues: [],
    heardCalls: [],
    inspectedHotspots: [],
    inspectedZoeyPhotos: [],
    boardPositions: defaultBoardPositions(),
    caseJournal: [
      {
        id: 'j_init',
        act: 1,
        timestamp: '11:48 PM',
        title: 'Arrived at Kyle’s Estate Gates',
        detail:
          'Max’s GPS tracker led straight to Kyle’s hillside mansion. Lily stepped out of the rain-soaked pines claiming she knows what Kyle’s circle did to Zoey.',
        tag: 'lead',
      },
    ],
    seenActs: [],
    chatLogs,
    activeChatNodes,
    visitedNodes: [],
    unreadThreads,
    unlockedThreads,
    unlockedEndings: [],
    activeEnding: null,
    playtimeSeconds: 0,
    dlcCompleted: readDlcCompletedFlag(),
  };
}

export interface GameStore extends SerializedGameState {
  saveVersion: number;
  prologueCompleted: boolean;
  phoneCompareMode: boolean;
  dlcCompleted: boolean;
  screen: GameScreen;
  activeView: ActiveView;
  /** Legacy mirror of activeView for backward compatibility */
  activeTab: WorkspaceTab;
  activeSceneId: string;
  selectedAdamThread: string;
  selectedZoeyThread: string;
  typingThreads: string[];
  notifications: GameNotification[];
  hintTierRevealed: Record<string, number>;
  showRecap: boolean;
  showConfrontationModal: boolean;
  showDossierModal: boolean;
  dossierFocusCharId: string | null;
  showSaveModal: boolean;
  showNotebookDrawer: boolean;
  activeActBanner: number | null;
  activeIncomingCall: IncomingCallEvent | null;
  activeAudioLabClipId: string;
  typingSpeed: TypingSpeed;
  rainEnabled: boolean;
  subtitlesEnabled: boolean;
  muted: boolean;
  volumes: AudioVolumes;
  saveSlots: Record<string, SaveSlotPayload>;

  // Navigation & UI
  setScreen: (screen: GameScreen) => void;
  setActiveView: (view: ActiveView | WorkspaceTab) => void;
  /** Legacy alias for setActiveView */
  setActiveTab: (tab: WorkspaceTab) => void;
  returnToDesk: () => void;
  togglePhoneCompareMode: (force?: boolean) => void;
  completePrologue: (choice?: PrologueChoice) => void;
  setActiveSceneId: (sceneId: string) => void;
  setShowRecap: (open: boolean) => void;
  setShowConfrontationModal: (open: boolean) => void;
  openDossier: (charId?: string | null) => void;
  closeDossier: () => void;
  setShowSaveModal: (open: boolean) => void;
  setShowNotebookDrawer: (open: boolean) => void;
  dismissActBanner: () => void;
  dismissIncomingCall: () => void;
  acceptIncomingCall: (recordingId: string) => void;
  setActiveAudioLabClipId: (clipId: string) => void;
  setTypingSpeed: (speed: TypingSpeed) => void;
  setRainEnabled: (enabled: boolean) => void;
  setSubtitlesEnabled: (enabled: boolean) => void;
  setVolume: (channel: keyof AudioVolumes, value: number) => void;
  toggleMute: () => void;

  // Game Lifecycle & Saves
  startNewGame: () => void;
  hasAutosave: () => boolean;
  loadAutosave: () => Promise<boolean>;
  loadSlot: (slotId: string) => Promise<boolean>;
  loadFromSlot: (slotId: string) => Promise<boolean>;
  saveToSlot: (slotId: string) => Promise<void>;
  refreshSaveSlots: () => Promise<void>;
  tickPlaytime: () => void;

  // Gameplay Actions
  selectThread: (phone: 'adam' | 'zoey', threadId: string) => void;
  chooseChatOption: (threadId: string, choice: ChatChoice) => void;
  presentEvidenceInChat: (threadId: string, evidenceId: string) => { ok: boolean; message: string };
  unlockEvidence: (evidenceId: string) => void;
  markUvInspected: (evidenceId: string) => void;
  markCallHeard: (recordingId: string) => void;
  markZoeyPhotoInspected: (photoId: string) => void;
  setBoardPosition: (evidenceId: string, pos: { x: number; y: number }) => void;
  addJournalEntry: (entry: Omit<CaseJournalEntry, 'id' | 'act' | 'timestamp'>) => void;
  inspectSceneHotspot: (sceneId: string, hotspotId: string) => void;
  tryBoardConnection: (idA: string, idB: string) => { ok: boolean; title: string; text: string };
  solveAudioFrequency: (recordingId: string, flag: string, unlockEvidence?: string) => void;
  setFlag: (key: string, value: boolean | string | number) => void;
  revealNextHint: (objectiveId: string) => void;
  dismissNotification: (id: string) => void;
  pushNotification: (title: string, body: string, tab?: WorkspaceTab) => void;
  triggerEnding: (endingId: EndingId) => void;
  getCurrentObjective: () => (typeof OBJECTIVES)[number];

  // Bonus Cama DLC Actions
  enterDlcCama: () => void;
  exitDlcCama: () => void;
  markDlcCompleted: () => void;
}

function computeActFromFlags(flags: Record<string, boolean | string | number>): number {
  if (flags.deduced_harbor_location) return 4;
  if (flags.deduced_unknown_is_brian) return 3;
  if (flags.act2_started || flags.kyle_confessed) return 2;
  return 1;
}

export const useGameStore = create<GameStore>((set, get) => {
  const initial = buildInitialSerializedState();

  const applyNodeEntry = (threadId: string, nodeId: string) => {
    const thread = CHAT_THREADS.find((t) => t.id === threadId);
    if (!thread) return;
    const node = thread.nodes[nodeId];
    if (!node) return;

    const st = get();
    if (st.visitedNodes.includes(`${threadId}:${nodeId}`)) return;

    const speedDelay =
      st.typingSpeed === 'instant' ? 35 : st.typingSpeed === 'fast' ? 220 : 580;

    set((s) => ({
      typingThreads: s.typingThreads.includes(threadId)
        ? s.typingThreads
        : [...s.typingThreads, threadId],
      visitedNodes: [...s.visitedNodes, `${threadId}:${nodeId}`],
      activeChatNodes: { ...s.activeChatNodes, [threadId]: nodeId },
    }));

    node.messages.forEach((msg, idx) => {
      const wait = idx === 0 && msg.sender === 'adam' ? 50 : speedDelay * (idx + 1);
      scheduleTimeout(() => {
        const linkedEvidence = msg.attachmentId
          ? EVIDENCE_ITEMS.find((e) => e.id === msg.attachmentId)
          : undefined;
        const resolvedMsg: ChatMessageItem = linkedEvidence
          ? {
              ...msg,
              image: linkedEvidence.image ?? msg.image,
              attachmentImage: linkedEvidence.image ?? msg.attachmentImage ?? msg.image,
              attachmentTitle: msg.attachmentTitle ?? linkedEvidence.title,
              attachmentId: linkedEvidence.id,
            }
          : msg;

        set((s) => {
          const existing = s.chatLogs[threadId] || [];
          if (existing.some((m) => m.id === resolvedMsg.id)) return s;
          audioEngine.playSfx(resolvedMsg.sender === 'adam' ? 'message_out' : 'message_in');
          const nextLogs = { ...s.chatLogs, [threadId]: [...existing, resolvedMsg] };
          const isLast = idx === node.messages.length - 1;
          return {
            chatLogs: nextLogs,
            typingThreads: isLast
              ? s.typingThreads.filter((id) => id !== threadId)
              : s.typingThreads,
          };
        });

        if (idx === node.messages.length - 1) {
          if (node.unlockEvidence) {
            node.unlockEvidence.forEach((eid) => get().unlockEvidence(eid));
          }
          if (node.journalEntry) {
            get().addJournalEntry(node.journalEntry);
          }
          if (node.unlockFlags) {
            Object.entries(node.unlockFlags).forEach(([k, v]) => get().setFlag(k, v));
          }
          if (node.triggerNotification) {
            get().pushNotification(
              node.triggerNotification.title,
              node.triggerNotification.body,
              node.triggerNotification.tab
            );
          }
          get().saveToSlot('autosave');
        }
      }, wait);
    });
  };

  const isActivelyViewingThread = (s: GameStore, threadId: string): boolean => {
    if (s.screen !== 'playing') return false;
    if (s.activeView === 'adam_phone' && s.selectedAdamThread === threadId) return true;
    if (s.activeView === 'zoey_phone' && s.selectedZoeyThread === threadId) return true;
    if (
      s.phoneCompareMode &&
      (s.activeView === 'adam_phone' || s.activeView === 'zoey_phone') &&
      (s.selectedAdamThread === threadId || s.selectedZoeyThread === threadId)
    ) {
      return true;
    }
    return false;
  };

  const evaluateActTriggers = () => {
    const state = get();

    // 1. Check newly unlocked threads and mark them unread automatically (unless already viewing)!
    for (const thread of CHAT_THREADS) {
      if (
        thread.unlockedByFlag &&
        state.flags[thread.unlockedByFlag] &&
        !state.unlockedThreads.includes(thread.id)
      ) {
        set((s) => ({
          unlockedThreads: [...s.unlockedThreads, thread.id],
          unreadThreads:
            s.unreadThreads.includes(thread.id) || isActivelyViewingThread(s, thread.id)
              ? s.unreadThreads
              : [...s.unreadThreads, thread.id],
        }));
      }
    }

    // 2. Fire actTriggers WITHOUT clobbering any unresolved choice/confrontation node
    for (const thread of CHAT_THREADS) {
      if (!thread.actTriggers) continue;
      const curNodeId = get().activeChatNodes[thread.id];
      const curNode = curNodeId ? thread.nodes[curNodeId] : null;
      const hasUnresolvedInteraction = Boolean(
        curNode && (curNode.choices?.length || curNode.confrontation)
      );
      if (hasUnresolvedInteraction) continue;

      for (const trig of thread.actTriggers) {
        const key = `${thread.id}:${trig.nodeId}`;
        if (get().flags[trig.requiredFlag] && !get().visitedNodes.includes(key)) {
          set((s) => ({
            unreadThreads:
              s.unreadThreads.includes(thread.id) || isActivelyViewingThread(s, thread.id)
                ? s.unreadThreads
                : [...s.unreadThreads, thread.id],
          }));
          applyNodeEntry(thread.id, trig.nodeId);
          break;
        }
      }
    }
  };

  return {
    ...initial,
    saveVersion: SAVE_SCHEMA_VERSION,
    prologueCompleted: false,
    phoneCompareMode: false,
    dlcCompleted: Boolean(initial.dlcCompleted),
    screen: 'menu',
    activeView: 'desk_hub',
    activeTab: 'desk_hub',
    activeSceneId: 'scene_boathouse',
    selectedAdamThread: 'chat_lily',
    selectedZoeyThread: 'zoey_chat_damon',
    typingThreads: [],
    notifications: [],
    hintTierRevealed: {},
    showRecap: false,
    showConfrontationModal: false,
    showDossierModal: false,
    dossierFocusCharId: null,
    showSaveModal: false,
    showNotebookDrawer: false,
    activeActBanner: null,
    activeIncomingCall: null,
    activeAudioLabClipId: 'call_max_arrival',
    typingSpeed: 'fast',
    rainEnabled: true,
    subtitlesEnabled: true,
    muted: false,
    volumes: audioEngine.getVolumes(),
    saveSlots: {},

    setScreen: (screen) => {
      audioEngine.unlock();
      if (screen !== 'dlc_cama') {
        audioEngine.setCatPurr(false);
      }
      if (screen === 'menu') {
        audioEngine.stopVoice();
        audioEngine.stopRingtone();
        audioEngine.setMood('menu');
      }
      if (screen === 'playing') {
        audioEngine.setMood('investigation');
        audioEngine.setRainAudio(get().rainEnabled);
      }
      if (screen === 'ending') audioEngine.setMood('epilogue');
      if (screen === 'dlc_cama') {
        audioEngine.stopVoice();
        audioEngine.stopRingtone();
        audioEngine.setMood('investigation');
        audioEngine.setRainAudio(get().rainEnabled);
      }
      set((s) => ({
        screen,
        showNotebookDrawer: false,
        activeEnding: screen === 'playing' ? null : s.activeEnding,
      }));
    },

    setActiveView: (rawView) => {
      const view = normalizeActiveView(rawView);
      audioEngine.unlock();
      if (view !== 'prologue') {
        audioEngine.playSfx('click');
      }
      if (view === 'browser') {
        audioEngine.setMood('vault8');
      } else if (view === 'scene') {
        const sc = INTERACTIVE_SCENES.find((x) => x.id === get().activeSceneId);
        audioEngine.setMood(sc?.mood ?? 'boathouse');
      } else {
        audioEngine.setMood('investigation');
      }
      set((s) => {
        const toClear = new Set<string>();
        if (view === 'adam_phone') {
          toClear.add(s.selectedAdamThread);
          if (s.phoneCompareMode) toClear.add(s.selectedZoeyThread);
        } else if (view === 'zoey_phone') {
          toClear.add(s.selectedZoeyThread);
          if (s.phoneCompareMode) toClear.add(s.selectedAdamThread);
        }
        return {
          activeView: view,
          activeTab: view,
          showNotebookDrawer: false,
          unreadThreads:
            toClear.size > 0
              ? s.unreadThreads.filter((id) => !toClear.has(id))
              : s.unreadThreads,
        };
      });
    },

    setActiveTab: (tab) => {
      get().setActiveView(tab);
    },

    returnToDesk: () => {
      audioEngine.unlock();
      audioEngine.playSfx('click');
      audioEngine.setMood('investigation');
      set({ activeView: 'desk_hub', activeTab: 'desk_hub', showNotebookDrawer: false });
    },

    togglePhoneCompareMode: (force) => {
      audioEngine.playSfx('click');
      set((s) => {
        const nextCompare = typeof force === 'boolean' ? force : !s.phoneCompareMode;
        const onPhone = s.activeView === 'adam_phone' || s.activeView === 'zoey_phone';
        return {
          phoneCompareMode: nextCompare,
          unreadThreads:
            nextCompare && onPhone
              ? s.unreadThreads.filter(
                  (id) => id !== s.selectedAdamThread && id !== s.selectedZoeyThread
                )
              : s.unreadThreads,
        };
      });
    },

    completePrologue: (choice) => {
      const st = get();
      audioEngine.unlock();
      audioEngine.stopVoice();
      audioEngine.stopRingtone();
      audioEngine.setMood('investigation');
      audioEngine.setRainAudio(st.rainEnabled);

      if (st.prologueCompleted) {
        set({ activeView: 'desk_hub', activeTab: 'desk_hub', showNotebookDrawer: false });
        return;
      }

      const trustBoost = choice === 'trust_lily' ? 1 : 0;
      const shouldShowAct1 = !st.seenActs.includes(1);

      if (shouldShowAct1) {
        audioEngine.playSfx('act_sting');
      }

      set((s) => ({
        prologueCompleted: true,
        activeView: 'desk_hub',
        activeTab: 'desk_hub',
        showNotebookDrawer: false,
        trust: trustBoost
          ? { ...s.trust, lily: (s.trust.lily || 0) + trustBoost }
          : s.trust,
        activeActBanner: shouldShowAct1 ? 1 : s.activeActBanner,
        seenActs: shouldShowAct1 ? [...s.seenActs, 1] : s.seenActs,
      }));

      if (choice === 'trust_lily') {
        get().addJournalEntry({
          title: 'Estate Gate: Heard Lily Out',
          detail:
            'In the rain outside Kyle’s gates, you lowered your guard and agreed to hear what Lily followed down to the boathouse.',
          tag: 'lead',
        });
      } else if (choice === 'cautious_lily') {
        get().addJournalEntry({
          title: 'Estate Gate: Kept Your Distance',
          detail:
            'You kept your guard up when Lily stepped from the pines outside Kyle’s estate—waiting to see proof before trusting anyone in Riverstone.',
          tag: 'lead',
        });
      }

      scheduleTimeout(() => {
        if (!get().visitedNodes.includes('chat_lily:lily_act1_start')) {
          applyNodeEntry('chat_lily', 'lily_act1_start');
        }
      }, 650);

      get().saveToSlot('autosave');
    },

    setActiveSceneId: (sceneId) => {
      const sc = INTERACTIVE_SCENES.find((x) => x.id === sceneId);
      if (sc) audioEngine.setMood(sc.mood);
      set({ activeSceneId: sceneId });
    },

    setShowRecap: (open) => set({ showRecap: open }),
    setShowConfrontationModal: (open) => set({ showConfrontationModal: open }),

    openDossier: (charId = null) => {
      audioEngine.playSfx('click');
      set({ showDossierModal: true, dossierFocusCharId: charId, showNotebookDrawer: false });
    },
    closeDossier: () => set({ showDossierModal: false }),

    setShowSaveModal: (open) => {
      if (open) get().refreshSaveSlots();
      set({ showSaveModal: open, showNotebookDrawer: false });
    },

    setShowNotebookDrawer: (open) => {
      audioEngine.playSfx('click');
      set({ showNotebookDrawer: open });
    },

    dismissActBanner: () => set({ activeActBanner: null }),

    dismissIncomingCall: () => {
      audioEngine.stopRingtone();
      set({ activeIncomingCall: null });
    },

    acceptIncomingCall: (recordingId) => {
      audioEngine.stopRingtone();
      audioEngine.playSfx('call_connect');
      get().markCallHeard(recordingId);
      set({
        activeIncomingCall: null,
        activeAudioLabClipId: recordingId,
      });
    },

    setActiveAudioLabClipId: (clipId) => set({ activeAudioLabClipId: clipId }),
    setTypingSpeed: (typingSpeed) => set({ typingSpeed }),

    setRainEnabled: (rainEnabled) => {
      audioEngine.setRainAudio(rainEnabled);
      set({ rainEnabled });
    },

    setSubtitlesEnabled: (subtitlesEnabled) => set({ subtitlesEnabled }),

    setVolume: (channel, value) => {
      const clamped = Math.max(0, Math.min(1, value));
      audioEngine.setVolumes({ [channel]: clamped });
      set((s) => ({ volumes: { ...s.volumes, [channel]: clamped } }));
    },

    toggleMute: () => {
      const next = !get().muted;
      audioEngine.setMuted(next);
      set({ muted: next });
    },

    startNewGame: () => {
      clearAllTimeouts();
      audioEngine.setCatPurr(false);
      audioEngine.stopVoice();
      audioEngine.stopRingtone();
      audioEngine.unlock();
      audioEngine.setMood('investigation');
      audioEngine.setRainAudio(get().rainEnabled);

      const keepDlcDone = get().dlcCompleted || readDlcCompletedFlag();
      const fresh = buildInitialSerializedState();
      set({
        ...fresh,
        saveVersion: SAVE_SCHEMA_VERSION,
        prologueCompleted: false,
        phoneCompareMode: false,
        dlcCompleted: keepDlcDone,
        screen: 'playing',
        activeView: 'prologue',
        activeTab: 'prologue',
        activeSceneId: 'scene_boathouse',
        selectedAdamThread: 'chat_lily',
        selectedZoeyThread: 'zoey_chat_damon',
        typingThreads: [],
        notifications: [],
        hintTierRevealed: {},
        showConfrontationModal: false,
        showDossierModal: false,
        showSaveModal: false,
        showNotebookDrawer: false,
        activeActBanner: null,
        activeIncomingCall: null,
        activeAudioLabClipId: 'call_max_arrival',
      });
    },

    hasAutosave: () => {
      const cached = get().saveSlots.autosave;
      if (isCompatibleSavePayload(cached)) return true;
      if (window.elmwoodDesktop) return false;
      const local = readLocalSlotValidated('autosave');
      return Boolean(local);
    },

    saveToSlot: async (slotId) => {
      const s = get();
      const obj = s.getCurrentObjective();
      const serialized: SerializedGameState = {
        saveVersion: SAVE_SCHEMA_VERSION,
        prologueCompleted: s.prologueCompleted,
        phoneCompareMode: s.phoneCompareMode,
        currentAct: s.currentAct,
        flags: s.flags,
        trust: s.trust,
        unlockedEvidence: s.unlockedEvidence,
        inspectedUvIds: s.inspectedUvIds,
        solvedConnections: s.solvedConnections,
        solvedAudioClues: s.solvedAudioClues,
        heardCalls: s.heardCalls,
        inspectedHotspots: s.inspectedHotspots,
        inspectedZoeyPhotos: s.inspectedZoeyPhotos,
        boardPositions: s.boardPositions,
        caseJournal: s.caseJournal,
        seenActs: s.seenActs,
        chatLogs: s.chatLogs,
        activeChatNodes: s.activeChatNodes,
        visitedNodes: s.visitedNodes,
        unreadThreads: s.unreadThreads,
        unlockedThreads: s.unlockedThreads,
        unlockedEndings: s.unlockedEndings,
        activeEnding: s.activeEnding,
        playtimeSeconds: s.playtimeSeconds,
        dlcCompleted: s.dlcCompleted,
      };
      const payload: SaveSlotPayload = {
        saveVersion: SAVE_SCHEMA_VERSION,
        slotId,
        savedAt: new Date().toLocaleString(),
        act: s.currentAct,
        actTitle: ACT_TITLES[s.currentAct]?.title ?? 'Shadows of Riverstone',
        objectiveTitle: obj.title,
        state: serialized,
      };

      if (window.elmwoodDesktop) {
        await window.elmwoodDesktop.saveSlot(slotId, payload);
      } else {
        try {
          localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${slotId}`, JSON.stringify(payload));
        } catch {
          // ignore
        }
      }
      set((prev) => ({ saveSlots: { ...prev.saveSlots, [slotId]: payload } }));
    },

    loadFromSlot: async (slotId) => {
      clearAllTimeouts();
      audioEngine.setCatPurr(false);
      audioEngine.stopVoice();
      audioEngine.stopRingtone();
      audioEngine.unlock();

      let payload: SaveSlotPayload | null = null;
      if (window.elmwoodDesktop) {
        const res = await window.elmwoodDesktop.loadSlot(slotId);
        if (isCompatibleSavePayload(res.data)) {
          payload = res.data;
        }
      } else {
        payload = readLocalSlotValidated(slotId);
      }

      if (!payload) {
        set((prev) => {
          if (!prev.saveSlots[slotId]) return prev;
          const next = { ...prev.saveSlots };
          delete next[slotId];
          return { saveSlots: next };
        });
        return false;
      }

      const defaults = buildInitialSerializedState();
      const mergedDlcDone = Boolean(
        payload.state.dlcCompleted || get().dlcCompleted || readDlcCompletedFlag()
      );
      const merged: SerializedGameState = {
        ...defaults,
        ...payload.state,
        saveVersion: SAVE_SCHEMA_VERSION,
        dlcCompleted: mergedDlcDone,
        boardPositions: { ...defaults.boardPositions, ...(payload.state.boardPositions || {}) },
      };

      const prologueDone = payload.state.prologueCompleted ?? true;
      const targetView: ActiveView = merged.activeEnding
        ? 'desk_hub'
        : prologueDone
          ? 'desk_hub'
          : 'prologue';
      const restoredSceneId = merged.flags.deduced_harbor_location
        ? 'scene_harbor_pump'
        : merged.flags.vault8_terminal_cracked
          ? 'scene_ada_flashback'
          : 'scene_boathouse';

      audioEngine.setMood(merged.activeEnding ? 'epilogue' : 'investigation');
      audioEngine.setRainAudio(get().rainEnabled);
      set({
        ...merged,
        saveVersion: SAVE_SCHEMA_VERSION,
        prologueCompleted: prologueDone,
        phoneCompareMode: Boolean(merged.phoneCompareMode),
        dlcCompleted: mergedDlcDone,
        screen: merged.activeEnding ? 'ending' : 'playing',
        activeView: targetView,
        activeTab: targetView,
        activeSceneId: restoredSceneId,
        typingThreads: [],
        showConfrontationModal: false,
        showDossierModal: false,
        showSaveModal: false,
        showNotebookDrawer: false,
        activeActBanner: null,
        activeIncomingCall: null,
      });
      if (!merged.activeEnding && prologueDone) {
        evaluateActTriggers();
      }
      return true;
    },

    loadSlot: async (slotId) => {
      return get().loadFromSlot(slotId);
    },

    loadAutosave: async () => {
      return get().loadFromSlot('autosave');
    },

    refreshSaveSlots: async () => {
      if (window.elmwoodDesktop) {
        const res = await window.elmwoodDesktop.listSlots();
        if (res.ok) {
          const validSlots: Record<string, SaveSlotPayload> = {};
          Object.entries(res.slots || {}).forEach(([id, payload]) => {
            if (isCompatibleSavePayload(payload)) {
              validSlots[id] = payload;
            }
          });
          set({ saveSlots: validSlots });
        }
        return;
      }
      const slots: Record<string, SaveSlotPayload> = {};
      ['autosave', 'slot1', 'slot2', 'slot3'].forEach((id) => {
        const valid = readLocalSlotValidated(id);
        if (valid) {
          slots[id] = valid;
        }
      });
      set({ saveSlots: slots });
    },

    tickPlaytime: () => {
      if (get().screen === 'playing') {
        set((s) => ({ playtimeSeconds: s.playtimeSeconds + 1 }));
      }
    },

    selectThread: (phone, threadId) => {
      audioEngine.playSfx('click');
      set((s) => ({
        selectedAdamThread: phone === 'adam' ? threadId : s.selectedAdamThread,
        selectedZoeyThread: phone === 'zoey' ? threadId : s.selectedZoeyThread,
        unreadThreads: s.unreadThreads.filter((id) => id !== threadId),
      }));
      const thread = CHAT_THREADS.find((t) => t.id === threadId);
      if (thread?.startNodeId) {
        const visited = get().visitedNodes.includes(`${threadId}:${thread.startNodeId}`);
        if (!visited && (!thread.unlockedByFlag || get().flags[thread.unlockedByFlag])) {
          applyNodeEntry(threadId, thread.startNodeId);
        }
      }
    },

    chooseChatOption: (threadId, choice) => {
      audioEngine.playSfx('message_out');
      set((s) => ({
        unreadThreads: s.unreadThreads.filter((id) => id !== threadId),
      }));
      if (choice.trustDelta) {
        set((s) => {
          const nextTrust = { ...s.trust };
          Object.entries(choice.trustDelta!).forEach(([k, delta]) => {
            nextTrust[k] = (nextTrust[k] || 0) + delta;
          });
          return { trust: nextTrust };
        });
      }

      const thread = CHAT_THREADS.find((t) => t.id === threadId);
      const nextNode = thread?.nodes[choice.nextNodeId];
      if (nextNode && nextNode.messages[0]?.sender !== 'adam') {
        const existingMsgs = get().chatLogs[threadId] || [];
        const lastTs = existingMsgs[existingMsgs.length - 1]?.timestamp ?? '12:00 AM';
        const choiceMsgId = `choice_${threadId}_${choice.id}`;
        const outgoingChoiceMsg: ChatMessageItem = {
          id: choiceMsgId,
          sender: 'adam',
          text: choice.label,
          timestamp: lastTs,
        };
        set((s) => {
          const cur = s.chatLogs[threadId] || [];
          if (cur.some((m) => m.id === choiceMsgId)) return s;
          return {
            chatLogs: {
              ...s.chatLogs,
              [threadId]: [...cur, outgoingChoiceMsg],
            },
          };
        });
      }

      // Log choice-reactive Field Notebook observations reflecting Adam's approach
      const choiceJournalMap: Record<
        string,
        { title: string; detail: string; tag: 'lead' | 'confession' | 'identity' | 'clue' }
      > = {
        c_lily_trust: {
          title: 'Boathouse Approach: Backed Lily',
          detail:
            'You chose to move in beside Lily rather than interrogate her in the rain. Whatever Betty planted between them, Lily is risking her neck for Zoey tonight.',
          tag: 'lead',
        },
        c_lily_cautious: {
          title: 'Boathouse Approach: Tested Lily’s Story',
          detail:
            'You pressed Lily on how she beat you to Kyle’s gates. She held her ground—staking out the dock since ten—and pushed you to verify the boathouse yourself.',
          tag: 'lead',
        },
        c_kb_press_zoey: {
          title: 'Interrogation: Hammered Kyle & Betty’s Motive',
          detail:
            'You drove straight at the heart of December 23—calling out the party trap they staged to bury Noah Sawyer’s crash.',
          tag: 'confession',
        },
        c_kb_ask_after: {
          title: 'Interrogation: Pushed for Zoey’s Fate',
          detail:
            'With the alibi broken, you cut through the panic and demanded the one answer that matters: whether Kyle or Betty laid a hand on Zoey.',
          tag: 'confession',
        },
        c_raj_ally: {
          title: 'Alliance: Earned Rajan’s Full Trust',
          detail:
            'Instead of threatening charges over the proxy bounce, you acknowledged the risk Rajan took to protect Zoey. He opened Vault8’s final root gate without hesitation.',
          tag: 'identity',
        },
        c_raj_strict: {
          title: 'Leverage: Pressed Rajan for Vault8 Access',
          detail:
            'You kept the pressure on crossbar_36 until Rajan dropped the theatrics and handed over the vault8.com/rose root endpoint.',
          tag: 'identity',
        },
        c_ama_promise: {
          title: 'Amanda’s Call: Swore to Break Maxwell’s Hold',
          detail:
            'You told Amanda the silence ends tonight—no second bargain with Maxwell, no more ghosts at your kitchen table. She’s keeping Jim safe upstate until dawn.',
          tag: 'lead',
        },
        c_ama_protect: {
          title: 'Amanda’s Call: Prioritized Jim’s Safety First',
          detail:
            'You told Amanda to keep every door bolted until sunrise while you finish this with Maxwell yourself. She made you promise not to let Brian burn to ash either.',
          tag: 'lead',
        },
        c_dm_trust: {
          title: 'Damon Reeves: Shared the Truth About Brian',
          detail:
            'You laid your cards down and told Damon that Unknown is your former ADA partner, not your accomplice. Hearing the truth broke his distrust—he sent the full tunnel overlay.',
          tag: 'identity',
        },
        c_dm_firm: {
          title: 'Damon Reeves: Talked Him Off the Ledge',
          detail:
            'You told Damon straight that hobbling into Pier 4 on a fractured leg would get them both killed. He swallowed his pride and sent the stolen harbor map.',
          tag: 'identity',
        },
      };

      const mappedEntry = choiceJournalMap[choice.id];
      if (mappedEntry) {
        get().addJournalEntry(mappedEntry);
      }

      if (choice.setFlags) {
        Object.entries(choice.setFlags).forEach(([k, v]) => get().setFlag(k, v));
      }
      applyNodeEntry(threadId, choice.nextNodeId);
      // Re-evaluate queued triggers once a choice resolves
      scheduleTimeout(() => evaluateActTriggers(), 900);
    },

    presentEvidenceInChat: (threadId, evidenceId) => {
      set((s) => ({
        unreadThreads: s.unreadThreads.filter((id) => id !== threadId),
      }));
      const thread = CHAT_THREADS.find((t) => t.id === threadId);
      const activeNodeId = get().activeChatNodes[threadId];
      if (!thread || !activeNodeId) return { ok: false, message: 'No active confrontation.' };
      const node = thread.nodes[activeNodeId];
      if (!node?.confrontation) return { ok: false, message: 'Nothing to confront here.' };

      if (evidenceId === node.confrontation.expectedEvidenceId) {
        audioEngine.playSfx('unlock');

        const ev = EVIDENCE_ITEMS.find((e) => e.id === evidenceId);
        if (ev) {
          const existingMsgs = get().chatLogs[threadId] || [];
          const lastTs = existingMsgs[existingMsgs.length - 1]?.timestamp ?? '12:08 AM';
          const evMsgId = `ev_sent_${threadId}_${evidenceId}`;
          const attachmentMsg: ChatMessageItem = {
            id: evMsgId,
            sender: 'adam',
            text: `Exhibit attached — ${ev.title}`,
            timestamp: lastTs,
            image: ev.image,
            attachmentImage: ev.image,
            attachmentTitle: ev.title,
            attachmentId: ev.id,
          };
          set((s) => {
            const cur = s.chatLogs[threadId] || [];
            if (cur.some((m) => m.id === evMsgId)) return s;
            return {
              chatLogs: {
                ...s.chatLogs,
                [threadId]: [...cur, attachmentMsg],
              },
            };
          });
        }

        if (node.confrontation.setFlags) {
          Object.entries(node.confrontation.setFlags).forEach(([k, v]) => get().setFlag(k, v));
        }
        applyNodeEntry(threadId, node.confrontation.successNodeId);
        scheduleTimeout(() => evaluateActTriggers(), 900);
        return { ok: true, message: 'CONTRADICTION SHATTERED!' };
      } else {
        audioEngine.playSfx('alert');
        return { ok: false, message: node.confrontation.wrongHint };
      }
    },

    unlockEvidence: (evidenceId) => {
      set((s) => {
        if (s.unlockedEvidence.includes(evidenceId)) return s;
        audioEngine.playSfx('evidence');
        return { unlockedEvidence: [...s.unlockedEvidence, evidenceId] };
      });
    },

    markUvInspected: (evidenceId) => {
      const already = get().inspectedUvIds.includes(evidenceId);
      set((s) => {
        if (s.inspectedUvIds.includes(evidenceId)) return s;
        audioEngine.playSfx('unlock');
        return { inspectedUvIds: [...s.inspectedUvIds, evidenceId] };
      });
      if (!already) {
        const ev = EVIDENCE_ITEMS.find((e) => e.id === evidenceId);
        if (ev?.uvSecret) {
          get().addJournalEntry({
            title: `UV Forensic Trace: ${ev.title}`,
            detail: ev.uvSecret,
            tag: evidenceId === 'ev_victoria_file' ? 'confession' : 'clue',
          });
        }
      }
      get().saveToSlot('autosave');
    },

    markCallHeard: (recordingId) => {
      set((s) =>
        s.heardCalls.includes(recordingId) ? s : { heardCalls: [...s.heardCalls, recordingId] }
      );
    },

    markZoeyPhotoInspected: (photoId) => {
      set((s) =>
        s.inspectedZoeyPhotos.includes(photoId)
          ? s
          : { inspectedZoeyPhotos: [...s.inspectedZoeyPhotos, photoId] }
      );
    },

    setBoardPosition: (evidenceId, pos) => {
      set((s) => ({
        boardPositions: {
          ...s.boardPositions,
          [evidenceId]: {
            x: Math.max(10, Math.min(88, pos.x)),
            y: Math.max(18, Math.min(86, pos.y)),
          },
        },
      }));
    },

    addJournalEntry: (entry) => {
      set((s) => {
        if (s.caseJournal.some((j) => j.title === entry.title)) return s;
        const times = ['11:54 PM', '12:18 AM', '12:55 AM', '01:44 AM', '02:55 AM'];
        const ts = times[Math.min(times.length - 1, s.currentAct)];
        return {
          caseJournal: [
            {
              ...entry,
              id: `j_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              act: s.currentAct,
              timestamp: ts,
            },
            ...s.caseJournal,
          ],
        };
      });
    },

    inspectSceneHotspot: (sceneId, hotspotId) => {
      const scene = INTERACTIVE_SCENES.find((sc) => sc.id === sceneId);
      if (!scene) return;
      const hs = scene.hotspots.find((h) => h.id === hotspotId);
      if (!hs) return;

      const already = get().inspectedHotspots.includes(hotspotId);
      if (!already) {
        audioEngine.playSfx('evidence');
        set((s) => ({ inspectedHotspots: [...s.inspectedHotspots, hotspotId] }));
      }
      if (hs.unlockEvidence) get().unlockEvidence(hs.unlockEvidence);
      if (hs.unlockFlag) get().setFlag(hs.unlockFlag, true);

      const updated = get().inspectedHotspots;
      const allDone = scene.hotspots.every((h) => updated.includes(h.id));
      if (allDone && !get().flags[scene.completionFlag]) {
        get().setFlag(scene.completionFlag, true);
        audioEngine.playSfx('unlock');
        get().addJournalEntry({
          title: `Scene Cleared: ${scene.title}`,
          detail: scene.completionText,
          tag: 'clue',
        });
        get().pushNotification(
          `Scene Complete: ${scene.title}`,
          scene.completionText,
          sceneId === 'scene_harbor_pump' ? 'scene' : 'board'
        );
      }
      get().saveToSlot('autosave');
    },

    tryBoardConnection: (idA, idB) => {
      const match = BOARD_CONNECTIONS.find(
        (c) =>
          (c.fromId === idA && c.toId === idB) || (c.fromId === idB && c.toId === idA)
      );
      if (!match) {
        audioEngine.playSfx('alert');
        return {
          ok: false,
          title: 'No Direct Link',
          text: 'Those two exhibits don’t form a direct deduction yet. Check your Field Notebook or inspect exhibits under the UV torch in your Evidence Folder.',
        };
      }
      if (get().solvedConnections.includes(match.id)) {
        return { ok: true, title: match.deductionTitle, text: match.deductionText };
      }
      audioEngine.playSfx('string_snap');
      set((s) => ({ solvedConnections: [...s.solvedConnections, match.id] }));
      if (match.unlockEvidence) {
        match.unlockEvidence.forEach((eid) => get().unlockEvidence(eid));
      }
      get().addJournalEntry({
        title: match.deductionTitle,
        detail: match.deductionText,
        tag: match.id === 'conn_unknown_identity' || match.id === 'conn_crossbar_identity' ? 'identity' : 'clue',
      });
      get().setFlag(match.unlockFlag, true);
      get().pushNotification(
        `BREAKTHROUGH: ${match.deductionTitle}`,
        match.deductionText,
        match.id === 'conn_harbor_location' ? 'scene' : 'adam_phone'
      );
      get().saveToSlot('autosave');
      return { ok: true, title: match.deductionTitle, text: match.deductionText };
    },

    solveAudioFrequency: (recordingId, flag, unlockEvidence) => {
      const isNew = !get().solvedAudioClues.includes(recordingId);
      if (isNew) {
        audioEngine.playSfx('unlock');
        set((s) => ({ solvedAudioClues: [...s.solvedAudioClues, recordingId] }));
      }
      if (unlockEvidence) get().unlockEvidence(unlockEvidence);
      if (isNew) {
        if (flag === 'audio_clue_harbor_hum') {
          get().addJournalEntry({
            title: 'Tape Analysis: 1.8 kHz Harbor Pump Hum',
            detail:
              'Stripping line static from Rajan’s Dec 23 tape isolated an industrial water pump, the East Harbor six-second foghorn, and a whisper naming Pier Four’s sublevel.',
            tag: 'clue',
          });
        } else if (flag === 'audio_clue_override_code') {
          get().addJournalEntry({
            title: 'Tape Analysis: Brian’s Override Code (1012)',
            detail:
              'Buried in the low end of Amanda’s voicemail, Brian spliced a two-second carrier whisper: the Pier 4 bulkhead opens on October 12—1012, the day Victoria drowned.',
            tag: 'clue',
          });
        }
      }
      get().setFlag(flag, true);
      get().saveToSlot('autosave');
    },

    setFlag: (key, value) => {
      const prevAct = get().currentAct;
      const hadFlag = Boolean(get().flags[key]);

      set((s) => {
        const nextFlags = { ...s.flags, [key]: value };
        const nextAct = Math.max(s.currentAct, computeActFromFlags(nextFlags));
        let nextSceneId = s.activeSceneId;
        if (key === 'vault8_terminal_cracked') nextSceneId = 'scene_ada_flashback';
        if (key === 'deduced_harbor_location') nextSceneId = 'scene_harbor_pump';

        const showBanner = nextAct > prevAct && !s.seenActs.includes(nextAct);
        return {
          flags: nextFlags,
          currentAct: nextAct,
          activeSceneId: nextSceneId,
          activeActBanner: showBanner ? nextAct : s.activeActBanner,
          seenActs: showBanner ? [...s.seenActs, nextAct] : s.seenActs,
        };
      });

      if (get().currentAct > prevAct) {
        audioEngine.playSfx('act_sting');
      }

      // Log milestone noir Field Notebook entries & trigger Live Incoming Calls
      if (!hadFlag && value === true) {
        if (key === 'read_diary_11') {
          get().addJournalEntry({
            title: 'Zoey’s Diary — Page 11 Unlocked (NOAH)',
            detail:
              'Zoey confirmed Brad drove the car that hit foster student Noah Sawyer with Betty in the passenger seat, and that she swapped friendship bracelets with Lily before going to Kyle’s party.',
            tag: 'clue',
          });
        } else if (key === 'read_diary_12') {
          get().addJournalEntry({
            title: 'Zoey’s Diary — Page 12 Unlocked (WHITE)',
            detail:
              'Written minutes before Zoey vanished on Elmwood Trail: Betty and Brad staged the spilled drink, Valeria called with Vault8 coordinates, and Zoey left her trail inside Lily’s treehouse magazines.',
            tag: 'clue',
          });
        } else if (key === 'vault8_terminal_cracked') {
          get().addJournalEntry({
            title: 'Vault8 Rose Gate Breached',
            detail:
              'Entered WHITE and 2012 inside vault8.com/rose. The server was registered fourteen days after Victoria Cooper drowned, signed with admin initials B.C. Valeria Alvarez is calling on an encrypted line.',
            tag: 'lead',
          });
          scheduleTimeout(() => {
            audioEngine.startRingtone();
            set({
              activeIncomingCall: {
                recordingId: 'call_valeria_vault8',
                callerId: 'valeria',
                callerName: 'Valeria Alvarez',
                subtitle: 'Encrypted Vault8 VoIP • Incoming Call',
              },
            });
          }, 900);
        } else if (key === 'deduced_unknown_is_brian') {
          scheduleTimeout(() => {
            audioEngine.startRingtone();
            set({
              activeIncomingCall: {
                recordingId: 'call_amanda_truth',
                callerId: 'amanda',
                callerName: 'Amanda Lane',
                subtitle: 'Wife • Urgent Incoming Call',
              },
            });
          }, 2600);
        }
      }

      evaluateActTriggers();
    },

    revealNextHint: (objectiveId) => {
      audioEngine.playSfx('click');
      set((s) => {
        const cur = s.hintTierRevealed[objectiveId] || 0;
        return {
          hintTierRevealed: { ...s.hintTierRevealed, [objectiveId]: Math.min(3, cur + 1) },
        };
      });
    },

    dismissNotification: (id) =>
      set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

    pushNotification: (title, body, tab) => {
      const id = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      set((s) => ({
        notifications: [...s.notifications.slice(-2), { id, title, body, tab, createdAt: Date.now() }],
      }));
      scheduleTimeout(() => {
        get().dismissNotification(id);
      }, 7500);
    },

    triggerEnding: (endingId) => {
      audioEngine.stopVoice();
      audioEngine.stopRingtone();
      audioEngine.setMood(endingId === 'true_light' ? 'epilogue' : 'tension');
      audioEngine.playSfx('act_sting');
      set((s) => ({
        activeEnding: endingId,
        screen: 'ending',
        showConfrontationModal: false,
        flags: { ...s.flags, ending_reached: true },
        unlockedEndings: s.unlockedEndings.includes(endingId)
          ? s.unlockedEndings
          : [...s.unlockedEndings, endingId],
      }));
      get().saveToSlot('autosave');
    },

    getCurrentObjective: () => {
      const flags = get().flags;
      return OBJECTIVES.find((o) => !flags[o.completedWhenFlag]) ?? OBJECTIVES[OBJECTIVES.length - 1];
    },

    enterDlcCama: () => {
      audioEngine.unlock();
      audioEngine.stopVoice();
      audioEngine.stopRingtone();
      audioEngine.setCatPurr(false);
      audioEngine.setMood('investigation');
      audioEngine.setRainAudio(get().rainEnabled);
      set({
        screen: 'dlc_cama',
        showRecap: false,
        showSaveModal: false,
        showDossierModal: false,
        showConfrontationModal: false,
        showNotebookDrawer: false,
      });
    },

    exitDlcCama: () => {
      audioEngine.setCatPurr(false);
      audioEngine.stopVoice();
      audioEngine.stopRingtone();
      audioEngine.setMood('menu');
      set({
        screen: 'menu',
        showNotebookDrawer: false,
      });
    },

    markDlcCompleted: () => {
      writeDlcCompletedFlag(true);
      set({ dlcCompleted: true });
      if (get().hasAutosave()) {
        void get().saveToSlot('autosave');
      }
    },
  };
});
