// components/Students.js
import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiSearch, 
  FiPlus, 
  FiEdit2, 
  FiTrash2, 
  FiDownload,
  FiUpload,
  FiFilter,
  FiX,
  FiEye,
  FiMail,
  FiChevronDown,
  FiChevronUp,
  FiUser,
  FiBookOpen,
  FiCalendar,
  FiPhone,
  FiMapPin,
  FiHash,
  FiToggleLeft,
  FiToggleRight,
  FiAlertCircle,
  FiCheckCircle,
  FiRefreshCw,
  FiSave,
  FiUsers
} from 'react-icons/fi';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Students = () => {
  // State Management
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    course: '',
    semester: '',
    department: '',
    status: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [viewStudent, setViewStudent] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [importData, setImportData] = useState([]);

  // Form Data State - Only required fields
  const [formData, setFormData] = useState({
    enrollmentNo: '',
    name: '',
    email: '',
    course: '',
    semester: '',
    department: '',
    phone: '',
    address: '',
    admissionYear: '',
    status: 'Active'
  });

  // Form Errors State
  const [formErrors, setFormErrors] = useState({});

  // API Configuration
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const styles = {
    container: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 100px)',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      overflow: 'hidden',
    },
    // Header Section
    header: {
      padding: '16px 24px',
      borderBottom: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      backgroundColor: '#ffffff',
      flexShrink: 0,
    },
    titleSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    },
    title: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#0f172a',
      margin: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    subtitle: {
      fontSize: '13px',
      color: '#64748b',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    statBadge: {
      padding: '4px 10px',
      backgroundColor: '#f1f5f9',
      borderRadius: '16px',
      color: '#475569',
      fontSize: '12px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
    },
    actions: {
      display: 'flex',
      gap: '8px',
      flexWrap: 'wrap',
    },
    button: {
      padding: '8px 14px',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      cursor: 'pointer',
      border: 'none',
      transition: 'all 0.2s',
    },
    primaryButton: {
      backgroundColor: '#2563eb',
      color: '#ffffff',
    },
    secondaryButton: {
      backgroundColor: '#ffffff',
      color: '#334155',
      border: '1px solid #e2e8f0',
    },
    // Search Bar Section
    searchBar: {
      padding: '12px 24px',
      borderBottom: '1px solid #e2e8f0',
      backgroundColor: '#f8fafc',
      flexShrink: 0,
    },
    searchWrapper: {
      position: 'relative',
      maxWidth: '400px',
    },
    searchIcon: {
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#94a3b8',
      fontSize: '16px',
    },
    searchInput: {
      width: '100%',
      padding: '8px 16px 8px 40px',
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '13px',
      outline: 'none',
    },
    filterToggle: {
      padding: '8px 14px',
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      cursor: 'pointer',
      fontSize: '13px',
      color: '#334155',
      marginTop: '10px',
    },
    // Filter Panel
    filterPanel: {
      padding: '16px 24px',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      flexShrink: 0,
    },
    filterGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px',
      marginBottom: '16px',
    },
    filterGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    },
    filterLabel: {
      fontSize: '12px',
      fontWeight: '500',
      color: '#475569',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    filterSelect: {
      padding: '8px 12px',
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      fontSize: '13px',
      color: '#0f172a',
      outline: 'none',
    },
    clearFilters: {
      padding: '6px 12px',
      backgroundColor: '#f1f5f9',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      fontSize: '12px',
      color: '#475569',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
    },
    activeFilterBadge: {
      backgroundColor: '#2563eb',
      color: '#ffffff',
      padding: '2px 8px',
      borderRadius: '16px',
      fontSize: '11px',
      fontWeight: '500',
      marginLeft: '6px',
    },
    // Bulk Actions Bar
    bulkActionsBar: {
      margin: '0 24px 12px 24px',
      padding: '10px 16px',
      background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: '8px',
      flexShrink: 0,
    },
    bulkActionsText: {
      fontSize: '13px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    bulkActionsButtons: {
      display: 'flex',
      gap: '8px',
    },
    bulkActionButton: {
      padding: '6px 12px',
      backgroundColor: 'rgba(255, 255, 255, 0.15)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      borderRadius: '6px',
      color: '#ffffff',
      cursor: 'pointer',
      fontSize: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    // Table Section
    tableWrapper: {
      flex: 1,
      overflow: 'auto',
      padding: '0 24px',
      minHeight: 0,
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '13px',
    },
    th: {
      padding: '12px 8px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#475569',
      backgroundColor: '#f8fafc',
      borderBottom: '2px solid #e2e8f0',
      position: 'sticky',
      top: 0,
      zIndex: 10,
      whiteSpace: 'nowrap',
    },
    td: {
      padding: '12px 8px',
      color: '#0f172a',
      borderBottom: '1px solid #e2e8f0',
      whiteSpace: 'nowrap',
    },
    studentInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },
    studentAvatar: {
      width: '32px',
      height: '32px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontWeight: '600',
      fontSize: '14px',
      flexShrink: 0,
    },
    studentDetails: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
      minWidth: 0,
    },
    studentName: {
      fontWeight: '500',
      color: '#0f172a',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    studentEmail: {
      fontSize: '11px',
      color: '#64748b',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    statusBadge: (status) => ({
      padding: '4px 8px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '500',
      display: 'inline-block',
      backgroundColor: status === 'Active' ? '#dcfce7' : '#fee2e2',
      color: status === 'Active' ? '#166534' : '#991b1b',
      border: `1px solid ${status === 'Active' ? '#86efac' : '#fecaca'}`,
      whiteSpace: 'nowrap',
    }),
    actionButtons: {
      display: 'flex',
      gap: '4px',
      flexWrap: 'wrap',
    },
    actionButton: (color) => ({
      padding: '4px',
      borderRadius: '4px',
      border: 'none',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      backgroundColor: color,
      fontSize: '12px',
      minWidth: '24px',
      height: '24px',
    }),
    checkbox: {
      width: '16px',
      height: '16px',
      cursor: 'pointer',
      accentColor: '#2563eb',
    },
    // Pagination
    pagination: {
      padding: '12px 24px',
      borderTop: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#ffffff',
      flexShrink: 0,
    },
    paginationInfo: {
      fontSize: '12px',
      color: '#64748b',
    },
    paginationControls: {
      display: 'flex',
      gap: '4px',
    },
    paginationButton: {
      padding: '6px 10px',
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '12px',
      color: '#334155',
      minWidth: '32px',
    },
    activePageButton: {
      backgroundColor: '#2563eb',
      color: '#ffffff',
      borderColor: '#2563eb',
    },
    // Loading Spinner
    loadingOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(2px)',
    },
    spinner: {
      animation: 'spin 1s linear infinite',
      fontSize: '32px',
      color: '#2563eb',
    },
    // Modal Styles
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      width: '90%',
      maxWidth: '700px',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    },
    modalHeader: {
      padding: '16px 24px',
      borderBottom: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky',
      top: 0,
      backgroundColor: '#ffffff',
      zIndex: 20,
    },
    modalTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#0f172a',
      margin: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    closeButton: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      fontSize: '18px',
      color: '#64748b',
      padding: '4px',
      borderRadius: '4px',
    },
    modalBody: {
      padding: '24px',
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px',
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    },
    formLabel: {
      fontSize: '13px',
      fontWeight: '500',
      color: '#475569',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    formInput: {
      padding: '8px 12px',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      fontSize: '13px',
      outline: 'none',
      width: '100%',
    },
    formSelect: {
      padding: '8px 12px',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      fontSize: '13px',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      width: '100%',
    },
    errorText: {
      color: '#ef4444',
      fontSize: '11px',
      marginTop: '2px',
    },
    modalFooter: {
      padding: '16px 24px',
      borderTop: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px',
      backgroundColor: '#f8fafc',
      position: 'sticky',
      bottom: 0,
    },
    // View Details Modal
    detailsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px',
    },
    detailItem: {
      padding: '12px',
      backgroundColor: '#f8fafc',
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
    },
    detailLabel: {
      fontSize: '11px',
      color: '#64748b',
      marginBottom: '4px',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    detailValue: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#0f172a',
      wordBreak: 'break-word',
    },
    // Import Modal
    importArea: {
      padding: '24px',
      border: '2px dashed #cbd5e1',
      borderRadius: '8px',
      textAlign: 'center',
      backgroundColor: '#f8fafc',
      marginBottom: '16px',
    },
    importIcon: {
      fontSize: '40px',
      color: '#2563eb',
      marginBottom: '12px',
    },
    importText: {
      fontSize: '15px',
      fontWeight: '500',
      color: '#0f172a',
      marginBottom: '4px',
    },
    importSubtext: {
      fontSize: '13px',
      color: '#64748b',
    },
    importTable: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '12px',
      marginTop: '12px',
    },
    importTh: {
      padding: '8px',
      border: '1px solid #e2e8f0',
      backgroundColor: '#f8fafc',
      fontWeight: '500',
      color: '#475569',
    },
    importTd: {
      padding: '8px',
      border: '1px solid #e2e8f0',
      color: '#0f172a',
    },
  };

  // Add keyframes for spinner
  const styleSheet = document.createElement("style");
  styleSheet.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleSheet);

  // Fetch students from API
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/students`, {
        params: {
          search: searchTerm,
          ...filters,
          page: currentPage,
          limit: itemsPerPage
        }
      });
      setStudents(response.data.students || []);
    } catch (error) {
      toast.error('Failed to fetch students');
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters, currentPage, API_URL]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/students/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [API_URL]);

  // Add student
  const addStudent = async (studentData) => {
    try {
      const response = await axios.post(`${API_URL}/students`, studentData);
      toast.success('Student added successfully');
      fetchStudents();
      fetchStats();
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add student');
      throw error;
    }
  };

  // Update student
  const updateStudent = async (id, studentData) => {
    try {
      const response = await axios.put(`${API_URL}/students/${id}`, studentData);
      toast.success('Student updated successfully');
      fetchStudents();
      fetchStats();
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update student');
      throw error;
    }
  };

  // Delete student
  const deleteStudent = async (id) => {
    try {
      await axios.delete(`${API_URL}/students/${id}`);
      toast.success('Student deleted successfully');
      fetchStudents();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete student');
      throw error;
    }
  };

  // Bulk delete students
  const bulkDeleteStudents = async (ids) => {
    try {
      await axios.post(`${API_URL}/students/bulk-delete`, { ids });
      toast.success(`${ids.length} students deleted successfully`);
      setSelectedRows([]);
      setSelectAll(false);
      fetchStudents();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete students');
      throw error;
    }
  };

  // Toggle student status
  const toggleStudentStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
      await axios.patch(`${API_URL}/students/${id}/status`, { status: newStatus });
      toast.success(`Student status updated to ${newStatus}`);
      fetchStudents();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
      throw error;
    }
  };

  // Download template
  const downloadTemplate = () => {
    const template = [{
      enrollmentNo: '2024CS001',
      name: 'John Doe',
      email: 'john.doe@college.edu',
      course: 'B.Tech',
      semester: 4,
      department: 'Computer Science',
      phone: '9876543210',
      address: '123 Main Street, Mumbai',
      admissionYear: '2024',
      status: 'Active'
    }];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'student_import_template.xlsx');
    toast.success('Template downloaded successfully');
  };

  // Export students to Excel
  const exportStudents = () => {
    const exportData = students.map(({ _id, createdAt, updatedAt, ...rest }) => rest);
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `students_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Students exported successfully');
  };

  // Handle file upload for import
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        setImportData(data);
        setModalMode('import');
        setShowModal(true);
      } catch (error) {
        toast.error('Failed to parse Excel file');
      }
    };
    
    reader.readAsBinaryString(file);
  };

  // Import students
  const importStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`${API_URL}/students/import`, { students: importData });
      toast.success(`${response.data.count} students imported successfully`);
      setShowModal(false);
      fetchStudents();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to import students');
    } finally {
      setLoading(false);
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!formData.enrollmentNo) errors.enrollmentNo = 'Enrollment number is required';
    if (!formData.name) errors.name = 'Name is required';
    if (!formData.email) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Email is invalid';
    if (!formData.course) errors.course = 'Course is required';
    if (!formData.semester) errors.semester = 'Semester is required';
    if (!formData.department) errors.department = 'Department is required';
    if (!formData.phone) errors.phone = 'Phone number is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    
    try {
      if (modalMode === 'add') {
        await addStudent(formData);
      } else if (modalMode === 'edit') {
        await updateStudent(selectedStudent._id, formData);
      }
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving student:', error);
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      enrollmentNo: '',
      name: '',
      email: '',
      course: '',
      semester: '',
      department: '',
      phone: '',
      address: '',
      admissionYear: '',
      status: 'Active'
    });
    setFormErrors({});
  };

  // Handle edit
  const handleEdit = (student) => {
    setModalMode('edit');
    setSelectedStudent(student);
    setFormData(student);
    setShowModal(true);
  };

  // Handle view
  const handleView = (student) => {
    setViewStudent(student);
    setModalMode('view');
    setShowModal(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      await deleteStudent(id);
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedRows.length} students?`)) {
      await bulkDeleteStudents(selectedRows);
    }
  };

  // Handle toggle status
  const handleToggleStatus = async (id, currentStatus) => {
    if (window.confirm(`Are you sure you want to ${currentStatus === 'Active' ? 'deactivate' : 'activate'} this student?`)) {
      await toggleStudentStatus(id, currentStatus);
    }
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRows([]);
    } else {
      setSelectedRows(currentItems.map(s => s._id));
    }
    setSelectAll(!selectAll);
  };

  // Handle row select
  const handleSelectRow = (id) => {
    if (selectedRows.includes(id)) {
      setSelectedRows(selectedRows.filter(rowId => rowId !== id));
      setSelectAll(false);
    } else {
      setSelectedRows([...selectedRows, id]);
    }
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      course: '',
      semester: '',
      department: '',
      status: ''
    });
    setSearchTerm('');
  };

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.enrollmentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.phone?.includes(searchTerm);
    
    const matchesCourse = !filters.course || student.course === filters.course;
    const matchesSemester = !filters.semester || student.semester?.toString() === filters.semester;
    const matchesDepartment = !filters.department || student.department === filters.department;
    const matchesStatus = !filters.status || student.status === filters.status;
    
    return matchesSearch && matchesCourse && matchesSemester && matchesDepartment && matchesStatus;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  // Active filter count
  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

  // Load students on mount and when filters change
  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Load stats on mount
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div style={styles.container}>
      <ToastContainer position="top-right" autoClose={3000} />

      {loading && (
        <div style={styles.loadingOverlay}>
          <FiRefreshCw style={styles.spinner} />
        </div>
      )}

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.titleSection}>
          <h2 style={styles.title}>
            <FiUsers /> Student Management
          </h2>
          <div style={styles.subtitle}>
            <span style={styles.statBadge}>
              <FiUsers size={12} /> Total: {stats.total || 0}
            </span>
            <span style={styles.statBadge}>
              <FiCheckCircle size={12} color="#10b981" /> Active: {stats.active || 0}
            </span>
            <span style={styles.statBadge}>
              <FiAlertCircle size={12} color="#ef4444" /> Inactive: {stats.inactive || 0}
            </span>
          </div>
        </div>
        <div style={styles.actions}>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            id="excelUpload"
            style={{ display: 'none' }}
            onChange={handleFileUpload}
          />
          <button 
            style={{...styles.button, ...styles.secondaryButton}}
            onClick={downloadTemplate}
          >
            <FiDownload size={12} /> Template
          </button>
          <button 
            style={{...styles.button, ...styles.secondaryButton}}
            onClick={() => document.getElementById('excelUpload').click()}
          >
            <FiUpload size={12} /> Import
          </button>
          <button 
            style={{...styles.button, ...styles.secondaryButton}}
            onClick={exportStudents}
          >
            <FiDownload size={12} /> Export
          </button>
          <button 
            style={{...styles.button, ...styles.primaryButton}}
            onClick={() => {
              resetForm();
              setModalMode('add');
              setShowModal(true);
            }}
          >
            <FiPlus size={12} /> Add Student
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div style={styles.searchBar}>
        <div style={styles.searchWrapper}>
          <FiSearch style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search by name, enrollment, email or phone..."
            style={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <button 
          style={styles.filterToggle}
          onClick={() => setShowFilters(!showFilters)}
        >
          <FiFilter size={12} />
          {showFilters ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />}
          Filters
          {activeFilterCount > 0 && (
            <span style={styles.activeFilterBadge}>{activeFilterCount}</span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div style={styles.filterPanel}>
          <div style={styles.filterGrid}>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>
                <FiBookOpen size={12} /> Course
              </label>
              <select 
                style={styles.filterSelect}
                value={filters.course}
                onChange={(e) => setFilters({...filters, course: e.target.value})}
              >
                <option value="">All Courses</option>
                <option value="B.Tech">B.Tech</option>
                <option value="M.Tech">M.Tech</option>
                <option value="B.Sc">B.Sc</option>
                <option value="M.Sc">M.Sc</option>
              </select>
            </div>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>
                <FiCalendar size={12} /> Semester
              </label>
              <select 
                style={styles.filterSelect}
                value={filters.semester}
                onChange={(e) => setFilters({...filters, semester: e.target.value})}
              >
                <option value="">All Semesters</option>
                {[1,2,3,4,5,6,7,8].map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>
                <FiUsers size={12} /> Department
              </label>
              <select 
                style={styles.filterSelect}
                value={filters.department}
                onChange={(e) => setFilters({...filters, department: e.target.value})}
              >
                <option value="">All Departments</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
                <option value="Electrical">Electrical</option>
              </select>
            </div>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>
                <FiToggleRight size={12} /> Status
              </label>
              <select 
                style={styles.filterSelect}
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          
          {activeFilterCount > 0 && (
            <button style={styles.clearFilters} onClick={clearFilters}>
              <FiX size={12} /> Clear All Filters
            </button>
          )}
        </div>
      )}

      {/* Bulk Actions Bar */}
      {selectedRows.length > 0 && (
        <div style={styles.bulkActionsBar}>
          <span style={styles.bulkActionsText}>
            <FiUsers size={14} />
            {selectedRows.length} student{selectedRows.length > 1 ? 's' : ''} selected
          </span>
          <div style={styles.bulkActionsButtons}>
            <button style={styles.bulkActionButton}>
              <FiMail size={11} /> Email
            </button>
            <button style={styles.bulkActionButton} onClick={handleBulkDelete}>
              <FiTrash2 size={11} /> Delete
            </button>
            <button style={styles.bulkActionButton} onClick={() => setSelectedRows([])}>
              <FiX size={11} /> Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th} width="30px">
                <input
                  type="checkbox"
                  style={styles.checkbox}
                  checked={selectAll}
                  onChange={handleSelectAll}
                />
              </th>
              <th style={styles.th}>Enrollment</th>
              <th style={styles.th}>Student</th>
              <th style={styles.th}>Course</th>
              <th style={styles.th}>Sem</th>
              <th style={styles.th}>Department</th>
              <th style={styles.th}>Phone</th>
              <th style={styles.th}>Admission Year</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th} width="110px">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((student) => (
              <tr key={student._id}>
                <td style={styles.td}>
                  <input
                    type="checkbox"
                    style={styles.checkbox}
                    checked={selectedRows.includes(student._id)}
                    onChange={() => handleSelectRow(student._id)}
                  />
                </td>
                <td style={styles.td}>
                  <span style={{ fontWeight: '500', color: '#2563eb' }}>
                    {student.enrollmentNo}
                  </span>
                </td>
                <td style={styles.td}>
                  <div style={styles.studentInfo}>
                    <div style={styles.studentAvatar}>
                      {student.name?.charAt(0)}
                    </div>
                    <div style={styles.studentDetails}>
                      <span style={styles.studentName}>{student.name}</span>
                      <span style={styles.studentEmail}>{student.email}</span>
                    </div>
                  </div>
                </td>
                <td style={styles.td}>{student.course}</td>
                <td style={styles.td}>{student.semester}</td>
                <td style={styles.td}>{student.department}</td>
                <td style={styles.td}>{student.phone}</td>
                <td style={styles.td}>{student.admissionYear || '-'}</td>
                <td style={styles.td}>
                  <span style={styles.statusBadge(student.status)}>
                    {student.status}
                  </span>
                </td>
                <td style={styles.td}>
                  <div style={styles.actionButtons}>
                    <button
                      style={styles.actionButton('#3b82f6')}
                      onClick={() => handleView(student)}
                      title="View"
                    >
                      <FiEye size={11} />
                    </button>
                    <button
                      style={styles.actionButton('#10b981')}
                      onClick={() => handleEdit(student)}
                      title="Edit"
                    >
                      <FiEdit2 size={11} />
                    </button>
                    <button
                      style={styles.actionButton(student.status === 'Active' ? '#f59e0b' : '#10b981')}
                      onClick={() => handleToggleStatus(student._id, student.status)}
                      title={student.status === 'Active' ? 'Deactivate' : 'Activate'}
                    >
                      {student.status === 'Active' ? <FiToggleLeft size={11} /> : <FiToggleRight size={11} />}
                    </button>
                    <button
                      style={styles.actionButton('#ef4444')}
                      onClick={() => handleDelete(student._id)}
                      title="Delete"
                    >
                      <FiTrash2 size={11} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={styles.pagination}>
        <span style={styles.paginationInfo}>
          Showing {filteredStudents.length > 0 ? indexOfFirstItem + 1 : 0} to{' '}
          {Math.min(indexOfLastItem, filteredStudents.length)} of {filteredStudents.length} entries
        </span>
        <div style={styles.paginationControls}>
          <button 
            style={styles.paginationButton}
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            ‹
          </button>
          {[...Array(totalPages)].slice(0, 5).map((_, i) => {
            const pageNum = i + 1;
            return (
              <button
                key={pageNum}
                style={{
                  ...styles.paginationButton,
                  ...(currentPage === pageNum ? styles.activePageButton : {})
                }}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            );
          })}
          {totalPages > 5 && <span style={{ color: '#64748b' }}>...</span>}
          <button 
            style={styles.paginationButton}
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            ›
          </button>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {modalMode === 'add' && <><FiPlus /> Add New Student</>}
                {modalMode === 'edit' && <><FiEdit2 /> Edit Student</>}
                {modalMode === 'view' && <><FiEye /> Student Details</>}
                {modalMode === 'import' && <><FiUpload /> Import Students</>}
              </h3>
              <button style={styles.closeButton} onClick={() => setShowModal(false)}>
                <FiX />
              </button>
            </div>

            {modalMode === 'import' ? (
              <div>
                <div style={styles.modalBody}>
                  <div style={styles.importArea}>
                    <FiUpload style={styles.importIcon} />
                    <div style={styles.importText}>Preview Import Data</div>
                    <div style={styles.importSubtext}>
                      {importData.length} records found in file
                    </div>
                  </div>
                  {importData.length > 0 && (
                    <div style={{ maxHeight: '300px', overflow: 'auto' }}>
                      <table style={styles.importTable}>
                        <thead>
                          <tr>
                            {Object.keys(importData[0]).map(key => (
                              <th key={key} style={styles.importTh}>{key}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {importData.slice(0, 5).map((row, idx) => (
                            <tr key={idx}>
                              {Object.values(row).map((val, i) => (
                                <td key={i} style={styles.importTd}>
                                  {String(val).substring(0, 20)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {importData.length > 5 && (
                        <div style={{ textAlign: 'center', marginTop: '8px', color: '#64748b', fontSize: '12px' }}>
                          ... and {importData.length - 5} more records
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div style={styles.modalFooter}>
                  <button 
                    type="button"
                    style={{...styles.button, ...styles.secondaryButton}}
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="button"
                    style={{...styles.button, ...styles.primaryButton}}
                    onClick={importStudents}
                    disabled={loading}
                  >
                    <FiUpload size={12} /> Import Students
                  </button>
                </div>
              </div>
            ) : modalMode === 'view' && viewStudent ? (
              <div>
                <div style={styles.modalBody}>
                  <div style={styles.detailsGrid}>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}><FiHash /> Enrollment No</div>
                      <div style={styles.detailValue}>{viewStudent.enrollmentNo}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}><FiUser /> Name</div>
                      <div style={styles.detailValue}>{viewStudent.name}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}><FiMail /> Email</div>
                      <div style={styles.detailValue}>{viewStudent.email}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}><FiPhone /> Phone</div>
                      <div style={styles.detailValue}>{viewStudent.phone}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}><FiBookOpen /> Course</div>
                      <div style={styles.detailValue}>{viewStudent.course}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}><FiCalendar /> Semester</div>
                      <div style={styles.detailValue}>{viewStudent.semester}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}><FiUsers /> Department</div>
                      <div style={styles.detailValue}>{viewStudent.department}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}>Admission Year</div>
                      <div style={styles.detailValue}>{viewStudent.admissionYear || 'N/A'}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}><FiMapPin /> Address</div>
                      <div style={styles.detailValue}>{viewStudent.address || 'N/A'}</div>
                    </div>
                    <div style={styles.detailItem}>
                      <div style={styles.detailLabel}>Status</div>
                      <div style={styles.detailValue}>
                        <span style={styles.statusBadge(viewStudent.status)}>
                          {viewStudent.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div style={styles.modalFooter}>
                  <button 
                    type="button"
                    style={{...styles.button, ...styles.primaryButton}}
                    onClick={() => setShowModal(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div style={styles.modalBody}>
                  <div style={styles.formGrid}>
                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>
                        <FiHash /> Enrollment Number *
                      </label>
                      <input
                        type="text"
                        name="enrollmentNo"
                        style={styles.formInput}
                        value={formData.enrollmentNo}
                        onChange={(e) => setFormData({...formData, enrollmentNo: e.target.value})}
                        disabled={modalMode === 'edit'}
                        placeholder="e.g., 2024CS001"
                      />
                      {formErrors.enrollmentNo && <div style={styles.errorText}>{formErrors.enrollmentNo}</div>}
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>
                        <FiUser /> Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        style={styles.formInput}
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Enter full name"
                      />
                      {formErrors.name && <div style={styles.errorText}>{formErrors.name}</div>}
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>
                        <FiMail /> Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        style={styles.formInput}
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="student@college.edu"
                      />
                      {formErrors.email && <div style={styles.errorText}>{formErrors.email}</div>}
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>
                        <FiPhone /> Phone *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        style={styles.formInput}
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="9876543210"
                      />
                      {formErrors.phone && <div style={styles.errorText}>{formErrors.phone}</div>}
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>
                        <FiBookOpen /> Course *
                      </label>
                      <select
                        name="course"
                        style={styles.formSelect}
                        value={formData.course}
                        onChange={(e) => setFormData({...formData, course: e.target.value})}
                      >
                        <option value="">Select Course</option>
                        <option value="B.Tech">B.Tech</option>
                        <option value="M.Tech">M.Tech</option>
                        <option value="B.Sc">B.Sc</option>
                        <option value="M.Sc">M.Sc</option>
                      </select>
                      {formErrors.course && <div style={styles.errorText}>{formErrors.course}</div>}
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>
                        <FiCalendar /> Semester *
                      </label>
                      <select
                        name="semester"
                        style={styles.formSelect}
                        value={formData.semester}
                        onChange={(e) => setFormData({...formData, semester: e.target.value})}
                      >
                        <option value="">Select Semester</option>
                        {[1,2,3,4,5,6,7,8].map(sem => (
                          <option key={sem} value={sem}>Semester {sem}</option>
                        ))}
                      </select>
                      {formErrors.semester && <div style={styles.errorText}>{formErrors.semester}</div>}
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>
                        <FiUsers /> Department *
                      </label>
                      <select
                        name="department"
                        style={styles.formSelect}
                        value={formData.department}
                        onChange={(e) => setFormData({...formData, department: e.target.value})}
                      >
                        <option value="">Select Department</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Mechanical">Mechanical</option>
                        <option value="Civil">Civil</option>
                        <option value="Electrical">Electrical</option>
                      </select>
                      {formErrors.department && <div style={styles.errorText}>{formErrors.department}</div>}
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>Admission Year</label>
                      <input
                        type="text"
                        name="admissionYear"
                        style={styles.formInput}
                        value={formData.admissionYear}
                        onChange={(e) => setFormData({...formData, admissionYear: e.target.value})}
                        placeholder="e.g., 2024"
                      />
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>Status</label>
                      <select
                        name="status"
                        style={styles.formSelect}
                        value={formData.status}
                        onChange={(e) => setFormData({...formData, status: e.target.value})}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>

                    <div style={{ gridColumn: 'span 2' }}>
                      <div style={styles.formGroup}>
                        <label style={styles.formLabel}>Address</label>
                        <textarea
                          name="address"
                          style={{...styles.formInput, minHeight: '60px', resize: 'vertical'}}
                          value={formData.address}
                          onChange={(e) => setFormData({...formData, address: e.target.value})}
                          placeholder="Enter full address"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div style={styles.modalFooter}>
                  <button 
                    type="button"
                    style={{...styles.button, ...styles.secondaryButton}}
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    style={{...styles.button, ...styles.primaryButton}}
                    disabled={loading}
                  >
                    <FiSave size={12} /> {modalMode === 'add' ? 'Add Student' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;