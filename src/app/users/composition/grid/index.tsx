// Actions
import { getFilteredUsers } from "@/actions/users";
import { getSearchParamValue, type SearchParamsLike } from "@/components/domain/filters/semester-filter";

// Composition
import UserCardGrid from "@/app/users/composition/grid/UserCardGrid";

interface UsersListProps {
	filters: SearchParamsLike;
	isAdmin?: boolean;
}

export default async function UsersList({ filters, isAdmin = false }: UsersListProps) {
	const result = await getFilteredUsers(filters);
	const users = result.success ? result.data : [];
	const searchTerm = getSearchParamValue(filters?.user);

	if (users.length < 1 && !isAdmin) {
		return <div className="p-4 text-[var(--label-text)]">{searchTerm ? `No people match “${searchTerm}”` : "No people to show"}</div>;
	}

	return <UserCardGrid users={users} isAdmin={isAdmin} searchTerm={searchTerm} />;
}
