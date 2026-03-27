import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { users, Model } from "../models/models";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

type AuthPayload = JwtPayload & {
  userId: number;
  email: string;
};

const verifyToken = (req: Request): AuthPayload | null => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return null;
  if (!JWT_SECRET) throw new Error("JWT_SECRET_MISSING");
  return jwt.verify(token, JWT_SECRET) as AuthPayload;
};

router.post("/register", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || !password) {
      return res.status(400).json({ message: "Обязательные поля" });
    }

    const isAlreadyUser = users.find((c) => c.email === email);
    if (isAlreadyUser) {
      return res.status(409).json({ message: "Пользователь уже существует" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new Model(users.length + 1, email, hashedPassword);
    users.push(user);

    return res.status(201).json({ message: "User registered" });
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ message: err.message });
  }
});

router.post("/auth", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Обязательные поля" });
    }

    const user = users.find((c) => c.email === email);
    if (!user) {
      return res.status(401).json({ message: "Неверный email или пароль" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Неверный email или пароль" });
    }

    if (!JWT_SECRET) {
      return res.status(500).json({ message: "JWT_SECRET не задан в .env" });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "30s",
    });

    return res.json({
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (_error) {
    return res.status(500).json({ message: "Ошибка авторизации" });
  }
});

router.get("/verify", (req: Request, res: Response) => {
  try {
    const decoded = verifyToken(req);
    if (!decoded) {
      return res.status(401).json({ message: "No token" });
    }
    return res.json({ valid: true, user: decoded });
  } catch (error) {
    const err = error as Error;
    if (err.message === "JWT_SECRET_MISSING") {
      return res.status(500).json({ message: "JWT_SECRET не задан в .env" });
    }
    return res.status(401).json({ message: "Ошибка токен не проверен" });
  }
});

router.get("/users", (req: Request, res: Response) => {
  try {
    const decoded = verifyToken(req);
    if (!decoded) {
      return res.status(401).json({ message: "No token" });
    }

    const safeUsers = users.map((user) => ({
      id: user.id,
      email: user.email,
    }));

    return res.json({ users: safeUsers });
  } catch (error) {
    const err = error as Error;
    if (err.message === "JWT_SECRET_MISSING") {
      return res.status(500).json({ message: "JWT_SECRET не задан в .env" });
    }
    return res.status(401).json({ message: "Ошибка токен не проверен" });
  }
});

export default router;
