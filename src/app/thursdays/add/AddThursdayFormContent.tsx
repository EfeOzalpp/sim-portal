import { redirect } from "next/navigation";
import { auth } from "@/authentication";
import { getAllUsers } from "@/actions/users";
import { getAllSemesters } from "@/actions/semesters";
import { createThursdayWithProductions, getPresentationTagSuggestions, getProductionTagSuggestions } from "@/actions/thursdays";
import ThursdayForm from "@/app/thursdays/composition/forms";
import type { ThursdayWithProductionsInput } from "@/actions/schemas";
import { isAdminRole } from "@/constants/roles";
import { THURSDAY_MODAL_PARAMS } from "@/constants/modal-params";

export default async function AddThursdayFormContent() {
	const session = await auth();
	const isAdmin = isAdminRole(session?.user?.role);

	if (!isAdmin) {
		redirect("/thursdays");
	}

	const [usersResult, semestersResult, tagSuggestionsResult, productionTagSuggestionsResult] = await Promise.all([
		getAllUsers(),
		getAllSemesters(),
		getPresentationTagSuggestions(),
		getProductionTagSuggestions(),
	]);
	const users = usersResult.success ? usersResult.data : [];
	const semesters = semestersResult.success ? semestersResult.data : [];
	const suggestedTags = tagSuggestionsResult.success ? tagSuggestionsResult.data : [];
	const suggestedProductionTags = productionTagSuggestionsResult.success ? productionTagSuggestionsResult.data : [];

	async function onSubmitAddThursday(data: ThursdayWithProductionsInput) {
		"use server";

		const result = await createThursdayWithProductions(data);
		if (result.success) {
			redirect(`/thursdays?${THURSDAY_MODAL_PARAMS.view}=${result.data.id}`);
		}
		return result;
	}

	return (
		<ThursdayForm
			users={users}
			semesters={semesters}
			suggestedTags={suggestedTags}
			suggestedProductionTags={suggestedProductionTags}
			onSubmit={onSubmitAddThursday}
		/>
	);
}
