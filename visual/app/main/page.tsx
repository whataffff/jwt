"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SafeUser = {
  id: number;
  email: string;
};

type VerifyResponse = {
  valid?: boolean;
  user?: SafeUser;
};

type UsersResponse = {
  users?: SafeUser[];
};

export default function MainPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "unauthorized" | "error" | "ok">("loading");
  const [user, setUser] = useState<SafeUser | null>(null);
  const [usersList, setUsersList] = useState<SafeUser[]>([]);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5432";

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("jwtToken");
      if (!token) {
        setStatus("unauthorized");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/verify`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = (await response.json()) as VerifyResponse;
        if (!response.ok || !data.valid) {
          localStorage.removeItem("jwtToken");
          setStatus("unauthorized");
          return;
        }

        setUser(data.user || null);
        const usersResponse = await fetch(`${API_URL}/auth/users`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const usersData = (await usersResponse.json()) as UsersResponse;
        if (usersResponse.ok && Array.isArray(usersData.users)) {
          setUsersList(usersData.users);
        }
        setStatus("ok");
      } catch (_error) {
        setStatus("error");
      }
    };

    checkAuth();
  }, [API_URL]);

  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    router.push("/");
  };

  if (status === "loading") {
    return (
      <main style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>Проверка JWT...</main>
    );
  }

  if (status === "unauthorized") {
    return (
      <main style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
        <h1>Доступ запрещен</h1>
        <p>Токен отсутствует или недействителен.</p>
        <p>
          Перейдите на <Link href="/">страницу входа</Link> или{" "}
          <Link href="/register">зарегистрируйтесь</Link>.
        </p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
        <h1>Ошибка проверки</h1>
        <p>Не удалось связаться с сервером авторизации.</p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
      <h1>Main</h1>
      <p>Вы успешно вошли на сайт.</p>
      {user?.email && <p>Пользователь: {user.email}</p>}
      <h2 style={{ marginTop: 20 }}>Все зарегистрированные users</h2>
      {usersList.length === 0 ? (
        <p>Пока нет зарегистрированных пользователей.</p>
      ) : (
        <ul>
          {usersList.map((item) => (
            <li key={item.id}>
              #{item.id} - {item.email}
            </li>
          ))}
        </ul>
      )}
      <button onClick={handleLogout} style={{ marginTop: 12, padding: "10px 14px" }}>
        Выйти
      </button>
    </main>
  );
}
