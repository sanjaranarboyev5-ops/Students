import React from 'react';

function getInitials(firstName = '', lastName = '') {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || '?';
}

function StudentTable({ students, loading, searchQuery, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="table-state">
        <div className="spinner" aria-hidden="true" />
        <p>Loading students...</p>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="table-state">
        <div className="empty-icon" aria-hidden="true">
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <h3>{searchQuery ? 'No matching students' : 'No students found'}</h3>
        <p>
          {searchQuery
            ? `No students matched "${searchQuery}". Try another name.`
            : 'Add your first student using the form to get started.'}
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="student-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Age</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Group</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>
                <div className="student-identity">
                  <div className="avatar" aria-hidden="true">
                    {getInitials(student.firstName, student.lastName)}
                  </div>
                  <div>
                    <div className="student-name">
                      {student.firstName} {student.lastName}
                    </div>
                    <div className="student-id">{student.id}</div>
                  </div>
                </div>
              </td>
              <td>{student.age}</td>
              <td>
                <a className="email-link" href={`mailto:${student.email}`}>
                  {student.email}
                </a>
              </td>
              <td className="nowrap">{student.phone}</td>
              <td>
                <span className="group-badge">{student.group}</span>
              </td>
              <td className="text-right">
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-sm btn-edit"
                    onClick={() => onEdit(student)}
                    aria-label={`Edit ${student.firstName} ${student.lastName}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-delete"
                    onClick={() => onDelete(student)}
                    aria-label={`Delete ${student.firstName} ${student.lastName}`}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StudentTable;
