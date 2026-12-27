import { create } from 'zustand';
import {
  AudioVolumes,
  CaseJournalEntry,
  ChatChoice,
  ChatMessageItem,
  EndingId,
  GameNotification,
  GameScreen,
  IncomingCallEvent,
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
    seenActs: [1],
    chatLogs,
    activeChatNodes,
    visitedNodes: [],
    unreadThreads,
    unlockedThreads,
    unlockedEndings: [],
    activeEnding: null,
    playtimeSeconds: 0,
  };
}

interface GameStore extends SerializedGameState {
  screen: GameScreen;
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
  setActiveTab: (tab: WorkspaceTab) => void;
  setActiveSceneId: (sceneId: string) => void;
  setShowRecap: (open: boolean) => void;
  setShowConfrontationModal: (open: boolean) => void;
  openDossier: (charId?: string | null) => void;
  closeDossier: () => void;
  setShowSaveModal: (open: boolean) => void;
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
  loadFromSlot: (slotId: string) => Promise<void>;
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
}

const LOCAL_STORAGE_PREFIX = 'elmwood_ep4_slot_';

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
        set((s) => {
          const existing = s.chatLogs[threadId] || [];
          if (existing.some((m) => m.id === msg.id)) return s;
          audioEngine.playSfx(msg.sender === 'adam' ? 'message_out' : 'message_in');
          const nextLogs = { ...s.chatLogs, [threadId]: [...existing, msg] };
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

  const evaluateActTriggers = () => {
    const state = get();

    // 1. Check newly unlocked threads and mark them unread automatically!
    for (const thread of CHAT_THREADS) {
      if (
        thread.unlockedByFlag &&
        state.flags[thread.unlockedByFlag] &&
        !state.unlockedThreads.includes(thread.id)
      ) {
        set((s) => ({
          unlockedThreads: [...s.unlockedThreads, thread.id],
          unreadThreads: s.unreadThreads.includes(thread.id)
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
            unreadThreads: s.unreadThreads.includes(thread.id)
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
    screen: 'menu',
    activeTab: 'workstation',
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
      if (screen === 'menu') {
        audioEngine.stopVoice();
        audioEngine.stopRingtone();
        audioEngine.setMood('menu');
      }
      if (screen === 'playing') audioEngine.setMood('investigation');
      if (screen === 'ending') audioEngine.setMood('epilogue');
      set({ screen });
    },

    setActiveTab: (tab) => {
      audioEngine.unlock();
      audioEngine.playSfx('click');
      if (tab === 'browser') audioEngine.setMood('vault8');
      else if (tab === 'scene') {
        const sc = INTERACTIVE_SCENES.find((x) => x.id === get().activeSceneId);
        audioEngine.setMood(sc?.mood ?? 'boathouse');
      } else {
        audioEngine.setMood('investigation');
      }
      set({ activeTab: tab });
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
      set({ showDossierModal: true, dossierFocusCharId: charId });
    },
    closeDossier: () => set({ showDossierModal: false }),

    setShowSaveModal: (open) => {
      if (open) get().refreshSaveSlots();
      set({ showSaveModal: open });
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
      audioEngine.stopVoice();
      audioEngine.stopRingtone();
      audioEngine.unlock();
      audioEngine.setMood('investigation');
      audioEngine.playSfx('act_sting');

      const fresh = buildInitialSerializedState();
      set({
        ...fresh,
        screen: 'playing',
        activeTab: 'workstation',
        activeSceneId: 'scene_boathouse',
        selectedAdamThread: 'chat_lily',
        selectedZoeyThread: 'zoey_chat_damon',
        typingThreads: [],
        notifications: [],
        hintTierRevealed: {},
        showConfrontationModal: false,
        showDossierModal: false,
        showSaveModal: false,
        activeActBanner: 1,
        activeIncomingCall: null,
        activeAudioLabClipId: 'call_max_arrival',
      });

      scheduleTimeout(() => {
        applyNodeEntry('chat_lily', 'lily_act1_start');
      }, 450);
    },

    saveToSlot: async (slotId) => {
      const s = get();
      const obj = s.getCurrentObjective();
      const serialized: SerializedGameState = {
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
      };
      const payload: SaveSlotPayload = {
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
      audioEngine.stopVoice();
      audioEngine.stopRingtone();
      audioEngine.unlock();

      let payload: SaveSlotPayload | null = null;
      if (window.elmwoodDesktop) {
        const res = await window.elmwoodDesktop.loadSlot(slotId);
        payload = res.data;
      } else {
        const raw = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${slotId}`);
        if (raw) payload = JSON.parse(raw);
      }
      if (!payload) return;

      const defaults = buildInitialSerializedState();
      const merged: SerializedGameState = {
        ...defaults,
        ...payload.state,
        boardPositions: { ...defaults.boardPositions, ...(payload.state.boardPositions || {}) },
      };

      audioEngine.setMood(merged.activeEnding ? 'epilogue' : 'investigation');
      set({
        ...merged,
        screen: merged.activeEnding ? 'ending' : 'playing',
        activeTab: 'workstation',
        typingThreads: [],
        showConfrontationModal: false,
        showDossierModal: false,
        showSaveModal: false,
        activeActBanner: null,
        activeIncomingCall: null,
      });
    },

    refreshSaveSlots: async () => {
      if (window.elmwoodDesktop) {
        const res = await window.elmwoodDesktop.listSlots();
        if (res.ok) set({ saveSlots: res.slots });
        return;
      }
      const slots: Record<string, SaveSlotPayload> = {};
      ['autosave', 'slot1', 'slot2', 'slot3'].forEach((id) => {
        const raw = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${id}`);
        if (raw) {
          try {
            slots[id] = JSON.parse(raw);
          } catch {
            // ignore
          }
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
      if (choice.trustDelta) {
        set((s) => {
          const nextTrust = { ...s.trust };
          Object.entries(choice.trustDelta!).forEach(([k, delta]) => {
            nextTrust[k] = (nextTrust[k] || 0) + delta;
          });
          return { trust: nextTrust };
        });
      }
      if (choice.setFlags) {
        Object.entries(choice.setFlags).forEach(([k, v]) => get().setFlag(k, v));
      }
      applyNodeEntry(threadId, choice.nextNodeId);
      // Re-evaluate queued triggers once a choice resolves
      scheduleTimeout(() => evaluateActTriggers(), 900);
    },

    presentEvidenceInChat: (threadId, evidenceId) => {
      const thread = CHAT_THREADS.find((t) => t.id === threadId);
      const activeNodeId = get().activeChatNodes[threadId];
      if (!thread || !activeNodeId) return { ok: false, message: 'No active confrontation.' };
      const node = thread.nodes[activeNodeId];
      if (!node?.confrontation) return { ok: false, message: 'Nothing to confront here.' };

      if (evidenceId === node.confrontation.expectedEvidenceId) {
        audioEngine.playSfx('unlock');
        if (node.confrontation.setFlags) {
          Object.entries(node.confrontation.setFlags).forEach(([k, v]) => get().setFlag(k, v));
        }
        applyNodeEntry(threadId, node.confrontation.successNodeId);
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
      set((s) => {
        if (s.inspectedUvIds.includes(evidenceId)) return s;
        audioEngine.playSfx('unlock');
        return { inspectedUvIds: [...s.inspectedUvIds, evidenceId] };
      });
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
          text: 'Those two exhibits don’t form a direct deduction yet. Check your active lead or scan exhibits under UV light on your Desk.',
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
        tag: 'clue',
      });
      get().setFlag(match.unlockFlag, true);
      get().pushNotification(`BREAKTHROUGH: ${match.deductionTitle}`, match.deductionText, 'workstation');
      get().saveToSlot('autosave');
      return { ok: true, title: match.deductionTitle, text: match.deductionText };
    },

    solveAudioFrequency: (recordingId, flag, unlockEvidence) => {
      if (!get().solvedAudioClues.includes(recordingId)) {
        audioEngine.playSfx('unlock');
        set((s) => ({ solvedAudioClues: [...s.solvedAudioClues, recordingId] }));
      }
      if (unlockEvidence) get().unlockEvidence(unlockEvidence);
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

      // Trigger Live Incoming Call Ring Overlay on key story milestones!
      if (!hadFlag && value === true) {
        if (key === 'vault8_terminal_cracked') {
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
  };
});
