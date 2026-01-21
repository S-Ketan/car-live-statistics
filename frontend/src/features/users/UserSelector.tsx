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
    const [opened, setOpened] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        getUsers(undefined, controller)
            .then(data => {
                setUsers(data);
                setError(undefined);
                const selectedUser = data.find(u => u.id === selectedUserId);
                if (selectedUser) {
                    setSearchTerm(selectedUser.name);
                }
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

    if (!onUserChange) {
        return (
            <div className="form-group user-selection">
                <label>Nutzer</label>
                <div className="form-control">
                    {users.find(u => u.id === selectedUserId)?.name || "-- Nutzer wählen --"}
                </div>
            </div>
        );
    }


    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlightedIndex((highlightedIndex + 1) % filteredUsers.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlightedIndex((highlightedIndex - 1 + filteredUsers.length) % filteredUsers.length);
        } else if (e.key === "Enter" && filteredUsers[highlightedIndex]) {
            e.preventDefault();
            onUserChange?.(filteredUsers[highlightedIndex]);
            setOpened(false);
            setSearchTerm(filteredUsers[highlightedIndex].name);
        } else if (e.key === "Escape") {
            e.preventDefault();
            setOpened(false);
            setSearchTerm("");
        }
    };

    // Editable dropdown mode
    return (
        <div className="form-group user-selection">
            <label>Nutzer</label>
            <div style={{ position: "relative" }}>
                <input
                    type="text"
                    placeholder="Nutzer suchen..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setHighlightedIndex(0);
                        setOpened(true);
                    }}
                    onKeyDown={onKeyDown}
                    onFocus={() => setOpened(true)}
                    onBlur={() => setOpened(false)}
                    className="form-control"
                />
                {opened && (
                    <ul style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        right: 0,
                        margin: 0,
                        padding: 0,
                        maxHeight: "300px",
                        overflow: "scroll",
                        zIndex: 1000
                    }}>
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map((user, idx) => (
                                <li
                                    key={user.id}
                                    onMouseDown={() => { // ordering fix because onClick gets called after onBlur of input, thus element vanishes
                                        onUserChange(user);
                                        setOpened(false);
                                        setSearchTerm(user.name);
                                    }}
                                    style={{
                                        listStyle: "none",
                                        padding: "0.5em",
                                        cursor: "pointer",
                                        backgroundColor: idx === highlightedIndex ? "var(--accent-pink)" : "gray",
                                    }}
                                    onMouseEnter={() => setHighlightedIndex(idx)}
                                >
                                    {user.name}
                                </li>
                            ))
                        ) : (
                            <li>
                                Keine Nutzer gefunden
                            </li>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );
}
