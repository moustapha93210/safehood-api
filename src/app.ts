import express, { Request, Response } from "express";

const app = express();

app.use(express.json());

app.get("/ping", (req: Request, res: Response) => {
  res.json({
    message: "SafeHood API running",
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
