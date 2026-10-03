import { Router } from "express";

const router = Router();
const branches = new Set(["CSE", "CS", "IT", "ECE"]);
let students = [];

function validateStudent(body, currentId) {
  const input = body && typeof body === "object" ? body : {};
  const id = Number(input.id);
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const branch = typeof input.branch === "string" ? input.branch : "";
  const semester = Number(input.semester);
  const mobile = typeof input.mobile === "string" ? input.mobile.trim() : "";

  if (!Number.isSafeInteger(id) || id < 1)
    return "Student ID must be a positive whole number.";
  if (!name || name.length > 80)
    return "Name is required and must be 80 characters or fewer.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return "Enter a valid email address.";
  if (!branches.has(branch)) return "Branch must be CSE, CS, IT or ECE.";
  if (!Number.isInteger(semester) || semester < 1 || semester > 8)
    return "Semester must be between 1 and 8.";
  if (!/^\d{10}$/.test(mobile))
    return "Mobile number must contain exactly 10 digits.";
  if (students.some((student) => student.id === id && student.id !== currentId))
    return "A student with this ID already exists.";

  return { id, name, email, branch, semester, mobile };
}

router.get("/", (req, res) => res.json(students));

router.get("/:id", (req, res) => {
  const student = students.find(
    (record) => record.id === Number(req.params.id),
  );
  if (!student)
    return res.status(404).json({ message: "No student found with that ID." });
  return res.json(student);
});

router.post("/", (req, res) => {
  const student = validateStudent(req.body);
  if (typeof student === "string")
    return res.status(400).json({ message: student });
  students.push(student);
  return res
    .status(201)
    .json({ message: "Student added successfully.", student });
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = students.findIndex((student) => student.id === id);
  if (index === -1)
    return res.status(404).json({ message: "No student found with that ID." });
  const student = validateStudent({ ...req.body, id }, id);
  if (typeof student === "string")
    return res.status(400).json({ message: student });
  students[index] = student;
  return res.json({ message: "Student updated successfully.", student });
});

router.delete("/:id", (req, res) => {
  const index = students.findIndex(
    (student) => student.id === Number(req.params.id),
  );
  if (index === -1)
    return res.status(404).json({ message: "No student found with that ID." });
  const [student] = students.splice(index, 1);
  return res.json({ message: "Student deleted successfully.", student });
});

export default router;
