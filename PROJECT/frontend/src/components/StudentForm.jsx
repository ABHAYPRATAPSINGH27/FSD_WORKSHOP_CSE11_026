import { useState } from 'react'

const emptyStudent = { id: '', name: '', email: '', branch: 'CSE', semester: '1', mobile: '' }

export default function StudentForm({ student, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(() => student ?? emptyStudent)
  const editing = Boolean(student)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const saved = await onSubmit({ ...form, id: Number(form.id), semester: Number(form.semester) })
    if (saved && !editing) setForm(emptyStudent)
  }

  return (
    <form className="student-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div><p className="eyebrow">{editing ? 'EDIT RECORD' : 'NEW RECORD'}</p><h2>{editing ? 'Update student' : 'Add a student'}</h2></div>
        {editing && <span className="editing-id">ID {student.id}</span>}
      </div>
      <div className="form-grid">
        <label className="field"><span>Student ID</span><input name="id" type="number" min="1" placeholder="e.g. 101" value={form.id} onChange={updateField} required disabled={editing} /></label>
        <label className="field"><span>Full name</span><input name="name" type="text" placeholder="e.g. Rahul Sharma" value={form.name} onChange={updateField} required maxLength="80" /></label>
        <label className="field field-wide"><span>Email address</span><input name="email" type="email" placeholder="name@example.com" value={form.email} onChange={updateField} required maxLength="254" /></label>
        <label className="field"><span>Branch</span><select name="branch" value={form.branch} onChange={updateField} required><option value="CSE">CSE</option><option value="CS">CS</option><option value="IT">IT</option><option value="ECE">ECE</option></select></label>
        <label className="field"><span>Semester</span><select name="semester" value={form.semester} onChange={updateField} required>{Array.from({ length: 8 }, (_, index) => index + 1).map((semester) => <option key={semester} value={semester}>{semester}</option>)}</select></label>
        <label className="field field-wide"><span>Mobile number</span><input name="mobile" type="tel" inputMode="numeric" pattern="[0-9]{10}" title="Enter exactly 10 digits" placeholder="10-digit mobile number" value={form.mobile} onChange={updateField} required /></label>
      </div>
      <div className="form-actions">
        {editing && <button className="button button-quiet" type="button" onClick={onCancel}>Cancel</button>}
        <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : editing ? 'Save changes' : 'Add student'}</button>
      </div>
    </form>
  )
}
