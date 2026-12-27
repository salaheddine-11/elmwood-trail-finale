import { create } from 'zustand';
import {
  ChatChoice,
  ChatMessageItem,
  EndingId,
  GameNotification,
  GameScreen,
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

function buildInitialSerializedState(): SerializedGameState {
  const chatLogs: Record<string, ChatMessageItem[]> = {};
  const activeChatNodes: Record<string, string | null> = {};
  const unreadThreads: string[] = [];

  for (const thread of CHAT_THREADS) {
    chatLogs[thread.id] = [...thread.initialMessages];
    activeChatNodes[thread.id] = thread.startNodeId ?? null;
    if (thread.id === 'chat_lily') {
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
    inspectedHotspots: [],
    chatLogs,
    activeChatNodes,
    visitedNodes: [],
    unreadThreads,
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
  typingThreadId: string | null;
  notifications: GameNotification[];
  hintTierRevealed: Record<string, number>;
  showRecap: boolean;
  showConfrontationModal: boolean;
  typingSpeed: TypingSpeed;
  rainEnabled: boolean;
  subtitlesEnabled: boolean;
  muted: boolean;
  saveSlots: Record<string, SaveSlotPayload>;

  // Navigation & UI
  setScreen: (screen: GameScreen) => void;
  setActiveTab: (tab: WorkspaceTab) => void;
  setActiveSceneId: (sceneId: string) => void;
  setShowRecap: (open: boolean) => void;
  setShowConfrontationModal: (open: boolean) => void;
  setTypingSpeed: (speed: TypingSpeed) => void;
  setRainEnabled: (enabled: boolean) => void;
  setSubtitlesEnabled: (enabled: boolean) => void;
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
      st.typingSpeed === 'instant' ? 40 : st.typingSpeed === 'fast' ? 240 : 620;

    set((s) => ({
      typingThreadId: threadId,
      visitedNodes: [...s.visitedNodes, `${threadId}:${nodeId}`],
      activeChatNodes: { ...s.activeChatNodes, [threadId]: nodeId },
    }));

    // Deliver node messages smoothly with typing feel
    node.messages.forEach((msg, idx) => {
      const wait = idx === 0 && msg.sender === 'adam' ? 60 : speedDelay * (idx + 1);
      window.setTimeout(() => {
        set((s) => {
          const existing = s.chatLogs[threadId] || [];
          if (existing.some((m) => m.id === msg.id)) return s;
          audioEngine.playSfx(msg.sender === 'adam' ? 'message_out' : 'message_in');
          const nextLogs = { ...s.chatLogs, [threadId]: [...existing, msg] };
          const isLast = idx === node.messages.length - 1;
          return {
            chatLogs: nextLogs,
            typingThreadId: isLast ? null : s.typingThreadId,
          };
        });

        if (idx === node.messages.length - 1) {
          // Apply node side-effects
          if (node.unlockEvidence) {
            node.unlockEvidence.forEach((eid) => get().unlockEvidence(eid));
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
    for (const thread of CHAT_THREADS) {
      if (!thread.actTriggers) continue;
      for (const trig of thread.actTriggers) {
        const key = `${thread.id}:${trig.nodeId}`;
        if (state.flags[trig.requiredFlag] && !state.visitedNodes.includes(key)) {
          set((s) => ({
            unreadThreads: s.unreadThreads.includes(thread.id)
              ? s.unreadThreads
              : [...s.unreadThreads, thread.id],
          }));
          applyNodeEntry(thread.id, trig.nodeId);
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
    typingThreadId: null,
    notifications: [],
    hintTierRevealed: {},
    showRecap: false,
    showConfrontationModal: false,
    typingSpeed: 'fast',
    rainEnabled: true,
    subtitlesEnabled: true,
    muted: false,
    saveSlots: {},

    setScreen: (screen) => {
      audioEngine.unlock();
      if (screen === 'menu') audioEngine.setMood('menu');
      if (screen === 'playing') audioEngine.setMood('investigation');
      if (screen === 'ending') audioEngine.setMood('epilogue');
      set({ screen });
    },

    setActiveTab: (tab) => {
      audioEngine.unlock();
      audioEngine.playSfx('click');
      if (tab === 'browser') audioEngine.setMood('vault8');
      else if (tab === 'scene') {
        const scene = INTERACTIVE_SCENES.find((sc) => sc.id === get().activeSceneId);
        audioEngine.setMood(scene?.mood ?? 'boathouse');
      } else {
        audioEngine.setMood('investigation');
      }
      set({ activeTab: tab });
    },

    setActiveSceneId: (sceneId) => {
      const scene = INTERACTIVE_SCENES.find((sc) => sc.id === sceneId);
      if (scene) audioEngine.setMood(scene.mood);
      set({ activeSceneId: sceneId });
    },

    setShowRecap: (open) => set({ showRecap: open }),
    setShowConfrontationModal: (open) => set({ showConfrontationModal: open }),
    setTypingSpeed: (typingSpeed) => set({ typingSpeed }),
    setRainEnabled: (rainEnabled) => set({ rainEnabled }),
    setSubtitlesEnabled: (subtitlesEnabled) => set({ subtitlesEnabled }),

    toggleMute: () => {
      const next = !get().muted;
      audioEngine.setMuted(next);
      set({ muted: next });
    },

    startNewGame: () => {
      audioEngine.unlock();
      audioEngine.setMood('investigation');
      const fresh = buildInitialSerializedState();
      set({
        ...fresh,
        screen: 'playing',
        activeTab: 'workstation',
        activeSceneId: 'scene_boathouse',
        selectedAdamThread: 'chat_lily',
        selectedZoeyThread: 'zoey_chat_damon',
        typingThreadId: null,
        notifications: [],
        hintTierRevealed: {},
        showConfrontationModal: false,
      });
      // Kick off Lily's opening message
      window.setTimeout(() => {
        applyNodeEntry('chat_lily', 'lily_act1_start');
      }, 350);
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
        inspectedHotspots: s.inspectedHotspots,
        chatLogs: s.chatLogs,
        activeChatNodes: s.activeChatNodes,
        visitedNodes: s.visitedNodes,
        unreadThreads: s.unreadThreads,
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
          // ignore storage quota
        }
      }
      set((prev) => ({ saveSlots: { ...prev.saveSlots, [slotId]: payload } }));
    },

    loadFromSlot: async (slotId) => {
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
      audioEngine.setMood('investigation');
      set({
        ...payload.state,
        screen: payload.state.activeEnding ? 'ending' : 'playing',
        activeTab: 'workstation',
        typingThreadId: null,
        showConfrontationModal: false,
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

      // Check if all hotspots in this scene are inspected
      const updated = get().inspectedHotspots;
      const allDone = scene.hotspots.every((h) => updated.includes(h.id));
      if (allDone && !get().flags[scene.completionFlag]) {
        get().setFlag(scene.completionFlag, true);
        audioEngine.playSfx('unlock');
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
          text: 'Those two pieces of evidence don’t directly prove a deduction yet. Check your active objective or inspect UV secrets on your Desk.',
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
      set((s) => {
        const nextFlags = { ...s.flags, [key]: value };
        const nextAct = Math.max(s.currentAct, computeActFromFlags(nextFlags));
        let nextSceneId = s.activeSceneId;
        if (key === 'vault8_terminal_cracked') nextSceneId = 'scene_ada_flashback';
        if (key === 'deduced_harbor_location') nextSceneId = 'scene_harbor_pump';
        return {
          flags: nextFlags,
          currentAct: nextAct,
          activeSceneId: nextSceneId,
        };
      });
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
      window.setTimeout(() => {
        get().dismissNotification(id);
      }, 7500);
    },

    triggerEnding: (endingId) => {
      audioEngine.setMood(endingId === 'true_light' ? 'epilogue' : 'tension');
      audioEngine.playSfx('unlock');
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
