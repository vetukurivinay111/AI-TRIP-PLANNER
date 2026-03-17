export interface Place {
  name: string;
  type: string;
  best_time: string;
  estimated_cost: number;
}

export interface DayPlan {
  day: number;
  places: Place[];
}

export interface BudgetBreakdown {
  accommodation: number;
  food: number;
  transport: number;
  activities: number;
  total: number;
}

export interface TripPlan {
  id?: number;
  destination: string;
  days: number;
  overview: string;

  daily_plan: DayPlan[];   // rename from backend "days"
  budget_breakdown?: BudgetBreakdown;

  weather_summary?: string;
  hotels?: any[];
  restaurants?: any[];
  events?: any[];
  tips: string[];

  estimated_total_budget?: number;
  estimated_per_person?: number;

  lat?: number;
  lng?: number;
}