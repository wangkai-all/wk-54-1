import { create } from 'zustand';
import {
  User,
  Checkin,
  Note,
  MatchPair,
  MatchRequest,
  Booking,
  Report,
  BlockEntry,
  FrozenChat,
  BookingStatus,
  MatchRequestStatus,
} from '../types';
import {
  CURRENT_USER_ID,
  mockUsers,
  mockCheckins,
  mockNotes,
  mockMatchPairs,
  mockMatchRequests,
  mockBookings,
  mockReports,
  mockBlocks,
  mockFrozenChats,
} from '../data/mockData';
import { loadFromStorage, saveToStorage, generateId, todayStr } from '../utils/storage';
import { containsSensitiveWords, createFrozenChat, shouldAutoFreeze } from '../utils/safetyManager';

interface AppState {
  currentUser: User;
  users: User[];
  checkins: Checkin[];
  notes: Note[];
  matchPairs: MatchPair[];
  matchRequests: MatchRequest[];
  bookings: Booking[];
  reports: Report[];
  blocks: BlockEntry[];
  frozenChats: FrozenChat[];

  updateUser: (user: Partial<User>) => void;
  addCheckin: (minutes: number, activity: string) => void;
  addNote: (note: Omit<Note, 'id' | 'userId' | 'createdAt'>) => void;
  deleteNote: (noteId: string) => void;
  sendMatchRequest: (toUserId: string) => void;
  respondMatchRequest: (requestId: string, accept: boolean) => void;
  cancelMatch: (partnerId: string) => void;
  addBooking: (booking: Omit<Booking, 'id' | 'userId' | 'status'>) => void;
  cancelBooking: (bookingId: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  submitReport: (report: Omit<Report, 'id' | 'reporterId' | 'status' | 'createdAt'>) => Report;
  blockUser: (blockedUserId: string) => void;
  unblockUser: (blockedUserId: string) => void;
  thawChat: (frozenChatId: string) => void;
  checkMessageSafety: (message: string, partnerId: string) => { safe: boolean; warning?: string };
}

const STORAGE_KEY = 'lang-exchange-state';

function loadInitialState(): Partial<AppState> {
  const stored = loadFromStorage<Partial<AppState>>(STORAGE_KEY, null);
  if (stored && stored.currentUser) {
    return stored;
  }
  return {
    currentUser: mockUsers[0],
    users: mockUsers,
    checkins: mockCheckins,
    notes: mockNotes,
    matchPairs: mockMatchPairs,
    matchRequests: mockMatchRequests,
    bookings: mockBookings,
    reports: mockReports,
    blocks: mockBlocks,
    frozenChats: mockFrozenChats,
  };
}

export const useAppStore = create<AppState>((set, get) => {
  const initial = loadInitialState();

  return {
    currentUser: initial.currentUser!,
    users: initial.users!,
    checkins: initial.checkins!,
    notes: initial.notes!,
    matchPairs: initial.matchPairs!,
    matchRequests: initial.matchRequests!,
    bookings: initial.bookings!,
    reports: initial.reports!,
    blocks: initial.blocks!,
    frozenChats: initial.frozenChats!,

    updateUser: (user) => {
      set((state) => {
        const updated = { ...state.currentUser, ...user };
        const users = state.users.map((u) => (u.id === updated.id ? updated : u));
        const newState = { ...state, currentUser: updated, users };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    addCheckin: (minutes, activity) => {
      set((state) => {
        const today = todayStr();
        const existing = state.checkins.find(
          (c) => c.userId === state.currentUser.id && c.date === today
        );

        let newCheckins: Checkin[];
        if (existing) {
          newCheckins = state.checkins.map((c) =>
            c.id === existing.id ? { ...c, minutes: c.minutes + minutes, activity } : c
          );
        } else {
          newCheckins = [
            ...state.checkins,
            {
              id: generateId('checkin'),
              userId: state.currentUser.id,
              date: today,
              minutes,
              activity,
            },
          ];
        }

        const newState = { ...state, checkins: newCheckins };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    addNote: (note) => {
      set((state) => {
        const newNote: Note = {
          ...note,
          id: generateId('note'),
          userId: state.currentUser.id,
          createdAt: new Date().toISOString(),
        };
        const newState = { ...state, notes: [...state.notes, newNote] };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    deleteNote: (noteId) => {
      set((state) => {
        const newState = { ...state, notes: state.notes.filter((n) => n.id !== noteId) };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    sendMatchRequest: (toUserId) => {
      set((state) => {
        const existing = state.matchRequests.find(
          (r) =>
            ((r.fromUserId === state.currentUser.id && r.toUserId === toUserId) ||
              (r.fromUserId === toUserId && r.toUserId === state.currentUser.id)) &&
            r.status === 'pending'
        );
        if (existing) return state;

        const request: MatchRequest = {
          id: generateId('match-req'),
          fromUserId: state.currentUser.id,
          toUserId,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        const newState = { ...state, matchRequests: [...state.matchRequests, request] };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    respondMatchRequest: (requestId, accept) => {
      set((state) => {
        const request = state.matchRequests.find((r) => r.id === requestId);
        if (!request || request.status !== 'pending') return state;

        const newStatus: MatchRequestStatus = accept ? 'accepted' : 'rejected';
        const updatedRequests = state.matchRequests.map((r) =>
          r.id === requestId ? { ...r, status: newStatus } : r
        );

        let newPairs = state.matchPairs;
        if (accept) {
          const reverseRequest = state.matchRequests.find(
            (r) =>
              r.fromUserId === request.toUserId &&
              r.toUserId === request.fromUserId &&
              r.status === 'accepted'
          );
          if (reverseRequest) {
            newPairs = [
              ...state.matchPairs,
              {
                id: generateId('match'),
                userAId: request.fromUserId,
                userBId: request.toUserId,
                matchScore: 80,
                matchedAt: new Date().toISOString(),
              },
            ];
          } else {
            const reversePending = state.matchRequests.find(
              (r) =>
                r.fromUserId === request.toUserId &&
                r.toUserId === request.fromUserId &&
                r.status === 'pending'
            );
            if (reversePending) {
              newPairs = [
                ...state.matchPairs,
                {
                  id: generateId('match'),
                  userAId: request.fromUserId,
                  userBId: request.toUserId,
                  matchScore: 85,
                  matchedAt: new Date().toISOString(),
                },
              ];
            }
          }
        }

        const newState = { ...state, matchRequests: updatedRequests, matchPairs: newPairs };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    cancelMatch: (partnerId) => {
      set((state) => {
        const newState = {
          ...state,
          matchPairs: state.matchPairs.filter(
            (p) =>
              !(p.userAId === state.currentUser.id && p.userBId === partnerId) &&
              !(p.userAId === partnerId && p.userBId === state.currentUser.id)
          ),
        };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    addBooking: (booking) => {
      set((state) => {
        const newBooking: Booking = {
          ...booking,
          id: generateId('booking'),
          userId: state.currentUser.id,
          status: 'pending',
        };
        const newState = { ...state, bookings: [...state.bookings, newBooking] };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    cancelBooking: (bookingId) => {
      set((state) => {
        const newState = {
          ...state,
          bookings: state.bookings.map((b) =>
            b.id === bookingId ? { ...b, status: 'cancelled' as BookingStatus } : b
          ),
        };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    updateBookingStatus: (bookingId, status) => {
      set((state) => {
        const newState = {
          ...state,
          bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
        };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    submitReport: (reportData) => {
      const report: Report = {
        ...reportData,
        id: generateId('report'),
        reporterId: get().currentUser.id,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      const chatHistory = [reportData.description];
      const shouldFreeze = shouldAutoFreeze(report, chatHistory);

      set((state) => {
        let newFrozenChats = state.frozenChats;
        let newReport = report;

        if (shouldFreeze) {
          newReport = { ...report, status: 'frozen' };
          newFrozenChats = [
            ...state.frozenChats,
            createFrozenChat(state.currentUser.id, reportData.reportedId, reportData.description, 24, report.id),
          ];
        }

        const newState = {
          ...state,
          reports: [...state.reports, newReport],
          frozenChats: newFrozenChats,
        };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });

      return report;
    },

    blockUser: (blockedUserId) => {
      set((state) => {
        const existing = state.blocks.find(
          (b) => b.userId === state.currentUser.id && b.blockedUserId === blockedUserId
        );
        if (existing) return state;

        const newBlock: BlockEntry = {
          id: generateId('block'),
          userId: state.currentUser.id,
          blockedUserId,
          createdAt: new Date().toISOString(),
        };
        const newState = { ...state, blocks: [...state.blocks, newBlock] };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    unblockUser: (blockedUserId) => {
      set((state) => {
        const newState = {
          ...state,
          blocks: state.blocks.filter(
            (b) => !(b.userId === state.currentUser.id && b.blockedUserId === blockedUserId)
          ),
        };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    thawChat: (frozenChatId) => {
      set((state) => {
        const newState = {
          ...state,
          frozenChats: state.frozenChats.filter((fc) => fc.id !== frozenChatId),
        };
        saveToStorage(STORAGE_KEY, newState);
        return newState;
      });
    },

    checkMessageSafety: (message, partnerId) => {
      const { hasSensitive, words } = containsSensitiveWords(message);
      if (hasSensitive) {
        set((state) => {
          const existingFrozen = state.frozenChats.find(
            (fc) =>
              (fc.userAId === state.currentUser.id && fc.userBId === partnerId) ||
              (fc.userAId === partnerId && fc.userBId === state.currentUser.id)
          );
          if (existingFrozen) return state;

          const newFrozen = createFrozenChat(
            state.currentUser.id,
            partnerId,
            `检测到敏感词: ${words.join(', ')}`,
            2
          );
          const newState = { ...state, frozenChats: [...state.frozenChats, newFrozen] };
          saveToStorage(STORAGE_KEY, newState);
          return newState;
        });
        return { safe: false, warning: `消息包含敏感词：${words.join('、')}，聊天已被临时冻结` };
      }
      return { safe: true };
    },
  };
});
