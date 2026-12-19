import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar.jsx';
import StudentForm from './components/StudentForm.jsx';
import StudentTable from './components/StudentTable.jsx';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

function getErrorMessage(error, fallback) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return fallback;
}

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState(() =>
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Modal states
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  // Toast notifications
  const [notifications, setNotifications] = useState([]);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addNotification = useCallback(
    (type, message) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setNotifications((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        dismissNotification(id);
      }, 4000);
    },
    [dismissNotification]
  );

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/students');
      setStudents(response.data);
    } catch (error) {
      addNotification(
        'error',
        getErrorMessage(error, 'Failed to load students from server.')
      );
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Close open modals with Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        setEditingStudent(null);
        setDeletingStudent(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting]);

  const handleCreateStudent = async (payload) => {
    setSubmitting(true);
    try {
      const response = await api.post('/students', payload);
      setStudents((prev) => [response.data, ...prev]);
      addNotification(
        'success',
        `${response.data.firstName} ${response.data.lastName} was added.`
      );
      return true;
    } catch (error) {
      addNotification('error', getErrorMessage(error, 'Could not add student.'));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = async (student) => {
    try {
      const response = await api.get(`/students/${student.id}`);
      setEditingStudent(response.data);
    } catch (error) {
      addNotification(
        'error',
        getErrorMessage(error, 'Failed to load student details.')
      );
    }
  };

  const handleUpdateStudent = async (payload) => {
    if (!editingStudent) return false;
    setSubmitting(true);
    try {
      const response = await api.put(`/students/${editingStudent.id}`, payload);
      setStudents((prev) =>
        prev.map((item) => (item.id === editingStudent.id ? response.data : item))
      );
      addNotification(
        'success',
        `${response.data.firstName} ${response.data.lastName} was updated.`
      );
      setEditingStudent(null);
      return true;
    } catch (error) {
      addNotification('error', getErrorMessage(error, 'Could not update student.'));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    setSubmitting(true);
    try {
      await api.delete(`/students/${deletingStudent.id}`);
      setStudents((prev) => prev.filter((item) => item.id !== deletingStudent.id));
      addNotification(
        'success',
        `${deletingStudent.firstName} ${deletingStudent.lastName} was deleted.`
      );
      setDeletingStudent(null);
    } catch (error) {
      addNotification('error', getErrorMessage(error, 'Could not delete student.'));
    } finally {
      setSubmitting(false);
    }
  };

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) => {
      const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
      return (
        student.firstName.toLowerCase().includes(query) ||
        student.lastName.toLowerCase().includes(query) ||
        fullName.includes(query)
      );
    });
  }, [students, searchQuery]);

  const stats = useMemo(() => {
    const total = students.length;
    const uniqueGroups = new Set(
      students.map((s) => s.group.trim().toUpperCase()).filter(Boolean)
    ).size;
    const averageAge =
      total > 0
        ? (students.reduce((sum, s) => sum + Number(s.age || 0), 0) / total).toFixed(1)
        : '0';
    return { total, uniqueGroups, averageAge };
  }, [students]);

  return (
    <div className="app-shell">
      <Navbar
        totalCount={students.length}
        filteredCount={filteredStudents.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={fetchStudents}
        isLoading={loading}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Toast Notifications */}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {notifications.map((note) => (
          <div key={note.id} className={`toast toast-${note.type}`} role="alert">
            <span className="toast-indicator" aria-hidden="true">
              {note.type === 'success' ? '✓' : '!'}
            </span>
            <span className="toast-message">{note.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismissNotification(note.id)}
              aria-label="Dismiss notification"
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      <main className="main-content">
        {/* Stats Bar */}
        <section className="stats-grid" aria-label="Student statistics">
          <div className="stat-card">
            <span className="stat-label">Total Students</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Active Groups</span>
            <strong className="stat-value">{stats.uniqueGroups}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Average Age</span>
            <strong className="stat-value">{stats.averageAge}</strong>
          </div>
        </section>

        {/* Dashboard Layout: Add Form + Table */}
        <section className="dashboard-grid">
          <div className="card form-card">
            <div className="card-header">
              <h2>Add New Student</h2>
              <p>Fill in the details below to enroll a student.</p>
            </div>
            <StudentForm
              onSubmit={handleCreateStudent}
              isSubmitting={submitting && !editingStudent && !deletingStudent}
              submitLabel="Add Student"
            />
          </div>

          <div className="card table-card">
            <div className="card-header table-card-header">
              <div>
                <h2>Students Directory</h2>
                <p>
                  Showing {filteredStudents.length} of {students.length} students
                </p>
              </div>
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setSearchQuery('')}
                >
                  Reset Filter
                </button>
              )}
            </div>
            <StudentTable
              students={filteredStudents}
              loading={loading}
              searchQuery={searchQuery}
              onEdit={handleOpenEdit}
              onDelete={setDeletingStudent}
            />
          </div>
        </section>
      </main>

      {/* Edit Student Modal */}
      {editingStudent && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
          onClick={() => !submitting && setEditingStudent(null)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 id="edit-modal-title">Edit Student</h2>
                <p className="modal-subtitle">ID: {editingStudent.id}</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setEditingStudent(null)}
                disabled={submitting}
                aria-label="Close edit modal"
              >
                &times;
              </button>
            </div>
            <StudentForm
              initialData={editingStudent}
              onSubmit={handleUpdateStudent}
              onCancel={() => setEditingStudent(null)}
              isSubmitting={submitting}
              submitLabel="Save Changes"
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingStudent && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={() => !submitting && setDeletingStudent(null)}
        >
          <div
            className="modal-content modal-confirm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirm-icon" aria-hidden="true">
              !
            </div>
            <h2 id="delete-modal-title">Delete Student?</h2>
            <p className="confirm-text">
              Are you sure you want to delete{' '}
              <strong>
                {deletingStudent.firstName} {deletingStudent.lastName}
              </strong>{' '}
              ({deletingStudent.id})? This action cannot be undone.
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeletingStudent(null)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={submitting}
              >
                {submitting ? 'Deleting...' : 'Delete Student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
