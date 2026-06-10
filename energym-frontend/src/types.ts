export interface Badge {
  name: string;
  icon: string;
  description: string;
  earned_at: string;
}

export interface UserStats {
  workoutsThisWeek: number;
  pointsThisWeek: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
  points: number;
  level: number;
  created_at: string;
  pointsForNextLevel: number;
  pointsInCurrentLevel: number;
  badges: Badge[];
  stats: UserStats;
  birthdate?: string | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  profile_image?: string | null;
  equippedFrameId?: string | null;
  equippedTitleId?: string | null;
  equippedCrownId?: string | null;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  birthdate?: string;
  height_cm?: number | null;
  weight_kg?: number | null;
  profile_image?: string | null;
}

export interface ProfileUpdate {
  username: string;
  email: string;
  birthdate?: string | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  profile_image?: string | null;
}

export interface Exercise {
  id: number;
  name: string;
  description: string;
  category: 'strength' | 'cardio' | 'flexibility';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  points: number;
  duration_sec: number;
  image_url?: string | null;
}

export interface Workout {
  id: number;
  completed_at: string;
  total_points: number;
  notes: string | null;
  exercises: string;
}

export interface Challenge {
  id: number;
  title: string;
  description: string;
  points: number;
  date: string;
  completedByUser: boolean;
}

export interface NutritionTip {
  id: number;
  title: string;
  content: string;
  category: string;
}

export interface ProgressDay {
  day: string;
  workouts: number;
  points: number;
}

export interface LeaderboardEntry {
  id: number;
  username: string;
  points: number;
  level: number;
  profile_image?: string | null;
  equippedFrameId?: string | null;
  equippedTitleId?: string | null;
  equippedCrownId?: string | null;
}

export interface PublicProfile {
  id: number;
  username: string;
  points: number;
  level: number;
  created_at: string;
  profile_image?: string | null;
  equippedFrameId?: string | null;
  equippedTitleId?: string | null;
  equippedCrownId?: string | null;
  rank: number;
  stats: {
    totalWorkouts: number;
    workoutsLast7Days: number;
    pointsLast7Days: number;
    lastWorkoutAt: string | null;
  };
}

export interface CosmeticInventory {
  ownedItemIds: string[];
  equippedFrameId: string | null;
  equippedTitleId: string | null;
  equippedCrownId: string | null;
  bonusPoints: number;
}
