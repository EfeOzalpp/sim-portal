import { notFound, redirect } from "next/navigation";

import { auth } from "@/authentication";
import {
	editUser,
	getAllSemesters,
	getUser,
	handleImageUpload,
	removeUser,
} from "@/actions/users";
import { getCurrentUser } from "@/actions/auth";
import UserForm from "@/app/users/composition/forms";
import type { UserFormData } from "@/app/users/composition/forms/user.transformers";
import { isAdminRole } from "@/constants/roles";

interface EditUserFormContentProps {
	userId: string;
	showDangerZone?: boolean;
	redirectHref?: string;
}

export default async function EditUserFormContent({
	userId,
	showDangerZone = true,
	redirectHref,
}: EditUserFormContentProps) {
	const result = await getUser(userId);
	if (!result.success) {
		notFound();
	}

	const user = result.data;
	const currentUser = await getCurrentUser();
	if (!currentUser) return null;

	const session = await auth();
	const isAdmin = isAdminRole(session?.user?.role);
	const semesters = await getAllSemesters();

	async function onSubmitEditUser(data: UserFormData) {
		"use server";

		// A newly picked photo arrives as a File: upload it and save its path instead.
		const image = typeof data.image === "object" && data.image.size > 0
			? await handleImageUpload(data.image)
			: typeof data.image === "string" ? data.image : undefined;

		const result = await editUser({ ...data, image });
		if (result.success) {
			redirect(redirectHref || `/users?profileUserId=${result.data.id}`);
		}
		return result;
	}

	async function onSubmitRemoveUser(data: { id: string }) {
		"use server";

		const result = await removeUser(data);
		if (result.success) {
			redirect("/");
		}
		return result;
	}

	return (
		<UserForm
			onSubmit={onSubmitEditUser}
			onRemove={showDangerZone ? onSubmitRemoveUser : undefined}
			user={user}
			isCurrentUserAdmin={isAdmin}
			allSemesters={semesters}
		/>
	);
}
