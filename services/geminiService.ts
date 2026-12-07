
import { ConsultationRequest, TutoringPlan } from "../types.ts";

export const generateStudyPlan = async (
  request: ConsultationRequest
): Promise<TutoringPlan> => {
  const response = await fetch("/api/study-plan", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (data && typeof data.error === "string" && data.error) ||
      "Failed to generate study plan. Please try again.";
    throw new Error(message);
  }

  return data as TutoringPlan;
};
