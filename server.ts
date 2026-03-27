import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

const port = process.env.PORT ? Number(process.env.PORT) : 5432;

app.listen(port, () => {
  console.log(`Express server listening on http://localhost:${port}`);
});
