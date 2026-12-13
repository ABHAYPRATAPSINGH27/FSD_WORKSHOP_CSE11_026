import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(projectRoot, ".env") });

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "development-only-change-this-secret";

app.use(cors());
app.use(express.json());

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["Admin", "Manager", "Employee"], default: "Employee" },
  active: { type: Boolean, default: true }
}, { timestamps: true });

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String,
  manager: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: String,
  department: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
  designation: { type: String, required: true },
  joiningDate: { type: Date, required: true },
  salary: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

const attendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
  date: { type: Date, required: true },
  checkIn: Date,
  checkOut: Date,
  workingHours: { type: Number, default: 0 },
  status: { type: String, enum: ["Present", "Absent", "Half-Day"], default: "Present" }
});

const leaveSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
  leaveType: { type: String, enum: ["Casual", "Sick", "Earned"], required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, required: true, trim: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }
}, { timestamps: true });

const payrollSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
  payPeriod: { type: String, required: true },
  basicSalary: { type: Number, required: true, min: 0 },
  allowances: { type: Number, default: 0 },
  deductions: { type: Number, default: 0 },
  netPay: { type: Number, required: true }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Department = mongoose.models.Department || mongoose.model("Department", departmentSchema);
const Employee = mongoose.models.Employee || mongoose.model("Employee", employeeSchema);
const Attendance = mongoose.models.Attendance || mongoose.model("Attendance", attendanceSchema);
const Leave = mongoose.models.Leave || mongoose.model("Leave", leaveSchema);
const Payroll = mongoose.models.Payroll || mongoose.model("Payroll", payrollSchema);

let dbConnected = false;

const demoDepartments = [
  { _id: "dept-it", name: "Information Technology", description: "Software and infrastructure" },
  { _id: "dept-hr", name: "Human Resources", description: "People operations" },
  { _id: "dept-finance", name: "Finance", description: "Financial operations" }
];
const demoEmployees = [
  { _id: "emp-101", employeeId: "EMP101", name: "Rahul Sharma", email: "rahul@hrms.com", phone: "9876543210", department: demoDepartments[0], designation: "Software Developer", joiningDate: "2026-01-10", salary: 45000, status: "Active" },
  { _id: "emp-102", employeeId: "EMP102", name: "Priya Patel", email: "priya@hrms.com", phone: "9876543211", department: demoDepartments[1], designation: "HR Executive", joiningDate: "2025-08-15", salary: 38000, status: "Active" },
  { _id: "emp-103", employeeId: "EMP103", name: "Arjun Singh", email: "arjun@hrms.com", phone: "9876543212", department: demoDepartments[2], designation: "Accountant", joiningDate: "2025-11-01", salary: 42000, status: "Active" }
];
let demoLeaves = [
  { _id: "leave-1", employee: demoEmployees[0], leaveType: "Casual", startDate: "2026-12-20", endDate: "2026-12-21", reason: "Personal work", status: "Pending" },
  { _id: "leave-2", employee: demoEmployees[1], leaveType: "Sick", startDate: "2026-12-10", endDate: "2026-12-11", reason: "Medical appointment", status: "Approved" }
];
let demoPayroll = [
  { _id: "pay-1", employee: demoEmployees[0], payPeriod: "2026-12", basicSalary: 45000, allowances: 9000, deductions: 4500, netPay: 49500 },
  { _id: "pay-2", employee: demoEmployees[1], payPeriod: "2026-12", basicSalary: 38000, allowances: 7600, deductions: 3800, netPay: 41800 }
];
let demoAttendance = [];

function signToken(user) {
  return jwt.sign({ id: user._id || user.id, role: user.role, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "8h" });
}

function auth(requiredRoles) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Authentication required." });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      if (requiredRoles && !requiredRoles.includes(req.user.role)) {
        return res.status(403).json({ message: "You do not have permission for this action." });
      }
      next();
    } catch {
      return res.status(401).json({ message: "Invalid or expired session." });
    }
  };
}

app.get("/api/health", (_req, res) => res.json({
  status: "ok",
  database: dbConnected ? "MongoDB connected" : "In-memory demo mode",
  message: "HRMS API is running"
}));

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const { name, email, password, role = "Employee" } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });
    const allowedRole = ["Admin", "Manager", "Employee"].includes(role) ? role : "Employee";
    if (dbConnected) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) return res.status(409).json({ message: "An account already exists with this email." });
      const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: allowedRole });
      return res.status(201).json({ token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }
    return res.status(201).json({ token: signToken({ _id: "demo-user", name, email, role: allowedRole }), user: { id: "demo-user", name, email, role: allowedRole } });
  } catch (error) { next(error); }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
    if (dbConnected) {
      const user = await User.findOne({ email: email.toLowerCase(), active: true });
      if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Invalid email or password." });
      return res.json({ token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }
    if (email.toLowerCase() === "admin@hrms.com" && password === "admin123") {
      const user = { _id: "demo-admin", name: "HR Administrator", email: "admin@hrms.com", role: "Admin" };
      return res.json({ token: signToken(user), user });
    }
    return res.status(401).json({ message: "Use admin@hrms.com / admin123 in demo mode." });
  } catch (error) { next(error); }
});

app.get("/api/employees", auth(), async (req, res, next) => {
  try {
    if (dbConnected) {
      const { search = "", department, status } = req.query;
      const filter = {};
      if (department) filter.department = department;
      if (status) filter.status = status;
      if (search) filter.$or = [{ name: new RegExp(search, "i") }, { employeeId: new RegExp(search, "i") }, { email: new RegExp(search, "i") }];
      return res.json(await Employee.find(filter).populate("department").sort({ name: 1 }));
    }
    const search = String(req.query.search || "").toLowerCase();
    const records = demoEmployees.filter((employee) =>
      (!search || employee.name.toLowerCase().includes(search) || employee.employeeId.toLowerCase().includes(search) || employee.email.includes(search)) &&
      (!req.query.status || employee.status === req.query.status)
    );
    res.json(records);
  } catch (error) { next(error); }
});

app.post("/api/employees", auth(["Admin", "Manager"]), async (req, res, next) => {
  try {
    if (dbConnected) {
      const employee = await Employee.create(req.body);
      return res.status(201).json(await employee.populate("department"));
    }
    if (!req.body.name || !req.body.email || !req.body.employeeId || !req.body.designation) {
      return res.status(400).json({ message: "Employee ID, name, email and designation are required." });
    }
    const department = demoDepartments.find((item) => item._id === req.body.department) || demoDepartments[0];
    const employee = { _id: `emp-${Date.now()}`, ...req.body, department, status: req.body.status || "Active" };
    demoEmployees.push(employee);
    res.status(201).json(employee);
  } catch (error) { next(error); }
});

app.put("/api/employees/:id", auth(["Admin", "Manager"]), async (req, res, next) => {
  try {
    if (dbConnected) return res.json(await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("department"));
    const index = demoEmployees.findIndex((employee) => employee._id === req.params.id);
    if (index === -1) return res.status(404).json({ message: "Employee not found." });
    const department = demoDepartments.find((item) => item._id === req.body.department) || demoEmployees[index].department;
    demoEmployees[index] = { ...demoEmployees[index], ...req.body, department };
    res.json(demoEmployees[index]);
  } catch (error) { next(error); }
});

app.delete("/api/employees/:id", auth(["Admin"]), async (req, res, next) => {
  try {
    if (dbConnected) {
      const employee = await Employee.findByIdAndDelete(req.params.id);
      if (!employee) return res.status(404).json({ message: "Employee not found." });
      return res.json({ message: "Employee deleted successfully." });
    }
    const index = demoEmployees.findIndex((employee) => employee._id === req.params.id);
    if (index === -1) return res.status(404).json({ message: "Employee not found." });
    demoEmployees.splice(index, 1);
    res.json({ message: "Employee deleted successfully." });
  } catch (error) { next(error); }
});

app.get("/api/departments", auth(), async (_req, res, next) => {
  try {
    res.json(dbConnected ? await Department.find().populate("manager").sort({ name: 1 }) : demoDepartments);
  } catch (error) { next(error); }
});

app.post("/api/departments", auth(["Admin"]), async (req, res, next) => {
  try {
    if (!req.body.name) return res.status(400).json({ message: "Department name is required." });
    if (dbConnected) return res.status(201).json(await Department.create(req.body));
    const department = { _id: `dept-${Date.now()}`, name: req.body.name, description: req.body.description || "" };
    demoDepartments.push(department);
    res.status(201).json(department);
  } catch (error) { next(error); }
});

app.post("/api/attendance/checkin", auth(["Admin", "Manager", "Employee"]), (req, res) => {
  const employeeId = req.body.employeeId || demoEmployees[0]._id;
  const record = { _id: `att-${Date.now()}`, employee: demoEmployees.find((item) => item._id === employeeId) || demoEmployees[0], date: new Date(), checkIn: new Date(), checkOut: null, workingHours: 0, status: "Present" };
  demoAttendance.unshift(record);
  res.status(201).json(record);
});

app.post("/api/attendance/checkout", auth(["Admin", "Manager", "Employee"]), (req, res) => {
  const record = demoAttendance.find((item) => !item.checkOut) || demoAttendance[0];
  if (!record) return res.status(404).json({ message: "No active attendance record found." });
  record.checkOut = new Date();
  record.workingHours = Number(((record.checkOut - record.checkIn) / 3600000).toFixed(2));
  res.json(record);
});

app.get("/api/attendance", auth(), (_req, res) => res.json(demoAttendance));

app.get("/api/leaves", auth(), (_req, res) => res.json(demoLeaves));

app.post("/api/leaves", auth(["Admin", "Manager", "Employee"]), (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.body;
  if (!leaveType || !startDate || !endDate || !reason) return res.status(400).json({ message: "Complete all leave details." });
  if (new Date(endDate) < new Date(startDate)) return res.status(400).json({ message: "End date cannot be before start date." });
  const leave = { _id: `leave-${Date.now()}`, employee: demoEmployees[0], leaveType, startDate, endDate, reason, status: "Pending" };
  demoLeaves.unshift(leave);
  res.status(201).json(leave);
});

app.put("/api/leaves/:id/status", auth(["Admin", "Manager"]), (req, res) => {
  if (!["Approved", "Rejected"].includes(req.body.status)) return res.status(400).json({ message: "Status must be Approved or Rejected." });
  const leave = demoLeaves.find((item) => item._id === req.params.id);
  if (!leave) return res.status(404).json({ message: "Leave request not found." });
  leave.status = req.body.status;
  res.json(leave);
});

app.get("/api/payroll", auth(), (_req, res) => res.json(demoPayroll));

app.post("/api/payroll", auth(["Admin"]), (req, res) => {
  const { employeeId, payPeriod, basicSalary, allowances = 0, deductions = 0 } = req.body;
  const employee = demoEmployees.find((item) => item._id === employeeId) || demoEmployees[0];
  const payroll = { _id: `pay-${Date.now()}`, employee, payPeriod, basicSalary: Number(basicSalary), allowances: Number(allowances), deductions: Number(deductions), netPay: Number(basicSalary) + Number(allowances) - Number(deductions) };
  demoPayroll.unshift(payroll);
  res.status(201).json(payroll);
});

app.get("/api/dashboard", auth(), (_req, res) => {
  res.json({
    totalEmployees: demoEmployees.length,
    activeEmployees: demoEmployees.filter((item) => item.status === "Active").length,
    departments: demoDepartments.length,
    presentToday: demoAttendance.filter((item) => item.status === "Present").length,
    pendingLeaves: demoLeaves.filter((item) => item.status === "Pending").length,
    monthlyPayroll: demoPayroll.reduce((sum, item) => sum + item.netPay, 0),
    departmentCounts: demoDepartments.map((department) => ({
      name: department.name,
      count: demoEmployees.filter((employee) => employee.department._id === department._id).length
    }))
  });
});

app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found." }));

app.use(express.static(path.join(projectRoot, "frontend", "dist")));
app.get("/{*splat}", (_req, res) => res.sendFile(path.join(projectRoot, "frontend", "dist", "index.html")));

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.code === 11000) return res.status(409).json({ message: "A record with this value already exists." });
  if (error.name === "ValidationError") return res.status(400).json({ message: Object.values(error.errors)[0]?.message || "Invalid data." });
  res.status(500).json({ message: "An unexpected server error occurred." });
});

async function start() {
  const mongoUri = process.env.MONGO_URI;
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 4000 });
      dbConnected = true;
      console.log("MongoDB connected");
    } catch (error) {
      console.warn(`MongoDB unavailable (${error.message}); starting in demo mode`);
    }
  } else {
    console.warn("MONGO_URI not set; starting in demo mode");
  }
  app.listen(PORT, () => console.log(`HRMS running at http://localhost:${PORT}`));
}

start();