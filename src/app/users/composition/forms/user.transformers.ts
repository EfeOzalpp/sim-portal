import { UserFormValues, UserInput } from "@/actions/schemas";
import { parseUserLinks } from "@/actions/user-links";
import type { ActionData } from "@/actions/utilities";
import type { getUser } from "@/actions/users";
import { formatSemesterCode } from "@/components/domain/filters/semester-filter";
import { ROLES } from "@/constants/roles";

export type UserDetail = ActionData<typeof getUser>;

// The user form's values. image starts as the stored path; ImageUpload swaps in a File when a new photo is picked.
export type UserFormData = Omit<UserFormValues, "image"> & { image?: string | File };

export const transformUserFromAPI = (user: UserDetail | undefined): UserInput | null => {
  if (!user) return null;
  const semesterIds = user.semesters?.map((s) => s.id) || [];

  return {
    id: user.id,
    name: user.name,
    pronouns: user.pronouns || "",
    image: user.image || "/face.jpg",
    email: user.email,
    link: user.link || "",
    links: parseUserLinks(user.link),
    about: user.about || "",
    role: user.role || ROLES.student,
    semesterIds,
    semesterCodes: user.semesters?.map((s) => formatSemesterCode(s.name)).filter(Boolean) || [],
  };
};
