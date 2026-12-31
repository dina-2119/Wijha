import type { TripProfile } from "./planner/types";

export const defaultProfile: TripProfile = {
  tripType: "hajj",
  arrivalDate: "2027-05-10",
  departureDate: "2027-05-20",
  destinations: ["makkah", "mina", "arafat", "muzdalifah", "madinah"],
  ageGroup: "31-50",
  mobility: "easy",
  wheelchair: false,
  accessibleRoutes: false,
  restPreference: "balanced",
  supportNeeds: [],
  campaignSchedule: "sample",
  accommodation: "sample",
  interests: ["history"],
};
