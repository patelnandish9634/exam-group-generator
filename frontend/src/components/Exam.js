// components/Exam.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSave, FiX, FiBookOpen } from 'react-icons/fi';

const Exam = () => {
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    scheduled: 0,
    completed: 0,
    draft: 0
  });

  const itemsPerPage = 10;
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // Form Data
  const [formData, setFormData] = useState({
    examName: '',
    examCode: '',
    subject: '',
    examDate: '',
    startTime: '',
    endTime: '',
    duration: '',
    semester: '',
    course: '',
    department: '',
    totalMarks: '',
    passingMarks: '',
    examType: 'Final',
    status: 'Draft',
    description: '',
    instructions: ''
  });

  const [formErrors, setFormErrors] = useState({});

  // Course options
  const courses = ['B.Tech', 'M.Tech', 'B.Sc', 'M.Sc', 'BCA', 'MCA'];
  
  // Semester options
  const semesters = ['1', '2', '3', '4', '5', '6', '7', '8'];
  
  // Department options
  const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Information Technology'];
  
  // Exam Type options
  const examTypes = ['Final', 'Mid-Term', 'Preliminary', 'Quiz', 'Practical', 'Viva', 'Internal'];
  
  // Status options
  const statusOptions = ['Draft', 'Scheduled', 'Ongoing', 'Completed', 'Cancelled'];

  // Fetch subjects from database
  const fetchSubjects = useCallback(async () => {
    setSubjectsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/subjects`);
      // Handle different response structures
      if (response.data.subjects) {
        setSubjects(response.data.subjects);
      } else if (Array.isArray(response.data)) {
        setSubjects(response.data);
      } else {
        setSubjects([]);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
      toast.error('Failed to fetch subjects from database');
      setSubjects([]);
    } finally {
      setSubjectsLoading(false);
    }
  }, []);

  // Fetch exams
  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/exams`, {
        params: { search, page: currentPage, limit: itemsPerPage }
      });
      setExams(response.data.exams || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      toast.error('Failed to fetch exams');
      console.error('Error fetching exams:', error);
    } finally {
      setLoading(false);
    }
  }, [search, currentPage]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/exams/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  // Create exam
  const createExam = async (examData) => {
    try {
      const response = await axios.post(`${API_URL}/exams`, examData);
      toast.success('Exam created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create exam');
      throw error;
    }
  };

  // Update exam
  const updateExam = async (id, examData) => {
    try {
      const response = await axios.put(`${API_URL}/exams/${id}`, examData);
      toast.success('Exam updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update exam');
      throw error;
    }
  };

  // Delete exam
  const deleteExam = async (id) => {
    try {
      await axios.delete(`${API_URL}/exams/${id}`);
      toast.success('Exam deleted successfully');
      fetchExams();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete exam');
    }
  };

  // Generate exam code
  const generateExamCode = () => {
    const date = new Date();
    const year = date.getFullYear();
    const random = Math.floor(Math.random() * 1000);
    return `EXAM-${year}-${random}`;
  };

  // Handle form change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Auto-generate exam code if name is provided
    if (name === 'examName' && value && !formData.examCode) {
      const code = value.toUpperCase().replace(/\s/g, '-').substring(0, 10);
      setFormData(prev => ({ ...prev, examCode: `EXAM-${code}` }));
    }
  };

  // Calculate duration from start and end time
  const calculateDuration = (start, end) => {
    if (start && end) {
      const startTime = new Date(`2000-01-01 ${start}`);
      const endTime = new Date(`2000-01-01 ${end}`);
      const diff = (endTime - startTime) / (1000 * 60);
      return diff > 0 ? diff : '';
    }
    return '';
  };

  // Handle time change
  const handleTimeChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newFormData = { ...prev, [name]: value };
      if (name === 'startTime' || name === 'endTime') {
        const duration = calculateDuration(newFormData.startTime, newFormData.endTime);
        if (duration > 0) {
          newFormData.duration = `${duration} minutes`;
        }
      }
      return newFormData;
    });
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.examName) errors.examName = 'Exam name is required';
    if (!formData.examCode) errors.examCode = 'Exam code is required';
    if (!formData.subject) errors.subject = 'Subject is required';
    if (!formData.examDate) errors.examDate = 'Exam date is required';
    if (!formData.startTime) errors.startTime = 'Start time is required';
    if (!formData.endTime) errors.endTime = 'End time is required';
    if (!formData.course) errors.course = 'Course is required';
    if (!formData.semester) errors.semester = 'Semester is required';
    if (!formData.department) errors.department = 'Department is required';
    if (!formData.totalMarks) errors.totalMarks = 'Total marks is required';
    if (!formData.passingMarks) errors.passingMarks = 'Passing marks is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Save exam
  const saveExam = async () => {
    if (!validateForm()) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      if (editId) {
        await updateExam(editId, formData);
      } else {
        await createExam(formData);
      }
      setShowModal(false);
      fetchExams();
      fetchStats();
      resetForm();
    } catch (error) {
      console.error('Error saving exam:', error);
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      examName: '',
      examCode: '',
      subject: '',
      examDate: '',
      startTime: '',
      endTime: '',
      duration: '',
      semester: '',
      course: '',
      department: '',
      totalMarks: '',
      passingMarks: '',
      examType: 'Final',
      status: 'Draft',
      description: '',
      instructions: ''
    });
    setFormErrors({});
    setEditId(null);
  };

  // Open add modal - fetch subjects dynamically when opening
  const openAddModal = async () => {
    resetForm();
    setFormData(prev => ({ ...prev, examCode: generateExamCode() }));
    setShowModal(true);
    // Fetch subjects when opening modal
    await fetchSubjects();
  };

  // Edit exam - also fetch subjects for dropdown
  const editExam = async (exam) => {
    setEditId(exam._id);
    setFormData({
      examName: exam.examName || '',
      examCode: exam.examCode || '',
      subject: exam.subject?._id || exam.subject || '',
      examDate: exam.examDate ? exam.examDate.split('T')[0] : '',
      startTime: exam.startTime || '',
      endTime: exam.endTime || '',
      duration: exam.duration ? `${exam.duration} minutes` : '',
      semester: exam.semester || '',
      course: exam.course || '',
      department: exam.department || '',
      totalMarks: exam.totalMarks || '',
      passingMarks: exam.passingMarks || '',
      examType: exam.examType || 'Final',
      status: exam.status || 'Draft',
      description: exam.description || '',
      instructions: exam.instructions || ''
    });
    setShowModal(true);
    // Fetch subjects when opening edit modal
    await fetchSubjects();
  };

  // Delete exam with confirmation
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this exam?')) {
      deleteExam(id);
    }
  };

  // Load data on mount
  useEffect(() => {
    fetchExams();
    fetchStats();
  }, [fetchExams, fetchStats]);

  // Styles
  const styles = {
    container: {
      padding: '24px',
      backgroundColor: '#f8fafc',
      minHeight: '100vh'
    },
    card: {
      background: '#ffffff',
      borderRadius: '16px',
      border: '1px solid #e2e8f0',
      padding: '24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '16px'
    },
    titleSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    },
    title: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#0f172a',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    subtitle: {
      fontSize: '13px',
      color: '#64748b',
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap'
    },
    statBadge: {
      padding: '4px 10px',
      backgroundColor: '#f1f5f9',
      borderRadius: '16px',
      fontSize: '12px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px'
    },
    actions: {
      display: 'flex',
      gap: '12px'
    },
    searchBox: {
      position: 'relative',
      width: '300px'
    },
    searchIcon: {
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#94a3b8'
    },
    searchInput: {
      width: '100%',
      padding: '10px 16px 10px 40px',
      border: '1px solid #e2e8f0',
      borderRadius: '10px',
      fontSize: '14px',
      outline: 'none'
    },
    button: {
      padding: '10px 18px',
      borderRadius: '10px',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      cursor: 'pointer',
      border: 'none',
      transition: 'all 0.2s'
    },
    primaryButton: {
      backgroundColor: '#2563eb',
      color: '#ffffff'
    },
    secondaryButton: {
      backgroundColor: '#ffffff',
      color: '#334155',
      border: '1px solid #e2e8f0'
    },
    tableWrapper: {
      overflowX: 'auto',
      marginTop: '20px'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '13px'
    },
    th: {
      padding: '14px 12px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#475569',
      backgroundColor: '#f8fafc',
      borderBottom: '2px solid #e2e8f0'
    },
    td: {
      padding: '14px 12px',
      borderBottom: '1px solid #e2e8f0',
      color: '#0f172a'
    },
    statusBadge: (status) => {
      const colors = {
        Draft: { bg: '#f1f5f9', color: '#475569' },
        Scheduled: { bg: '#dcfce7', color: '#166534' },
        Ongoing: { bg: '#fff3cd', color: '#856404' },
        Completed: { bg: '#d1fae5', color: '#065f46' },
        Cancelled: { bg: '#fee2e2', color: '#991b1b' }
      };
      const style = colors[status] || colors.Draft;
      return {
        padding: '4px 12px',
        borderRadius: '20px',
        fontSize: '11px',
        fontWeight: '500',
        display: 'inline-block',
        backgroundColor: style.bg,
        color: style.color,
        cursor: 'pointer'
      };
    },
    actionButtons: {
      display: 'flex',
      gap: '6px'
    },
    actionButton: (color) => ({
      padding: '6px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      backgroundColor: color,
      color: '#ffffff',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '30px',
      height: '30px'
    }),
    pagination: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '24px',
      paddingTop: '20px',
      borderTop: '1px solid #e2e8f0'
    },
    paginationInfo: {
      fontSize: '13px',
      color: '#64748b'
    },
    paginationControls: {
      display: 'flex',
      gap: '6px'
    },
    paginationButton: {
      padding: '6px 12px',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      fontSize: '13px'
    },
    activePageButton: {
      backgroundColor: '#2563eb',
      color: '#ffffff',
      borderColor: '#2563eb'
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      width: '90%',
      maxWidth: '700px',
      maxHeight: '90vh',
      overflow: 'auto'
    },
    modalHeader: {
      padding: '20px 24px',
      borderBottom: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky',
      top: 0,
      backgroundColor: '#ffffff'
    },
    modalTitle: {
      fontSize: '20px',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '20px',
      cursor: 'pointer',
      color: '#64748b'
    },
    modalBody: {
      padding: '24px'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px'
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    formLabel: {
      fontSize: '13px',
      fontWeight: '500',
      color: '#475569'
    },
    formInput: {
      padding: '10px 12px',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '14px',
      outline: 'none'
    },
    formSelect: {
      padding: '10px 12px',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: '#ffffff'
    },
    errorText: {
      color: '#ef4444',
      fontSize: '11px',
      marginTop: '2px'
    },
    modalFooter: {
      padding: '20px 24px',
      borderTop: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px',
      position: 'sticky',
      bottom: 0,
      backgroundColor: '#ffffff'
    },
    loadingOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255,255,255,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    spinner: {
      animation: 'spin 1s linear infinite',
      fontSize: '32px',
      color: '#2563eb'
    },
    subjectLoading: {
      textAlign: 'center',
      padding: '10px',
      color: '#64748b'
    },
    noSubjects: {
      textAlign: 'center',
      padding: '10px',
      color: '#ef4444'
    }
  };

  // Add keyframes
  const styleSheet = document.createElement("style");
  styleSheet.textContent = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
  document.head.appendChild(styleSheet);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.titleSection}>
            <h2 style={styles.title}>
              <FiBookOpen /> Exam Management
            </h2>
            <div style={styles.subtitle}>
              <span style={styles.statBadge}>Total: {stats.total || 0}</span>
              <span style={styles.statBadge}>Scheduled: {stats.scheduled || 0}</span>
              <span style={styles.statBadge}>Completed: {stats.completed || 0}</span>
              <span style={styles.statBadge}>Draft: {stats.draft || 0}</span>
            </div>
          </div>
          <div style={styles.actions}>
            <div style={styles.searchBox}>
              <FiSearch style={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search by name or code..."
                style={styles.searchInput}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button style={{...styles.button, ...styles.primaryButton}} onClick={openAddModal}>
              <FiPlus size={14} /> Add Exam
            </button>
          </div>
        </div>

        {/* Loading Overlay */}
        {loading && (
          <div style={styles.loadingOverlay}>
            <FiRefreshCw style={styles.spinner} />
          </div>
        )}

        {/* Table */}
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Exam Code</th>
                <th style={styles.th}>Exam Name</th>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>Course</th>
                <th style={styles.th}>Sem</th>
                <th style={styles.th}>Department</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Time</th>
                <th style={styles.th}>Duration</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam._id}>
                  <td style={styles.td}>
                    <strong style={{ color: '#2563eb' }}>{exam.examCode}</strong>
                  </td>
                  <td style={styles.td}>{exam.examName}</td>
                  <td style={styles.td}>{exam.subjectName}</td>
                  <td style={styles.td}>{exam.course}</td>
                  <td style={styles.td}>{exam.semester}</td>
                  <td style={styles.td}>{exam.department}</td>
                  <td style={styles.td}>{exam.examDate?.split('T')[0]}</td>
                  <td style={styles.td}>{exam.startTime} - {exam.endTime}</td>
                  <td style={styles.td}>{exam.duration} min</td>
                  <td style={styles.td}>
                    <span style={styles.statusBadge(exam.status)}>
                      {exam.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionButtons}>
                      <button 
                        style={styles.actionButton('#3b82f6')} 
                        onClick={() => editExam(exam)}
                        title="Edit"
                      >
                        <FiEdit2 size={12} />
                      </button>
                      <button 
                        style={styles.actionButton('#ef4444')} 
                        onClick={() => handleDelete(exam._id)}
                        title="Delete"
                      >
                        <FiTrash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {exams.length === 0 && !loading && (
            <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
              No exams found. Click "Add Exam" to create one.
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={styles.pagination}>
            <span style={styles.paginationInfo}>
              Page {currentPage} of {totalPages}
            </span>
            <div style={styles.paginationControls}>
              <button 
                style={styles.paginationButton}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              {[...Array(Math.min(totalPages, 5))].map((_, i) => (
                <button
                  key={i + 1}
                  style={{
                    ...styles.paginationButton,
                    ...(currentPage === i + 1 ? styles.activePageButton : {})
                  }}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              {totalPages > 5 && <span style={{ padding: '0 4px' }}>...</span>}
              <button 
                style={styles.paginationButton}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal for Add/Edit */}
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {editId ? <FiEdit2 /> : <FiPlus />} 
                {editId ? 'Edit Exam' : 'Add New Exam'}
              </h3>
              <button style={styles.closeButton} onClick={() => setShowModal(false)}>
                <FiX />
              </button>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.formGrid}>
                {/* Exam Name */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Exam Name *</label>
                  <input
                    type="text"
                    name="examName"
                    style={styles.formInput}
                    value={formData.examName}
                    onChange={handleChange}
                    placeholder="e.g., Data Structures Final"
                  />
                  {formErrors.examName && <div style={styles.errorText}>{formErrors.examName}</div>}
                </div>

                {/* Exam Code */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Exam Code *</label>
                  <input
                    type="text"
                    name="examCode"
                    style={styles.formInput}
                    value={formData.examCode}
                    onChange={handleChange}
                    placeholder="e.g., EXAM-CS101-001"
                  />
                  {formErrors.examCode && <div style={styles.errorText}>{formErrors.examCode}</div>}
                </div>

                {/* Subject - Dynamically loaded from database */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Subject *</label>
                  {subjectsLoading ? (
                    <div style={styles.subjectLoading}>
                      <FiRefreshCw style={{ animation: 'spin 1s linear infinite', marginRight: '8px' }} />
                      Loading subjects...
                    </div>
                  ) : (
                    <select
                      name="subject"
                      style={styles.formSelect}
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Subject</option>
                      {subjects.length > 0 ? (
                        subjects.map(sub => (
                          <option key={sub._id} value={sub._id}>
                            {sub.subjectCode} - {sub.subjectName}
                          </option>
                        ))
                      ) : (
                        <option value="" disabled>No subjects found. Please add subjects first.</option>
                      )}
                    </select>
                  )}
                  {formErrors.subject && <div style={styles.errorText}>{formErrors.subject}</div>}
                  {!subjectsLoading && subjects.length === 0 && (
                    <div style={styles.noSubjects}>
                      ⚠️ No subjects available. Please add subjects in Subject Management first.
                    </div>
                  )}
                </div>

                {/* Exam Type */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Exam Type *</label>
                  <select
                    name="examType"
                    style={styles.formSelect}
                    value={formData.examType}
                    onChange={handleChange}
                  >
                    {examTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Exam Date */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Exam Date *</label>
                  <input
                    type="date"
                    name="examDate"
                    style={styles.formInput}
                    value={formData.examDate}
                    onChange={handleChange}
                  />
                  {formErrors.examDate && <div style={styles.errorText}>{formErrors.examDate}</div>}
                </div>

                {/* Start Time */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Start Time *</label>
                  <input
                    type="time"
                    name="startTime"
                    style={styles.formInput}
                    value={formData.startTime}
                    onChange={handleTimeChange}
                  />
                  {formErrors.startTime && <div style={styles.errorText}>{formErrors.startTime}</div>}
                </div>

                {/* End Time */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>End Time *</label>
                  <input
                    type="time"
                    name="endTime"
                    style={styles.formInput}
                    value={formData.endTime}
                    onChange={handleTimeChange}
                  />
                  {formErrors.endTime && <div style={styles.errorText}>{formErrors.endTime}</div>}
                </div>

                {/* Duration (auto-calculated) */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Duration</label>
                  <input
                    type="text"
                    name="duration"
                    style={styles.formInput}
                    value={formData.duration}
                    readOnly
                    placeholder="Auto-calculated"
                  />
                </div>

                {/* Course */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Course *</label>
                  <select
                    name="course"
                    style={styles.formSelect}
                    value={formData.course}
                    onChange={handleChange}
                  >
                    <option value="">Select Course</option>
                    {courses.map(course => (
                      <option key={course} value={course}>{course}</option>
                    ))}
                  </select>
                  {formErrors.course && <div style={styles.errorText}>{formErrors.course}</div>}
                </div>

                {/* Semester */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Semester *</label>
                  <select
                    name="semester"
                    style={styles.formSelect}
                    value={formData.semester}
                    onChange={handleChange}
                  >
                    <option value="">Select Semester</option>
                    {semesters.map(sem => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </select>
                  {formErrors.semester && <div style={styles.errorText}>{formErrors.semester}</div>}
                </div>

                {/* Department */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Department *</label>
                  <select
                    name="department"
                    style={styles.formSelect}
                    value={formData.department}
                    onChange={handleChange}
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  {formErrors.department && <div style={styles.errorText}>{formErrors.department}</div>}
                </div>

                {/* Total Marks */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Total Marks *</label>
                  <input
                    type="number"
                    name="totalMarks"
                    style={styles.formInput}
                    value={formData.totalMarks}
                    onChange={handleChange}
                    placeholder="e.g., 100"
                  />
                  {formErrors.totalMarks && <div style={styles.errorText}>{formErrors.totalMarks}</div>}
                </div>

                {/* Passing Marks */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Passing Marks *</label>
                  <input
                    type="number"
                    name="passingMarks"
                    style={styles.formInput}
                    value={formData.passingMarks}
                    onChange={handleChange}
                    placeholder="e.g., 40"
                  />
                  {formErrors.passingMarks && <div style={styles.errorText}>{formErrors.passingMarks}</div>}
                </div>

                {/* Status */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Status</label>
                  <select
                    name="status"
                    style={styles.formSelect}
                    value={formData.status}
                    onChange={handleChange}
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>

                {/* Description - Full Width */}
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Description</label>
                    <textarea
                      name="description"
                      style={{...styles.formInput, minHeight: '80px', resize: 'vertical'}}
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Exam description, instructions, etc."
                    />
                  </div>
                </div>
              </div>
            </div>
            <div style={styles.modalFooter}>
              <button 
                style={{...styles.button, ...styles.secondaryButton}}
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button 
                style={{...styles.button, ...styles.primaryButton}}
                onClick={saveExam}
                disabled={loading}
              >
                <FiSave size={14} /> {editId ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default Exam;