import { useEffect, useMemo, useState } from 'react'
import SearchStudent from './components/SearchStudent.jsx'
import StudentForm from './components/StudentForm.jsx'
import StudentList from './components/StudentList.jsx'
import './student-management.css'

function App() {
  const [students, setStudents] = useState([])
  const [editingStudent, setEditingStudent] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    fetch('/api/students')
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Could not fetch students.')
        setStudents(data)
      })
      .catch((error) => setNotice({ type: 'error', text: error.message || 'Could not connect to the student server.' }))
      .finally(() => setLoading(false))
  }, [])

  const visibleStudents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    if (!query) return students
    return students.filter((student) => String(student.id).includes(query) || student.name.toLocaleLowerCase().includes(query))
  }, [students, search])

  async function saveStudent(student) {
    setSubmitting(true)
    setNotice(null)
    const editingId = editingStudent?.id
    try {
      const response = await fetch(editingId ? `/api/students/${editingId}` : '/api/students', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(student),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Unable to save student.')
      if (editingId) {
        setStudents((current) => current.map((record) => record.id === editingId ? result.student : record))
        setNotice({ type: 'success', text: 'Student details updated.' })
        setEditingStudent(null)
      } else {
        setStudents((current) => [...current, result.student].sort((first, second) => first.id - second.id))
        setNotice({ type: 'success', text: 'Student added successfully.' })
      }
      return true
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'Unable to save student.' })
      return false
    } finally {
      setSubmitting(false)
    }
  }

  async function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name} (ID ${student.id})? This cannot be undone.`)) return
    setNotice(null)
    try {
      const response = await fetch(`/api/students/${student.id}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Unable to delete student.')
      setStudents((current) => current.filter((record) => record.id !== student.id))
      if (editingStudent?.id === student.id) setEditingStudent(null)
      setNotice({ type: 'success', text: 'Student record deleted.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'Unable to delete student.' })
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/"><span className="brand-mark">S</span><span>Campus<span className="brand-light"> / Records</span></span></a>
        <span className="topbar-note">B.Tech · Student directory</span>
      </header>
      <main className="dashboard">
        <section className="page-intro">
          <div><p className="eyebrow">ACADEMIC SERVICES <span>/</span> 2026</p><h1>Student management</h1><p className="intro-copy">A clear view of every student record.</p></div>
          <div className="total-count"><span className="count-dot" /><strong>{students.length}</strong><span>students registered</span></div>
        </section>
        {notice && <div className={`notice notice-${notice.type}`} role="status"><span>{notice.text}</span><button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button></div>}
        <section className="workspace">
          <aside className="form-panel">
            <StudentForm key={editingStudent?.id ?? 'new'} student={editingStudent} onSubmit={saveStudent} onCancel={() => setEditingStudent(null)} submitting={submitting} />
            <p className="storage-note"><span className="storage-dot" />Records are held in server memory and reset when the server restarts.</p>
          </aside>
          <section className="records-panel" aria-labelledby="records-heading">
            <div className="records-header">
              <div><p className="eyebrow">DIRECTORY</p><h2 id="records-heading">All students <span className="records-count">{visibleStudents.length}</span></h2></div>
              <SearchStudent value={search} onChange={setSearch} />
            </div>
            <StudentList students={visibleStudents} loading={loading} onEdit={setEditingStudent} onDelete={deleteStudent} />
            <div className="table-footer"><span>Showing {visibleStudents.length} of {students.length} records</span><span>In-memory storage</span></div>
          </section>
        </section>
      </main>
      <footer className="page-footer"><span>STUDENT SERVICES</span><span>FULL STACK DEVELOPMENT WORKSHOP</span></footer>
    </div>
  )
}

export default App
