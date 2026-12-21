import dayjs, { Dayjs } from "dayjs";

// What the form reads from an existing semester.
export interface SemesterFormSource {
  id: string;
  name: string;
  thursdays: { date: Date | string }[];
  users: { id: string }[];
}

export type SemesterDateRange = [Dayjs | null, Dayjs | null];

export interface SemesterFormValues {
  id?: string;
  name: string;
  dates: SemesterDateRange | null;
  users: string[];
}

// Sent to addSemester/editSemester. dates is [start, end], or empty when the range isn't complete.
export interface SemesterPayload {
  id?: string;
  name: string;
  dates: string[];
  users: string[];
}

export function getSemesterDateRange(semester: SemesterFormSource): SemesterDateRange {
  if (!semester?.thursdays?.length) return [null, null];

  const sortedDates = semester.thursdays
    .map((t) => new Date(t.date))
    .sort((a, b) => a.getTime() - b.getTime());

  return [dayjs(sortedDates[0].toISOString().slice(0, 10)), dayjs(sortedDates[sortedDates.length - 1].toISOString().slice(0, 10))];
}

export const transformSemesterFromAPI = (
  semester: SemesterFormSource | null | undefined,
  usersFromCurrentSemester: { id: string }[] = [],
): SemesterFormValues => {
  if (!semester) {
    return {
      name: "",
      dates: [null, null],
      users: (usersFromCurrentSemester || []).map(({ id }) => id),
    };
  }

  return {
    id: semester.id,
    name: semester.name,
    dates: getSemesterDateRange(semester),
    users: (semester.users || []).map(({ id }) => id),
  };
};

export const transformSemesterPayload = (formData: SemesterFormValues): SemesterPayload => {
  const [start, end] = formData.dates ?? [null, null];
  return {
    ...formData,
    dates: start && end ? [start.format("YYYY-MM-DD"), end.format("YYYY-MM-DD")] : [],
  };
};
