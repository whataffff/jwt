"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type AuthResponse = {
  token?: string;
  message?: string;
};

type VerifyResponse = {
  valid?: boolean;
};

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [showRegisterHint, setShowRegisterHint] = useState<boolean>(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5432";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setShowRegisterHint(false);

    try {
      const response = await fetch(`${API_URL}/auth/auth`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as AuthResponse;

      if (!response.ok) {
        setMessage(data.message || "Ошибка входа");
        setShowRegisterHint(true);
        return;
      }

      const token = data.token;
      if (!token) {
        setMessage("Сервер не вернул JWT");
        setShowRegisterHint(true);
        return;
      }

      const verifyResponse = await fetch(`${API_URL}/auth/verify`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const verifyData = (await verifyResponse.json()) as VerifyResponse;
      if (!verifyResponse.ok || !verifyData.valid) {
        setMessage("JWT не прошел проверку");
        setShowRegisterHint(true);
        return;
      }

      localStorage.setItem("jwtToken", token);
      router.push("/main");
    } catch (_error) {
      setMessage("Не удалось подключиться к серверу");
      setShowRegisterHint(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
      <h1 style={{ marginBottom: 8 }}>Авторизация</h1>
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <span style={{ padding: "8px 12px", border: "1px solid #333", borderRadius: 8 }}>
          Войти
        </span>
        <Link href="/register" style={{ padding: "8px 12px" }}>
          Зарегистрироваться
        </Link>
      </div>
      <p style={{ marginBottom: 20, opacity: 0.8 }}>
        Введите логин и пароль. После проверки JWT вы попадете на страницу Main.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: 10, fontSize: 16 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: 10, fontSize: 16 }}
        />
        <button type="submit" disabled={loading} style={{ padding: 12, fontSize: 16 }}>
          {loading ? "Проверяем..." : "Войти"}
        </button>
      </form>

      {message && <p style={{ marginTop: 16 }}>{message}</p>}
      {showRegisterHint && (
        <p style={{ marginTop: 12 }}>
          Не получается войти? Перейдите на страницу <Link href="/register">регистрации</Link>.
        </p>
      )}
    </main>
  );
}
