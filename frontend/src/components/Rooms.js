// components/Rooms.js
import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiSearch, FiPlus, FiEdit2, FiTrash2, FiDownload,
  FiFilter, FiX, FiUsers, FiCheckCircle,
  FiAlertCircle, FiRefreshCw, FiSave, FiGrid
} from 'react-icons/fi';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    floor: '',
    roomType: '',
    status: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    booked: 0,
    totalCapacity: 0
  });
  
  const itemsPerPage = 10;
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // Form Data
  const [formData, setFormData] = useState({
    roomNumber: '',
    capacity: '',
    floor: '',
    roomType: 'Lecture Hall',
    status: 'Available'
  });

  const [formErrors, setFormErrors] = useState({});

  const styles = {
    container: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 100px)',
      overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    },
    header: {
      padding: '16px 24px',
      borderBottom: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px'
    },
    titleSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    },
    title: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#0f172a',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      margin: 0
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
      gap: '8px',
      flexWrap: 'wrap'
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
      transition: 'all 0.2s'
    },
    primaryButton: {
      backgroundColor: '#2563eb',
      color: '#ffffff',
      ':hover': { backgroundColor: '#1d4ed8' }
    },
    secondaryButton: {
      backgroundColor: '#ffffff',
      color: '#334155',
      border: '1px solid #e2e8f0',
      ':hover': { backgroundColor: '#f8fafc' }
    },
    searchBar: {
      padding: '12px 24px',
      borderBottom: '1px solid #e2e8f0',
      backgroundColor: '#f8fafc'
    },
    searchWrapper: {
      position: 'relative',
      maxWidth: '400px'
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
      padding: '8px 16px 8px 40px',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '13px',
      outline: 'none',
      ':focus': { borderColor: '#2563eb' }
    },
    filterToggle: {
      padding: '8px 14px',
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      cursor: 'pointer',
      fontSize: '13px',
      marginTop: '10px'
    },
    filterPanel: {
      padding: '16px 24px',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e2e8f0'
    },
    filterGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginBottom: '16px'
    },
    filterGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    },
    filterLabel: {
      fontSize: '12px',
      fontWeight: '500',
      color: '#475569'
    },
    filterSelect: {
      padding: '8px 12px',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      fontSize: '13px',
      backgroundColor: '#ffffff',
      cursor: 'pointer'
    },
    tableWrapper: {
      flex: 1,
      overflow: 'auto',
      padding: '0 24px'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '13px'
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
      zIndex: 10
    },
    td: {
      padding: '12px 8px',
      borderBottom: '1px solid #e2e8f0',
      color: '#0f172a'
    },
    statusBadge: (status) => ({
      padding: '4px 8px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '500',
      display: 'inline-block',
      backgroundColor: status === 'Available' ? '#dcfce7' : 
                       status === 'Booked' ? '#fff3cd' : '#fee2e2',
      color: status === 'Available' ? '#166534' : 
             status === 'Booked' ? '#856404' : '#991b1b'
    }),
    actionButtons: {
      display: 'flex',
      gap: '4px'
    },
    actionButton: (color) => ({
      padding: '4px',
      borderRadius: '4px',
      border: 'none',
      cursor: 'pointer',
      backgroundColor: color,
      color: '#ffffff',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '28px',
      height: '28px',
      transition: 'opacity 0.2s',
      ':hover': { opacity: 0.9 }
    }),
    checkbox: {
      width: '16px',
      height: '16px',
      cursor: 'pointer',
      accentColor: '#2563eb'
    },
    pagination: {
      padding: '12px 24px',
      borderTop: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#ffffff'
    },
    paginationInfo: {
      fontSize: '12px',
      color: '#64748b'
    },
    paginationControls: {
      display: 'flex',
      gap: '4px'
    },
    paginationButton: {
      padding: '6px 10px',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      fontSize: '12px',
      color: '#334155'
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
      borderRadius: '12px',
      width: '90%',
      maxWidth: '450px',
      maxHeight: '90vh',
      overflow: 'auto'
    },
    modalHeader: {
      padding: '16px 24px',
      borderBottom: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    modalTitle: {
      fontSize: '18px',
      fontWeight: '600',
      margin: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    closeButton: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      fontSize: '18px',
      color: '#64748b',
      padding: '4px'
    },
    modalBody: {
      padding: '24px'
    },
    formGroup: {
      marginBottom: '16px',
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
      outline: 'none',
      ':focus': { borderColor: '#2563eb', boxShadow: '0 0 0 2px rgba(37,99,235,0.1)' }
    },
    formSelect: {
      padding: '10px 12px',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      outline: 'none'
    },
    errorText: {
      color: '#ef4444',
      fontSize: '11px',
      marginTop: '2px'
    },
    modalFooter: {
      padding: '16px 24px',
      borderTop: '1px solid #e2e8f0',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px',
      backgroundColor: '#f8fafc'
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
    }
  };

  // Add keyframes
  const styleSheet = document.createElement("style");
  styleSheet.textContent = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
  document.head.appendChild(styleSheet);

  // Fetch rooms
  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/rooms`, {
        params: { search: searchTerm, ...filters, page: currentPage, limit: itemsPerPage }
      });
      setRooms(response.data.rooms || []);
    } catch (error) {
      toast.error('Failed to fetch rooms');
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters, currentPage]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/rooms/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  // Create room
  const createRoom = async (roomData) => {
    try {
      await axios.post(`${API_URL}/rooms`, roomData);
      toast.success('Room added successfully');
      fetchRooms();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add room');
      throw error;
    }
  };

  // Update room
  const updateRoom = async (id, roomData) => {
    try {
      await axios.put(`${API_URL}/rooms/${id}`, roomData);
      toast.success('Room updated successfully');
      fetchRooms();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update room');
      throw error;
    }
  };

  // Delete room
  const deleteRoom = async (id) => {
    try {
      await axios.delete(`${API_URL}/rooms/${id}`);
      toast.success('Room deleted successfully');
      fetchRooms();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete room');
      throw error;
    }
  };

  // Bulk delete
  const bulkDeleteRooms = async (ids) => {
    try {
      await axios.post(`${API_URL}/rooms/bulk-delete`, { ids });
      toast.success(`${ids.length} rooms deleted successfully`);
      setSelectedRows([]);
      setSelectAll(false);
      fetchRooms();
      fetchStats();
    } catch (error) {
      toast.error('Failed to delete rooms');
      console.error('Error bulk deleting:', error);
    }
  };

  // Download template (export functionality)
  const exportToExcel = () => {
    const exportData = rooms.map(room => ({
      roomNumber: room.roomNumber,
      capacity: room.capacity,
      floor: room.floor,
      roomType: room.roomType,
      status: room.status
    }));
    
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rooms');
    XLSX.writeFile(wb, `rooms_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Rooms exported successfully');
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.roomNumber) errors.roomNumber = 'Room number is required';
    if (!formData.capacity) errors.capacity = 'Capacity is required';
    else if (formData.capacity < 1) errors.capacity = 'Capacity must be at least 1';
    if (!formData.floor) errors.floor = 'Floor is required';
    if (!formData.roomType) errors.roomType = 'Room type is required';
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
        await createRoom(formData);
      } else {
        await updateRoom(selectedRoom._id, formData);
      }
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      roomNumber: '',
      capacity: '',
      floor: '',
      roomType: 'Lecture Hall',
      status: 'Available'
    });
    setFormErrors({});
  };

  const handleEdit = (room) => {
    setModalMode('edit');
    setSelectedRoom(room);
    setFormData(room);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      await deleteRoom(id);
    }
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRows([]);
    } else {
      setSelectedRows(currentItems.map(r => r._id));
    }
    setSelectAll(!selectAll);
  };

  const handleSelectRow = (id) => {
    if (selectedRows.includes(id)) {
      setSelectedRows(selectedRows.filter(rowId => rowId !== id));
      setSelectAll(false);
    } else {
      setSelectedRows([...selectedRows, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return;
    if (window.confirm(`Delete ${selectedRows.length} rooms?`)) {
      await bulkDeleteRooms(selectedRows);
    }
  };

  useEffect(() => {
    fetchRooms();
    fetchStats();
  }, [fetchRooms, fetchStats]);

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.roomNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          room.floor?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFloor = !filters.floor || room.floor === filters.floor;
    const matchesType = !filters.roomType || room.roomType === filters.roomType;
    const matchesStatus = !filters.status || room.status === filters.status;
    return matchesSearch && matchesFloor && matchesType && matchesStatus;
  });

  const currentItems = filteredRooms.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredRooms.length / itemsPerPage);
  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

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
          <h2 style={styles.title}><FiGrid /> Room Management</h2>
          <div style={styles.subtitle}>
            <span style={styles.statBadge}><FiGrid /> Total: {stats.total || 0}</span>
            <span style={styles.statBadge}><FiCheckCircle color="#10b981" /> Available: {stats.available || 0}</span>
            <span style={styles.statBadge}><FiAlertCircle color="#ef4444" /> Booked: {stats.booked || 0}</span>
            <span style={styles.statBadge}><FiUsers /> Total Capacity: {stats.totalCapacity || 0}</span>
          </div>
        </div>
        <div style={styles.actions}>
          <button style={{...styles.button, ...styles.secondaryButton}} onClick={exportToExcel}>
            <FiDownload size={12} /> Export
          </button>
          <button style={{...styles.button, ...styles.primaryButton}} onClick={() => { resetForm(); setModalMode('add'); setShowModal(true); }}>
            <FiPlus size={12} /> Add Room
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div style={styles.searchBar}>
        <div style={styles.searchWrapper}>
          <FiSearch style={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search by room number or floor..." 
            style={styles.searchInput} 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>
        <button style={styles.filterToggle} onClick={() => setShowFilters(!showFilters)}>
          <FiFilter size={12} /> Filters 
          {activeFilterCount > 0 && (
            <span style={{ backgroundColor: '#2563eb', color: '#fff', padding: '2px 6px', borderRadius: '10px', fontSize: '10px', marginLeft: '4px' }}>
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div style={styles.filterPanel}>
          <div style={styles.filterGrid}>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Floor</label>
              <select style={styles.filterSelect} value={filters.floor} onChange={(e) => setFilters({...filters, floor: e.target.value})}>
                <option value="">All Floors</option>
                <option value="G">Ground</option>
                <option value="1">1st Floor</option>
                <option value="2">2nd Floor</option>
                <option value="3">3rd Floor</option>
                <option value="4">4th Floor</option>
              </select>
            </div>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Room Type</label>
              <select style={styles.filterSelect} value={filters.roomType} onChange={(e) => setFilters({...filters, roomType: e.target.value})}>
                <option value="">All Types</option>
                <option value="Lecture Hall">Lecture Hall</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Auditorium">Auditorium</option>
                <option value="Smart Classroom">Smart Classroom</option>
                <option value="Seminar Hall">Seminar Hall</option>
              </select>
            </div>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Status</label>
              <select style={styles.filterSelect} value={filters.status} onChange={(e) => setFilters({...filters, status: e.target.value})}>
                <option value="">All Status</option>
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>
          {activeFilterCount > 0 && (
            <button style={{...styles.filterToggle, marginTop: 0, padding: '6px 12px' }} onClick={() => setFilters({ floor: '', roomType: '', status: '' })}>
              <FiX size={12} /> Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Bulk Actions Bar */}
      {selectedRows.length > 0 && (
        <div style={{ margin: '12px 24px', padding: '10px 16px', backgroundColor: '#2563eb', color: '#fff', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span><FiUsers /> {selectedRows.length} room(s) selected</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={{ padding: '6px 12px', backgroundColor: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '6px', color: '#fff', cursor: 'pointer' }} onClick={handleBulkDelete}>
              <FiTrash2 size={12} /> Delete
            </button>
            <button style={{ padding: '6px 12px', backgroundColor: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '6px', color: '#fff', cursor: 'pointer' }} onClick={() => setSelectedRows([])}>
              <FiX size={12} /> Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th} width="40px">
                <input type="checkbox" style={styles.checkbox} checked={selectAll} onChange={handleSelectAll} />
              </th>
              <th style={styles.th}>Room Number</th>
              <th style={styles.th}>Capacity</th>
              <th style={styles.th}>Floor</th>
              <th style={styles.th}>Room Type</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th} width="100px">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((room) => (
              <tr key={room._id}>
                <td style={styles.td}>
                  <input type="checkbox" style={styles.checkbox} checked={selectedRows.includes(room._id)} onChange={() => handleSelectRow(room._id)} />
                </td>
                <td style={styles.td}><strong style={{ color: '#2563eb' }}>{room.roomNumber}</strong></td>
                <td style={styles.td}>{room.capacity}</td>
                <td style={styles.td}>Floor {room.floor}</td>
                <td style={styles.td}>{room.roomType}</td>
                <td style={styles.td}><span style={styles.statusBadge(room.status)}>{room.status}</span></td>
                <td style={styles.td}>
                  <div style={styles.actionButtons}>
                    <button style={styles.actionButton('#3b82f6')} onClick={() => handleEdit(room)} title="Edit">
                      <FiEdit2 size={12} />
                    </button>
                    <button style={styles.actionButton('#ef4444')} onClick={() => handleDelete(room._id)} title="Delete">
                      <FiTrash2 size={12} />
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
          Showing {filteredRooms.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredRooms.length)} of {filteredRooms.length} entries
        </span>
        <div style={styles.paginationControls}>
          <button 
            style={styles.paginationButton} 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {[...Array(Math.min(totalPages, 5))].map((_, i) => {
            const pageNum = i + 1;
            return (
              <button 
                key={pageNum} 
                style={{...styles.paginationButton, ...(currentPage === pageNum ? styles.activePageButton : {})}} 
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            );
          })}
          {totalPages > 5 && <span style={{ padding: '0 4px' }}>...</span>}
          <button 
            style={styles.paginationButton} 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </button>
        </div>
      </div>

      {/* Modal for Add/Edit */}
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {modalMode === 'add' ? <><FiPlus /> Add New Room</> : <><FiEdit2 /> Edit Room</>}
              </h3>
              <button style={styles.closeButton} onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={styles.modalBody}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Room Number *</label>
                  <input 
                    type="text" 
                    name="roomNumber" 
                    style={styles.formInput} 
                    value={formData.roomNumber} 
                    onChange={(e) => setFormData({...formData, roomNumber: e.target.value})} 
                    placeholder="e.g., 101, LAB-01" 
                    required 
                  />
                  {formErrors.roomNumber && <div style={styles.errorText}>{formErrors.roomNumber}</div>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Capacity *</label>
                  <input 
                    type="number" 
                    name="capacity" 
                    style={styles.formInput} 
                    value={formData.capacity} 
                    onChange={(e) => setFormData({...formData, capacity: e.target.value})} 
                    placeholder="Number of students" 
                    min="1" 
                    required 
                  />
                  {formErrors.capacity && <div style={styles.errorText}>{formErrors.capacity}</div>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Floor *</label>
                  <input 
                    type="text" 
                    name="floor" 
                    style={styles.formInput} 
                    value={formData.floor} 
                    onChange={(e) => setFormData({...formData, floor: e.target.value})} 
                    placeholder="e.g., G, 1, 2, 3" 
                    required 
                  />
                  {formErrors.floor && <div style={styles.errorText}>{formErrors.floor}</div>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Room Type *</label>
                  <select 
                    name="roomType" 
                    style={styles.formSelect} 
                    value={formData.roomType} 
                    onChange={(e) => setFormData({...formData, roomType: e.target.value})} 
                    required
                  >
                    <option value="Lecture Hall">Lecture Hall</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Auditorium">Auditorium</option>
                    <option value="Smart Classroom">Smart Classroom</option>
                    <option value="Seminar Hall">Seminar Hall</option>
                  </select>
                  {formErrors.roomType && <div style={styles.errorText}>{formErrors.roomType}</div>}
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Status</label>
                  <select 
                    name="status" 
                    style={styles.formSelect} 
                    value={formData.status} 
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Available">Available</option>
                    <option value="Booked">Booked</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>
              <div style={styles.modalFooter}>
                <button type="button" style={{...styles.button, ...styles.secondaryButton}} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" style={{...styles.button, ...styles.primaryButton}} disabled={loading}>
                  <FiSave size={12} /> {modalMode === 'add' ? 'Add Room' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rooms;