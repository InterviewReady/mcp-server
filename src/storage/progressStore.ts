import fs from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data-progress.json");

type CompletionEntry = {
  contentId: string;
  type: string;
  timestamp: number;
};

type Goals = {
  weekly?: number;
  monthly?: number;
};

type UserProgress = {
  completed: CompletionEntry[];
  goals: Goals;
  streakDays: number;
  lastActivityDate?: string;
};

type Store = {
  users: Record<string, UserProgress>;
};

function loadStore(): Store {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return { users: {} };
  }
}

function saveStore(store: Store) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
}

export function getUser(userId: string): UserProgress {
  const store = loadStore();

  if (!store.users[userId]) {
    store.users[userId] = {
      completed: [],
      goals: {},
      streakDays: 0,
    };
    saveStore(store);
  }

  return store.users[userId];
}

export function markCompleted(userId: string, contentId: string, type: string) {
  const store = loadStore();
  const user = getUser(userId);

  // avoid duplicates
  if (!user.completed.find(c => c.contentId === contentId)) {
    user.completed.push({
      contentId,
      type,
      timestamp: Date.now(),
    });
  }

  // streak logic
  const today = new Date().toDateString();

  if (user.lastActivityDate === today) {
    // no change
  } else {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (user.lastActivityDate === yesterday) {
      user.streakDays += 1;
    } else {
      user.streakDays = 1;
    }
    user.lastActivityDate = today;
  }

  store.users[userId] = user;
  saveStore(store);

  return user;
}

export function setGoals(userId: string, goals: Goals) {
  const store = loadStore();
  const user = getUser(userId);

  user.goals = goals;

  store.users[userId] = user;
  saveStore(store);

  return user;
}

export function getProgress(userId: string) {
  return getUser(userId);
}
