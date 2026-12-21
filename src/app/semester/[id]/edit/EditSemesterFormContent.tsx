import { editSemester, getAllSemesters, getSemester } from "@/actions/semesters";
import { getAllUsers } from "@/actions/users";
import SemesterForm from "@/app/semester/composition/forms";
import type { SemesterPayload } from "@/app/semester/composition/forms/semester.transformers";
import { notFound, redirect } from "next/navigation";

interface EditSemesterFormContentProps {
	semesterId: string;
}

export default async function EditSemesterFormContent({
	semesterId,
}: EditSemesterFormContentProps) {
	const result = await getSemester(semesterId);
	if (!result.success) {
		notFound();
	}

	const semester = result.data;

	const usersResult = await getAllUsers();
	const users = usersResult.success ? usersResult.data : [];

	const semestersResult = await getAllSemesters();
	const semesters = semestersResult.success ? semestersResult.data : [];

	async function onSubmitEditSemester(data: SemesterPayload) {
		"use server";

		const result = await editSemester({ ...data, id: semesterId });
		if (result.success) {
			redirect("/semester");
		}
		return result;
	}

	return (
		<SemesterForm
			onSubmit={onSubmitEditSemester}
			semester={semester}
			users={users}
			semesters={semesters}
		/>
	);
}
