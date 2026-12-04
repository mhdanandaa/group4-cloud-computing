import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db } from "../data/db.js";
import { tokens } from "../middleware/auth.js";

const router = Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password)
    return res
      .status(400)
      .json({ message: "Username dan password wajib diisi" });
  const user = db.users.find(
    (u) => u.username === username && u.password === password,
  );
  if (!user)
    return res.status(401).json({ message: "Username atau password salah" });
  const token = randomUUID();
  const safe = { username: user.username, name: user.name };
  tokens.set(token, safe);
  res.json({ token, user: safe });
});

router.post("/logout", (req, res) => {
  tokens.delete((req.headers.authorization || "").replace("Bearer ", ""));
  res.status(204).end();
});

export default router;
