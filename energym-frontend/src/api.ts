import {
  Challenge,
  Exercise,
  LeaderboardEntry,
  NutritionTip,
  ProfileUpdate,
  ProgressDay,
  PublicProfile,
  RegisterPayload,
  User,
  Workout,
} from './types';

const BASE = '/api';

function getToken() {
  return localStorage.getItem('energym_token');
}

function buildHeaders(extra?: HeadersInit): HeadersInit {
  const token = getToken();

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra ?? {}),
  };
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: buildHeaders(options?.headers),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Fehler beim Laden der Daten.');
  }

  return data as T;
}

type AuthResponse = {
  token: string;
  user: User;
};

type WorkoutResult = {
  pointsEarned: number;
  totalPoints: number;
  level: number;
  leveledUp?: boolean;
  earnedBadges?: Array<{ name: string; icon: string }>;
};

export const api = {
  auth: {
    register: (payload: RegisterPayload) =>
      request<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    login: (email: string, password: string) =>
      request<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
  },

  users: {
    me: () => request<User>('/users/me'),
    update: (payload: ProfileUpdate) =>
      request<User>('/users/me', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    updateCosmetics: (payload: {
      equippedFrameId?: string | null;
      equippedTitleId?: string | null;
      equippedCrownId?: string | null;
    }) =>
      request<User>('/users/me/cosmetics', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    progress: () => request<ProgressDay[]>('/users/progress'),
    leaderboard: () => request<LeaderboardEntry[]>('/users/leaderboard'),
    profile: (id: number) => request<PublicProfile>(`/users/${id}/profile`),
  },

  exercises: {
    list: (params?: { category?: string; difficulty?: string }) => {
      const query = new URLSearchParams();

      if (params?.category) {
        query.set('category', params.category);
      }

      if (params?.difficulty) {
        query.set('difficulty', params.difficulty);
      }

      return request<Exercise[]>(`/exercises${query.toString() ? `?${query}` : ''}`);
    },
  },

  workouts: {
    complete: (exerciseIds: number[], notes?: string) =>
      request<WorkoutResult>('/workouts', {
        method: 'POST',
        body: JSON.stringify({ exerciseIds, notes }),
      }),
    history: () => request<Workout[]>('/workouts'),
  },

  extras: {
    challenge: () => request<Challenge>('/extras/challenge'),
    completeChallenge: (id: number) =>
      request<{ pointsEarned: number; leveledUp?: boolean }>(`/extras/challenge/${id}/complete`, {
        method: 'POST',
      }),
    tipOfDay: () => request<NutritionTip>('/extras/nutrition/tip-of-day'),
    nutrition: () => request<NutritionTip[]>('/extras/nutrition'),
  },
};
