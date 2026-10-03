import express from "express";
import studentRoutes from "./routes/studentRoutes.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use("/api/students", studentRoutes);

app.listen(port, () => {
  console.log(`Student API listening on http://localhost:${port}`);
});
