import { useEffect, useMemo, useState } from "react";
import type { UserData } from "./usersApi";
import { getUsers } from "./usersApi";
import { fuzzySearch } from "../utils";

interface UserSelectorProps {
    selectedUserId: number;
    /**
     * undefined disables editing
     */
    onUserChange?: (user: UserData) => void | undefined;
}

export default function UserSelector({ selectedUserId, onUserChange }: UserSelectorProps) {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | undefined>();
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        getUsers(undefined, controller)
            .then(data => {
                setUsers(data);
                setError(undefined);
            })
            .catch(err => {
                console.error(err);
                setError("Fehler beim laden der Nutzer");
            })
            .finally(() => setLoading(false));

        return () => controller.abort();
    }, []);

    const filteredUsers = useMemo(() => users.filter(user => fuzzySearch(user.name, searchTerm)), [users, searchTerm]);

    if (loading) return <p>Nutzer werden geladen...</p>;
    if (error) return <p>{error}</p>;



    return (
        <div className="form-group user-selection">
            {
                onUserChange &&
                <input
                type="text"
                placeholder="Nutzer suchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
                />
            }
            <label>Nutzer</label>
            <select
                value={selectedUserId}
                disabled={!onUserChange}
                onChange={(e) => {
                const user = users.find(u => u.id === Number(e.target.value));
                if (user) onUserChange(user);
            }}>
                <option value="">-- Nutzer wählen --</option>
                {filteredUsers.map(user => (
                    <option key={user.id} value={user.id}>
                        {user.name}
                    </option>
                ))}
            </select>
        </div>
    );
}
