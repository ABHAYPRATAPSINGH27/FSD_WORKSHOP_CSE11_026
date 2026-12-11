import express from "express";
const app = express();
const PORT = 3000;

app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

app.get("/api/get employee by id/:id", (req, res) => {
            res.json({ message: "Employee retrieved successfully" });
        });

app.post("/api/add employee", (req, res) => {
            res.json({ message: "Employee added successfully" });
        });
app.put("/api/update employee by id/:id", (req, res) => {
            res.json({ message: "Employee updated successfully" });
        });

app.delete("/api/delete employee by id/:id", (req, res) => {
            res.json({ message: "Employee deleted successfully" });
        });
