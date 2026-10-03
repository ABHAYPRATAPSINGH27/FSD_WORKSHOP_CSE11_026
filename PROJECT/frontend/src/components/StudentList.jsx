export default function StudentList({ students, loading, onEdit, onDelete }) {
  if (loading) return <div className="table-message">Loading student records...</div>
  if (!students.length) {
    return <div className="table-message empty-state"><span className="empty-mark">—</span><strong>No students found</strong><span>Add a student or try another search.</span></div>
  }

  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>Student</th><th>Email</th><th>Branch</th><th>Semester</th><th>Mobile</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td><div className="student-cell"><span className="student-avatar">{student.name.trim().charAt(0).toUpperCase()}</span><span><strong>{student.name}</strong><small>#{student.id}</small></span></div></td>
              <td className="email-cell">{student.email}</td>
              <td><span className="branch-tag">{student.branch}</span></td>
              <td>{student.semester}</td>
              <td>{student.mobile}</td>
              <td><div className="row-actions"><button type="button" className="icon-button edit-button" title={`Edit ${student.name}`} aria-label={`Edit ${student.name}`} onClick={() => onEdit(student)}>Edit</button><button type="button" className="icon-button delete-button" title={`Delete ${student.name}`} aria-label={`Delete ${student.name}`} onClick={() => onDelete(student)}>Delete</button></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
