import type { ActionResult } from "@/types";

export function ok<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function fail(error: string, code?: string): ActionResult<never> {
  return { success: false, error, code };
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong") {
  if (!error) return fallback;

  if (typeof error === "string" && error.trim()) return error;

  if (error instanceof Error && error.message) {
    // Zod validation errors often nest issues
    const zodIssues = (error as { issues?: { message?: string }[] }).issues;
    if (Array.isArray(zodIssues) && zodIssues[0]?.message) {
      return zodIssues.map((i) => i.message).filter(Boolean).join(". ");
    }
    return error.message;
  }

  if (typeof error === "object") {
    const obj = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
      error?: string;
    };
    if (obj.message) {
      const extra = [obj.details, obj.hint].filter(Boolean).join(" — ");
      return extra ? `${obj.message} (${extra})` : obj.message;
    }
    if (obj.error) return obj.error;
  }

  return fallback;
}
