import { useEffect, useState } from "react";

export function useUserRole(userId: string | number) {
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const response = await fetch(
          `https://e686-2607-fea8-2829-f000-115-73c5-854-932d.ngrok-free.app/api/user/${userId}`
        );
        const data = await response.json();
        setRole(data.role); // assuming the backend returns { role: "admin" }
      } catch (error) {
        console.error("Error fetching user role:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRole();
  }, [userId]);

  return { role, loading };
}
