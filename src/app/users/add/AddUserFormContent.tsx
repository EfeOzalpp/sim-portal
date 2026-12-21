import { redirect } from "next/navigation";
import { auth } from "@/authentication";
import { addUser, getAllSemesters, handleImageUpload } from "@/actions/users";
import UserForm from "@/app/users/composition/forms";
import type { UserFormData } from "@/app/users/composition/forms/user.transformers";
import { isAdminRole } from "@/constants/roles";
import { USER_MODAL_PARAMS } from "@/constants/modal-params";

export default async function AddUserFormContent() {
	const session = await auth();
	const isAdmin = isAdminRole(session?.user?.role);
	const semesters = await getAllSemesters();

	async function onSubmitAddUser(data: UserFormData) {
		"use server";

		// A newly picked photo arrives as a File: upload it and save its path instead.
		const image = typeof data.image === "object" && data.image.size > 0
			? await handleImageUpload(data.image)
			: "/face.jpg";

		const result = await addUser({ ...data, image });
		if (result.success) {
			redirect(`/users?${USER_MODAL_PARAMS.profile}=${result.data.id}`);
		}
		return result;
	}

	if (!isAdmin) {
		redirect("/users/");
	}

	return (
		<UserForm
			onSubmit={onSubmitAddUser}
			isCurrentUserAdmin={isAdmin}
			allSemesters={semesters}
		/>
	);
}
