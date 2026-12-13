import { useEffect, useState } from "react";

const navItems = ["Overview", "Employees", "Departments", "Attendance", "Leave", "Payroll"];

function App() {
  const [token, setToken] = useState(localStorage.getItem("hrms-token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("hrms-user") || "null"));
  const [view, setView] = useState("Overview");
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [payroll, setPayroll] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const api = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed.");
    return data;
  };

  useEffect(() => {
    if (!token) return;
    Promise.all([
      api("/api/dashboard"),
      api("/api/employees"),
      api("/api/departments"),
      api("/api/attendance"),
      api("/api/leaves"),
      api("/api/payroll")
    ]).then(([summary, people, teams, records, requests, salary]) => {
      setDashboard(summary); setEmployees(people); setDepartments(teams);
      setAttendance(records); setLeaves(requests); setPayroll(salary);
    }).catch((error) => setNotice(error.message));
  }, [token]);

  async function login(event) {
    event.preventState?.();
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const data = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") })
      }).then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        return result;
      });
      localStorage.setItem("hrms-token", data.token);
      localStorage.setItem("hrms-user", JSON.stringify(data.user));
      setToken(data.token); setUser(data.user);
    } catch (error) { setNotice(error.message); }
  }

  function logout() {
    localStorage.removeItem("hrms-token"); localStorage.removeItem("hrms-user");
    setToken(null); setUser(null);
  }

  async function checkIn() {
    try {
      const record = await api("/api/attendance/checkin", { method: "POST", body: "{}" });
      setAttendance((current) => [record, ...current]);
      setNotice("Check-in recorded successfully.");
    } catch (error) { setNotice(error.message); }
  }

  async function checkOut() {
    try {
      const record = await api("/api/attendance/checkout", { method: "POST", body: "{}" });
      setAttendance((current) => [record, ...current.filter((item) => item._id !== record._id)]);
      setNotice("Check-out recorded successfully.");
    } catch (error) { setNotice(error.message); }
  }

  async function applyLeave(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const leave = await api("/api/leaves", {
        method: "POST",
        body: JSON.stringify({ leaveType: form.get("leaveType"), startDate: form.get("startDate"), endDate: form.get("endDate"), reason: form.get("reason") })
      });
      setLeaves((current) => [leave, ...current]); setNotice("Leave request submitted.");
      event.currentTarget.reset();
    } catch (error) { setNotice(error.message); }
  }

  async function updateLeave(id, status) {
    try {
      const leave = await api(`/api/leaves/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) });
      setLeaves((current) => current.map((item) => item._id === id ? leave : item));
      setNotice(`Leave request ${status.toLowerCase()}.`);
    } catch (error) { setNotice(error.message); }
  }

  if (!token) {
    return (
      <main className="login-page">
        <section className="login-brand">
          <div className="brand-mark">PC</div>
          <p>PEOPLECORE</p>
          <h1>Human Resources,<br />made human.</h1>
          <span>Centralized people operations for growing teams.</span>
        </section>
        <section className="login-card">
          <div className="mobile-brand">PEOPLECORE</div>
          <p className="eyebrow">WELCOME BACK</p>
          <h2>Sign in to your account</h2>
          <form onSubmit={login}>
            <label>Email address<input name="email" type="email" defaultValue="admin@hrms.com" required /></label>
            <label>Password<input name="password" type="password" defaultValue="admin123" required /></label>
            <button className="primary" type="submit">Sign in</button>
          </form>
          {notice && <div className="error-text">{notice}</div>}
          <p className="demo-note">Demo: admin@hrms.com / admin123</p>
        </section>
      </main>
    );
  }

  const visibleEmployees = employees.filter((employee) =>
    `${employee.name} ${employee.employeeId} ${employee.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand"><div className="brand-mark">PC</div><span>PEOPLECORE</span></div>
        <nav>
          {navItems.map((item) => (
            <button key={item} className={view === item ? "active" : ""} onClick={() => setView(item)}>
              <span className="nav-icon">{item.slice(0, 1)}</span>{item}
            </button>
          ))}
        </nav>
        <button className="logout" onClick={logout}>Sign out</button>
      </aside>
      <main className="content">
        <header className="topbar">
          <div><p>WORKSPACE / {view.toUpperCase()}</p><h1>{view}</h1></div>
          <div className="profile"><div><strong>{user?.name}</strong><span>{user?.role}</span></div><div className="avatar">{user?.name?.slice(0, 1)}</div></div>
        </header>
        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}

        {view === "Overview" && (
          <>
            <section className="stats-grid">
              <Stat label="TOTAL EMPLOYEES" value={dashboard?.totalEmployees || 0} detail={`${dashboard?.activeEmployees || 0} active`} />
              <Stat label="DEPARTMENTS" value={dashboard?.departments || 0} detail="Across organization" />
              <Stat label="PRESENT TODAY" value={dashboard?.presentToday || 0} detail="Attendance marked" />
              <Stat label="PENDING LEAVE" value={dashboard?.pendingLeaves || 0} detail="Needs review" />
            </section>
            <section className="overview-grid">
              <div className="panel"><div className="panel-head"><h2>Department distribution</h2><span>Employees</span></div>
                {(dashboard?.departmentCounts || []).map((item) => (
                  <div className="bar-row" key={item.name}><span>{item.name}</span><div className="bar"><i style={{ width: `${Math.max(12, item.count * 25)}%` }} /></div><strong>{item.count}</strong></div>
                ))}
              </div>
              <div className="panel payroll-summary"><p>MONTHLY PAYROLL</p><h2>₹{(dashboard?.monthlyPayroll || 0).toLocaleString("en-IN")}</h2><span>December 2026 estimate</span></div>
            </section>
          </>
        )}

        {view === "Employees" && (
          <section className="panel table-panel">
            <div className="table-tools"><div><p className="eyebrow">DIRECTORY</p><h2>Employee records</h2></div><input className="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees..." /></div>
            <div className="table-wrap"><table><thead><tr><th>Employee</th><th>ID</th><th>Department</th><th>Designation</th><th>Status</th></tr></thead>
              <tbody>{visibleEmployees.map((employee) => <tr key={employee._id}><td><strong>{employee.name}</strong><span>{employee.email}</span></td><td>{employee.employeeId}</td><td>{employee.department?.name || "General"}</td><td>{employee.designation}</td><td><span className={`status ${employee.status?.toLowerCase()}`}>{employee.status}</span></td></tr>)}</tbody>
            </table></div>
          </section>
        )}

        {view === "Departments" && (
          <section className="card-grid">{departments.map((department) => <article className="department-card" key={department._id}><div className="department-icon">{department.name.slice(0, 1)}</div><h2>{department.name}</h2><p>{department.description}</p><span>{employees.filter((employee) => employee.department?._id === department._id).length} employees</span></article>)}</section>
        )}

        {view === "Attendance" && (
          <section className="panel"><div className="attendance-actions"><div><p className="eyebrow">DAILY RECORD</p><h2>Attendance</h2></div><div><button className="secondary" onClick={checkOut}>Check out</button><button className="primary" onClick={checkIn}>Check in</button></div></div>
            <div className="table-wrap"><table><thead><tr><th>Employee</th><th>Date</th><th>Check in</th><th>Check out</th><th>Hours</th><th>Status</th></tr></thead><tbody>{attendance.map((record) => <tr key={record._id}><td>{record.employee?.name || "Rahul Sharma"}</td><td>{record.date ? new Date(record.date).toLocaleDateString() : "Today"}</td><td>{record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-"}</td><td>{record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-"}</td><td>{record.workingHours || "-"}</td><td><span className="status active">{record.status}</span></td></tr>)}</tbody></table></div>
          </section>
        )}

        {view === "Leave" && (
          <section className="leave-layout">
            <form className="panel leave-form" onSubmit={applyLeave}><p className="eyebrow">NEW REQUEST</p><h2>Apply for leave</h2><label>Leave type<select name="leaveType"><option>Casual</option><option>Sick</option><option>Earned</option></select></label><div className="date-row"><label>Start date<input name="startDate" type="date" required /></label><label>End date<input name="endDate" type="date" required /></label></div><label>Reason<textarea name="reason" required /></label><button className="primary" type="submit">Submit request</button></form>
            <div className="panel leave-list"><div className="panel-head"><h2>Leave requests</h2><span>{leaves.length} records</span></div>{leaves.map((leave) => <article className="leave-item" key={leave._id}><div className="leave-avatar">{leave.employee?.name?.slice(0, 1) || "R"}</div><div className="leave-info"><strong>{leave.employee?.name || "Rahul Sharma"}</strong><span>{leave.leaveType} · {new Date(leave.startDate).toLocaleDateString()} to {new Date(leave.endDate).toLocaleDateString()}</span><p>{leave.reason}</p></div>{leave.status === "Pending" && (user.role === "Admin" || user.role === "Manager") ? <div className="leave-actions"><button onClick={() => updateLeave(leave._id, "Rejected")}>Reject</button><button className="approve" onClick={() => updateLeave(leave._id, "Approved")}>Approve</button></div> : <span className={`status ${leave.status.toLowerCase()}`}>{leave.status}</span>}</article>)}</div>
          </section>
        )}

        {view === "Payroll" && (
          <section className="panel table-panel"><div className="table-tools"><div><p className="eyebrow">COMPENSATION</p><h2>Monthly payroll</h2></div></div><div className="table-wrap"><table><thead><tr><th>Employee</th><th>Pay period</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net pay</th></tr></thead><tbody>{payroll.map((record) => <tr key={record._id}><td><strong>{record.employee?.name}</strong></td><td>{record.payPeriod}</td><td>₹{record.basicSalary.toLocaleString("en-IN")}</td><td>₹{record.allowances.toLocaleString("en-IN")}</td><td>₹{record.deductions.toLocaleString("en-IN")}</td><td><strong>₹{record.netPay.toLocaleString("en-IN")}</strong></td></tr>)}</tbody></table></div></section>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value, detail }) {
  return <article className="stat"><p>{label}</p><h2>{value}</h2><span>{detail}</span></article>;
}

export default App;
