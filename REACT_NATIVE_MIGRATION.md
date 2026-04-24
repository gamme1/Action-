# React Native Offline-First Architecture Guide

This guide provides the complete blueprint for migrating your Self-Improvement App to a React Native offline-first environment.

## 1. Folder Structure

A clean, feature-based architecture ensures that your offline storage logic is tightly coupled with the features they support, but abstract enough to swap storage backends if needed.

```text
/src
  /assets           # Images, fonts, icons
  /components       # Shared UI components (Buttons, Cards)
  /features         # Feature-based modules
    /tasks
      TasksScreen.tsx
      TaskItem.tsx
      taskStore.ts  # Offline-first state & persistence for tasks
    /habits
      HabitsScreen.tsx
      habitStore.ts
    /journal
      JournalScreen.tsx
      journalStore.ts   # SQLite or heavy AsyncStorage driver
    /games
      gamesStore.ts     # Save high scores and progress
  /lib
    /storage
      asyncStorage.ts   # AsyncStorage wrapper/config
      sqlite.ts         # SQLite config (if using SQLite)
      syncQueue.ts      # Logic to sync data when online
  /navigation       # React Navigation setup
  /utils            # Helpers (date formatting, UUID generation)
```

## 2. The Tech Stack recommendation

For simple offline-first React Native apps:
1.  **State Management & Persistence:** `Zustand` + `persist` middleware.
2.  **Storage Engine:** `@react-native-async-storage/async-storage` (or `react-native-mmkv` for 30x faster performance).
3.  **Complex Data (Optional):** `react-native-quick-sqlite` or WatermelonDB if your journal entries become massive and need heavy querying.

Below we will use **Zustand + AsyncStorage**, as it provides the quickest route from standard React context to a production-ready offline React Native app.

## 3. Key Code: Storage Setup & State Management

### A. The Storage Adapter (`src/lib/storage/asyncStorage.ts`)

First, create a wrapper to connect AsyncStorage to Zustand's persist middleware.

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

export const zustandStorage = {
  setItem: async (name: string, value: string) => {
    await AsyncStorage.setItem(name, value);
  },
  getItem: async (name: string) => {
    const value = await AsyncStorage.getItem(name);
    return value ?? null;
  },
  removeItem: async (name: string) => {
    await AsyncStorage.removeItem(name);
  },
};
```

### B. Offline-First Task Store (`src/features/tasks/taskStore.ts`)

Instead of Context, use Zustand. Local storage is the **Single Source of Truth**. Notice the `syncStatus` field which helps us know what needs to be synced later.

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../../lib/storage/asyncStorage';
import uuid from 'react-native-uuid'; // Use for generating offline IDs

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
  syncStatus: 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';
}

interface TaskState {
  tasks: Task[];
  addTask: (title: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  markAsSynced: (id: string) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      
      addTask: (title) => {
        const newTask: Task = {
          id: uuid.v4() as string, // Generate ID locally!
          title,
          completed: false,
          createdAt: Date.now(),
          syncStatus: 'pending_create', // Mark for future sync
        };
        set({ tasks: [...get().tasks, newTask] });
      },

      toggleTask: (id) => {
        set({
          tasks: get().tasks.map((t) => 
            t.id === id 
              ? { ...t, completed: !t.completed, syncStatus: t.syncStatus === 'pending_create' ? 'pending_create' : 'pending_update' }
              : t
          )
        });
      },

      deleteTask: (id) => {
        set({
          tasks: get().tasks.map(t => 
             // If never synced, just remove it. Otherwise, mark for deletion upon sync.
             t.id === id ? { ...t, syncStatus: 'pending_delete' } : t
          ).filter(t => t.syncStatus !== 'pending_delete' || t.syncStatus === 'pending_update' || t.syncStatus === 'synced') 
          // Note: Standard approach is soft delete: keep it in storage as pending_delete so sync engine finds it, but filter it out from UI.
        });
      },

      markAsSynced: (id) => {
          set({
              tasks: get().tasks.map(t => t.id === id ? {...t, syncStatus: 'synced'} : t)
          })
      }
    }),
    {
      name: 'tasks-storage', // The key in AsyncStorage
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
```

### C. Habits & Streaks Logic (`src/features/habits/habitStore.ts`)

Habits change daily. You store the `lastCompletedDate`.

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../../lib/storage/asyncStorage';
import uuid from 'react-native-uuid';
import { isToday, isYesterday } from 'date-fns'; // useful for streaks

export interface Habit {
  id: string;
  name: string;
  streak: number;
  lastCompletedDate: string | null; // ISO Date String
  syncStatus: 'synced' | 'pending_update';
}

// Store implementation similar to Task Store...
```

## 4. Offline-First Design Principles

1.  **Immediate UI Updates (Optimistic Updates):** When a user adds a task, it goes directly via Zustand into memory, and Zustand saves it to AsyncStorage in the background. The UI updates instantly. There is NO loading spinner waiting for a server.
2.  **Local ID Generation:** Use `react-native-uuid` or `nanoid` to generate unique IDs on the device. Never wait for an auto-incrementing ID from a database.
3.  **Soft Deletes:** When a user deletes an item offline, don't remove it from local storage immediately if you plan to sync later. Change its `syncStatus` to `'pending_delete'`. The UI should filter out items with this status. Then, the sync engine will tell the server to delete it and finally wipe it from local storage.

## 5. Simple Sync Logic (When internet returns)

To upload to a server later, you need a sync engine that listens to network changes.
Use `@react-native-community/netinfo`.

```typescript
// src/lib/storage/syncQueue.ts
import NetInfo from '@react-native-community/netinfo';
import { useTaskStore } from '../../features/tasks/taskStore';

export function setupSyncListener() {
  NetInfo.addEventListener(state => {
    if (state.isConnected && state.isInternetReachable) {
      runSync();
    }
  });
}

async function runSync() {
  const { tasks, markAsSynced } = useTaskStore.getState();
  
  // 1. Find tasks that need syncing
  const pendingCreate = tasks.filter(t => t.syncStatus === 'pending_create');
  const pendingUpdate = tasks.filter(t => t.syncStatus === 'pending_update');
  const pendingDelete = tasks.filter(t => t.syncStatus === 'pending_delete');

  if (!pendingCreate.length && !pendingUpdate.length && !pendingDelete.length) return;

  try {
     // 2. Send to your API (Batch request is best)
     /*
     await fetch('https://your-api.com/sync', {
         method: 'POST',
         body: JSON.stringify({ pendingCreate, pendingUpdate, pendingDelete })
     });
     */

     // 3. Mark as synced locally
     pendingCreate.forEach(t => markAsSynced(t.id));
     pendingUpdate.forEach(t => markAsSynced(t.id));
     
     // Note: for pendingDelete, you would actually remove them from Zustand here.
  } catch (error) {
     console.error("Sync failed, will retry next time", error);
  }
}
```

## Summary for React Native implementation
1. Run `npx react-native init SelfImprovementApp`
2. Run `npm install zustand @react-native-async-storage/async-storage react-native-uuid @react-native-community/netinfo`
3. Copy the architecture and `Zustand` stores.
4. Replace React Context bindings `const {tasks} = useTasks()` with Zustand bindings `const tasks = useTaskStore(state => state.tasks)`.
