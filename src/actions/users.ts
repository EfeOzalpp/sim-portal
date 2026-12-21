"use server";

// React & Next.js
import { revalidatePath, unstable_noStore as noStore } from "next/cache";

// Actions
import { ensureAdmin, getAuthSession } from "@/actions/auth";
import {
	getAllSemesters as getAllSemestersUtil,
	generateSemesterThursdays,
	getDefaultProductionsForThursday,
	getSemesterThursdayName,
	isUniqueConstraintError,
	action,
} from "@/actions/utilities";
import { UserSchema, UserFormValues, FilterSchema } from "@/actions/schemas";
import { serializeUserLinks } from "@/actions/user-links";
import { deleteStoredUserImage, storeUserImage } from "@/actions/user-image-storage";

// Helpers
import { prisma } from "@/database";
import { isAllSemestersValue } from "@/constants/filters";
import { getSelectedSemesterId, normalizeSemesterCode, type SearchParamsLike } from "@/components/domain/filters/semester-filter";
import { ROLES } from "@/constants/roles";
import { Prisma, type Role } from "@prisma/client";

// "__all__" is kept as a legacy fallback for any old saved/bookmarked
// filter links from before this used the shared sentinel.
function isAllFilter(value?: string) {
	return isAllSemestersValue(value) || value === "__all__";
}

function getSemesterYear(code: string) {
	return 2000 + Number(code.slice(2));
}

function getSemesterLegacyName(code: string) {
	const year = getSemesterYear(code);
	return code.startsWith("SP") ? `Spring ${year}` : `Fall ${year}`;
}

function getDefaultSemesterDateRange(code: string): [Date, Date] {
	const year = getSemesterYear(code);

	if (code.startsWith("SP")) {
		return [new Date(Date.UTC(year, 0, 15)), new Date(Date.UTC(year, 4, 15))];
	}

	return [new Date(Date.UTC(year, 8, 1)), new Date(Date.UTC(year, 11, 20))];
}

async function findOrCreateSemesterForCode(tx: Prisma.TransactionClient, code: string) {
	const existingSemester = await tx.semester.findFirst({
		where: {
			name: {
				in: [code, getSemesterLegacyName(code)],
			},
		},
		select: { id: true },
	});

	if (existingSemester) return existingSemester;

	const dates = await generateSemesterThursdays(getDefaultSemesterDateRange(code));
	const thursdays = dates.map((day, index) => {
		const name = getSemesterThursdayName(index);
		const defaultProductions = getDefaultProductionsForThursday(name);

		return {
			name,
			date: day,
			...(defaultProductions ? { productions: defaultProductions } : {}),
		};
	});

	return await tx.semester.create({
		data: {
			name: code,
			thursdays: {
				create: thursdays,
			},
		},
		select: { id: true },
	});
}

async function getSemesterIdsForUserInput(
	tx: Prisma.TransactionClient,
	semesterCodes: string[] | undefined,
	semesterIds: string[] | undefined,
) {
	if (semesterCodes) {
		const codes = [...new Set(semesterCodes.map(normalizeSemesterCode).filter(Boolean) as string[])];
		const semesters = await Promise.all(codes.map((code) => findOrCreateSemesterForCode(tx, code)));
		return semesters.map((semester) => semester.id);
	}

	return semesterIds ?? [];
}

export async function getAllSemesters() {
	return await getAllSemestersUtil();
}

export async function getUser(id: string) {
	return await action(async () => {
		const user = await prisma.user.findUnique({
			where: { id: id },
			select: {
				id: true,
				name: true,
				email: true,
				image: true,
				pronouns: true,
				link: true,
				about: true,
				role: true,
				semesters: {
					select: { id: true, name: true }
				},
				productions: {
					orderBy: { thursday: { date: "desc" } },
					include: {
						thursday: {
							select: { id: true, date: true, semester: { select: { id: true, name: true } } }
						},
					}
				},
				presentations: {
					orderBy: { production: { thursday: { date: "desc" } } },
					include: {
						presenters: {
							select: {
								id: true,
								name: true,
							}
						},
						production: {
							select: {
								thursday_id: true,
								thursday: { select: { date: true, semester: { select: { id: true, name: true } } } },
							}
						}
					}
				},
			}
		});
		if (!user) throw new Error("User not found");
		return user;
	});
}

export async function getAllUsers() {
	return await action(async () => {
		const users = await prisma.user.findMany({
			where: { role: { not: ROLES.staff } },
			select: {
				id: true,
				name: true,
				email: true,
				image: true,
				role: true,
				semesters: { select: { id: true } },
			},
			orderBy: { name: "asc" }
		});

		return users.map(({ semesters, ...user }) => ({
			...user,
			semesterIds: semesters.map((s) => s.id),
		}));
	});
}

// Shared by getFilteredUsers and getUserRoleCounts - the search+semester half
// of the where clause, before role is layered on top (each caller handles
// role differently: one filters by it, the other groups by it).
async function getUserSearchAndSemesterWhere(rawFilters: SearchParamsLike) {
	const validation = FilterSchema.safeParse(rawFilters);
	const validatedFilters = validation.success ? validation.data : {};

	const filters = {
		semesterId: Array.isArray(validatedFilters.semesterId) ? validatedFilters.semesterId[0] : validatedFilters.semesterId,
		user: Array.isArray(validatedFilters.user) ? validatedFilters.user[0] : validatedFilters.user,
		semester: Array.isArray(validatedFilters.semester) ? validatedFilters.semester[0] : validatedFilters.semester,
	};

	let semesterQuery: Prisma.UserWhereInput = {};

	if (filters.semesterId && !isAllFilter(filters.semesterId)) {
		semesterQuery = { semesters: { some: { id: filters.semesterId } } };
	} else if (filters.semester && !isAllFilter(filters.semester)) {
		// Fallback for legacy name-based filtering
		semesterQuery = { semesters: { some: { name: { contains: filters.semester } } } };
	} else if (!filters.semesterId && !filters.semester) {
		// No explicit filter in the URL yet - default to whatever the
		// page's own filter Select shows as pre-selected (the semester
		// matching today's date, falling back to the newest one), not just
		// "the newest semester" outright. Those can differ - e.g. a future
		// semester already exists but has no members yet - and blindly
		// querying the newest one made a fresh page load show "no
		// results" even though the visible filter looked normal.
		const semesters = await getAllSemestersUtil();
		const defaultSemesterId = getSelectedSemesterId(rawFilters, semesters);
		if (defaultSemesterId && !isAllSemestersValue(defaultSemesterId)) {
			semesterQuery = { semesters: { some: { id: defaultSemesterId } } };
		}
	}

	const userSearch = filters.user || "";

	return {
		OR: [{ name: { contains: userSearch, mode: "insensitive" as const } }],
		AND: { ...semesterQuery },
	} satisfies Prisma.UserWhereInput;
}

export async function getFilteredUsers(rawFilters: SearchParamsLike) {
	return await action(async () => {
		noStore();

		const validation = FilterSchema.safeParse(rawFilters);
		const validatedFilters = validation.success ? validation.data : {};

		// role: kept as a list (not collapsed to one value like the others above) -
		// it's a checkbox popover, not a single-value filter. Values are
		// validated against ROLES rather than trusted as-is, same as any other
		// raw querystring input. An empty list means unfiltered.
		const rawRoles = Array.isArray(validatedFilters.role)
			? validatedFilters.role
			: validatedFilters.role
				? [validatedFilters.role]
				: [];
		const validRoles = new Set<string>(Object.values(ROLES));
		const roleValues = rawRoles.filter((role): role is Role => validRoles.has(role));
		const roleQuery: Prisma.UserWhereInput = roleValues.length > 0 ? { role: { in: roleValues } } : {};

		const baseWhere = await getUserSearchAndSemesterWhere(rawFilters);

		return await prisma.user.findMany({
			where: {
				...baseWhere,
				AND: { ...baseWhere.AND, ...roleQuery },
			},
			orderBy: {
				name: "asc",
			},
			select: {
				id: true,
				name: true,
				image: true,
				role: true,
				pronouns: true,
			},
		});
	});
}

// Counts per role for RoleFilterPopover - respects the same search+semester
// filters getFilteredUsers does, but never the role filter itself (picking
// "Student" shouldn't make every other role's count vanish from the list).
export async function getUserRoleCounts(rawFilters: SearchParamsLike) {
	return await action(async () => {
		noStore();

		const where = await getUserSearchAndSemesterWhere(rawFilters);

		const [total, grouped] = await Promise.all([
			prisma.user.count({ where }),
			prisma.user.groupBy({ by: ["role"], where, _count: true }),
		]);

		const counts: Record<string, number> = { all: total };
		for (const role of Object.values(ROLES)) counts[role] = 0;
		for (const group of grouped) counts[group.role] = group._count;

		return counts;
	});
}

export async function editUser(formData: UserFormValues) {
	return await action(async () => {
		const validation = UserSchema.safeParse(formData);
		if (!validation.success) {
			throw new Error(validation.error.issues[0].message);
		}
		const validatedFields = validation.data;
		const { id, name, about, image, email, link, links, pronouns, role, semesterIds, semesterCodes } = validatedFields;
		const hasSemesterCodes = Array.isArray(formData.semesterCodes);
		const serializedLinks = serializeUserLinks(links?.length ? links : link);
		
		const { user: currentUser, isAdmin } = await getAuthSession();
		
		// Permission check: Admin or user editing themselves
		if (!isAdmin && currentUser?.id !== id) {
			throw new Error("Unauthorized: You can only edit your own profile.");
		}

		try {
			const previousUser = await prisma.user.findUnique({
				where: { id: id! },
				select: { image: true },
			});

			const updatedUser = await prisma.$transaction(async (tx) => {
				// Only admins can change admin status or semesters
				const data: Prisma.UserUpdateInput = { name, about, image, link: serializedLinks, pronouns, email };
				if (isAdmin) {
					const resolvedSemesterIds = await getSemesterIdsForUserInput(
						tx,
						hasSemesterCodes ? semesterCodes : undefined,
						semesterIds,
					);

					data.role = role;
					data.semesters = {
						set: resolvedSemesterIds.map((id) => ({ id })),
					};
				}

				return await tx.user.update({
					where: { id: id! },
					data,
				});
			});

			// Now that the new image path is safely committed, clean up the
			// old file — but only if no other user row still points at it.
			// Storage is content-addressed (filename = hash of the bytes), so
			// two users can legitimately share one file if they uploaded the
			// same image.
			if (previousUser?.image && previousUser.image !== updatedUser.image) {
				const stillReferenced = await prisma.user.count({ where: { image: previousUser.image } });
				if (stillReferenced === 0) {
					await deleteStoredUserImage(previousUser.image).catch((error) => {
						console.error(`Failed to delete orphaned user image "${previousUser.image}":`, error);
					});
				}
			}

			revalidatePath("/users");
			revalidatePath("/individual");
			revalidatePath("/semester");
			revalidatePath("/thursdays");
			return updatedUser;
		} catch (error) {
			if (isUniqueConstraintError(error)) {
				throw new Error("A user with this email already exists.");
			}
			throw error;
		}
	});
}

export async function addUser(formData: UserFormValues) {
	return await action(async () => {
		await ensureAdmin();

		const validation = UserSchema.safeParse(formData);
		if (!validation.success) {
			throw new Error(validation.error.issues[0].message);
		}
		const validatedFields = validation.data;
		const { semesterIds, semesterCodes, links, link, ...userData } = validatedFields;
		const hasSemesterCodes = Array.isArray(formData.semesterCodes);
		const serializedLinks = serializeUserLinks(links?.length ? links : link);

		try {
			const newUser = await prisma.$transaction(async (tx) => {
				const resolvedSemesterIds = await getSemesterIdsForUserInput(
					tx,
					hasSemesterCodes ? semesterCodes : undefined,
					semesterIds,
				);

				return await tx.user.create({
					data: {
						...userData,
						link: serializedLinks,
						semesters: {
							connect: resolvedSemesterIds.map((id) => ({ id })),
						},
					},
				});
			});
			revalidatePath("/individual");
			revalidatePath("/users");
			revalidatePath("/semester");
			revalidatePath("/thursdays");
			return newUser;
		} catch (error) {
			if (isUniqueConstraintError(error)) {
				throw new Error("A user with this email already exists.");
			}
			throw error;
		}
	});
}

export async function removeUser(user: { id: string }) {
	return await action(async () => {
		await ensureAdmin();

		const deletedUser = await prisma.user.delete({
			where: { id: user.id },
		});

		// Same orphan risk as a re-upload: clean up the departing user's
		// image, but only if no other row still points at that same
		// content-addressed file.
		if (deletedUser.image) {
			const stillReferenced = await prisma.user.count({ where: { image: deletedUser.image } });
			if (stillReferenced === 0) {
				await deleteStoredUserImage(deletedUser.image).catch((error: unknown) => {
					console.error(`Failed to delete orphaned user image "${deletedUser.image}":`, error);
				});
			}
		}

		revalidatePath("/individual");
		revalidatePath("/users");
		return { success: true };
	});
}

export async function handleImageUpload(file: File) {
	await ensureAdmin();
	const { publicPath } = await storeUserImage(file);
	return publicPath;
}
