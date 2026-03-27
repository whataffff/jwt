"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type RegisterResponse = {
  message?: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5432";

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as RegisterResponse;
      if (!response.ok) {
        setMessage(data.message || "Ошибка регистрации");
        return;
      }

      setMessage("Регистрация успешна. Теперь выполните вход.");
      setTimeout(() => {
        router.push("/");
      }, 700);
    } catch (_error) {
      setMessage("Не удалось подключиться к серверу");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
      <h1 style={{ marginBottom: 8 }}>Регистрация</h1>
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <Link href="/" style={{ padding: "8px 12px" }}>
          Войти
        </Link>
        <span style={{ padding: "8px 12px", border: "1px solid #333", borderRadius: 8 }}>
          Зарегистрироваться
        </span>
      </div>
      <p style={{ marginBottom: 20, opacity: 0.8 }}>
        Создайте аккаунт, затем выполните вход и получите JWT.
      </p>

      <form onSubmit={handleRegister} style={{ display: "grid", gap: 12 }}>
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
          {loading ? "Регистрируем..." : "Зарегистрироваться"}
        </button>
      </form>

      {message && <p style={{ marginTop: 16 }}>{message}</p>}
    </main>
  );
}
