export type MemberMode = "weight-loss" | "healthy-participation";

export type FamilyRole = "father" | "mother" | "daughter";

export type DailyTaskType =
  | "weigh-in"
  | "meal-log"
  | "workout"
  | "hydration"
  | "sleep"
  | "habit-check"
  | "encourage-family";

export type DailyTaskStatus = "pending" | "done";

export interface FamilyMember {
  id: string;
  name: string;
  role: FamilyRole;
  mode: MemberMode;
}

export interface DailyTask {
  id: string;
  memberId: string;
  dateKey: string;
  type: DailyTaskType;
  title: string;
  status: DailyTaskStatus;
}

export type RecordCategory =
  | "weight"
  | "meal"
  | "workout"
  | "hydration"
  | "sleep";

export interface DailyRecord {
  id: string;
  memberId: string;
  dateKey: string;
  category: RecordCategory;
  note: string;
  mealType?: "breakfast" | "lunch" | "dinner";
  value?: string;
  createdAt: string;
}

export interface FamilyDashboardState {
  activeMemberId: string;
  records: DailyRecord[];
}
