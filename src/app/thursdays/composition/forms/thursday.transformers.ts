import dayjs, { type Dayjs } from "dayjs";
import { normalizeThursdayName } from "@/helpers";
import type { ProductionInput, ThursdayWithProductionsInput } from "@/actions/schemas";
import type { ActionData } from "@/actions/utilities";
import type { getThursday } from "@/actions/thursdays";

export type ThursdayDetail = ActionData<typeof getThursday>;

// The Day form's values (React Hook Form). The date picker writes an ISO string; loaded data starts as a Dayjs.
export interface ThursdayFormValues {
  name: string;
  date: Dayjs | string | null;
  semesterId: string | null;
  productions: ProductionInput[];
}

/**
 * Transform form data (from React Hook Form) into API payload
 * Used before sending to backend
 */
export function transformThursdayPayload(formData: ThursdayFormValues): ThursdayWithProductionsInput {
  return {
    name: formData.name,
    date: formData.date ? dayjs(formData.date).format("YYYY-MM-DD") : null,
    semesterId: formData.semesterId,
    productions: (formData.productions || []).map((production) => ({
      id: production.id,
      name: production.name,
      location: production.location,
      tags: production.tags || [],
      producers: production.producers || [],
      presentations: (production.presentations || []).map((p) => ({
        id: p.id,
        name: p.name,
        presenters: p.presenters || [],
        tags: p.tags || [],
      })),
    })),
  };
}

/**
 * Transform API response into form shape (React Hook Form)
 * Used when loading existing data for edit
 */
export function transformThursdayFromAPI(apiData: ThursdayDetail | null | undefined): ThursdayFormValues {
  if (!apiData) {
    return {
      name: "",
      date: null,
      semesterId: null,
      productions: [],
    };
  }

  return {
    name: normalizeThursdayName(apiData.name),
    date: apiData.date ? dayjs(new Date(apiData.date).toISOString().slice(0, 10)) : null,
    semesterId: apiData.semester_id || null,
    productions: (apiData.productions || []).map((p) => ({
      id: p.id,
      name: p.name,
      location: p.location,
      tags: p.tags || [],
      producers: (p.producers || []).map((prod) => prod.id),
      presentations: (p.presentations || []).map((pres) => ({
        id: pres.id,
        name: pres.name,
        presenters: (pres.presenters || []).map((pr) => pr.id),
        tags: pres.tags || [],
      })),
    })),
  };
}
