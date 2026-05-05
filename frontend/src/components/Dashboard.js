// components/Dashboard.js
import React from 'react';
import { 
  FiUsers, 
  FiBookOpen, 
  FiCalendar, 
  FiGrid, 
  FiTrendingUp,
  FiClock,
  FiCheckCircle
} from 'react-icons/fi';

const Dashboard = () => {
  const styles = {
    dashboard: {
      padding: '0',
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      gap: '20px',
      marginBottom: '32px',
    },
    statCard: {
      backgroundColor: '#ffffff',
      padding: '24px',
      borderRadius: '16px',
      border: '1px solid #eef2f6',
    },
    statHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px',
    },
    statIcon: (color) => ({
      width: '48px',
      height: '48px',
      backgroundColor: `${color}10`,
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: color,
      fontSize: '24px',
    }),
    statLabel: {
      fontSize: '13px',
      color: '#64748b',
      fontWeight: '500',
    },
    statValue: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#1e293b',
      marginBottom: '8px',
    },
    statTrend: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      fontSize: '12px',
      color: '#10b981',
      backgroundColor: '#10b98110',
      padding: '4px 8px',
      borderRadius: '30px',
      width: 'fit-content',
    },
    chartsRow: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '20px',
      marginBottom: '32px',
    },
    chartCard: {
      backgroundColor: '#ffffff',
      padding: '24px',
      borderRadius: '16px',
      border: '1px solid #eef2f6',
    },
    cardTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#1e293b',
      marginBottom: '20px',
    },
    activityList: {
      marginTop: '16px',
    },
    activityItem: {
      display: 'flex',
      alignItems: 'center',
      padding: '12px 0',
      borderBottom: '1px solid #f1f5f9',
    },
    activityIcon: {
      width: '40px',
      height: '40px',
      backgroundColor: '#f8fafc',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: '12px',
      color: '#2563eb',
    },
    activityContent: {
      flex: 1,
    },
    activityTitle: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#1e293b',
      marginBottom: '2px',
    },
    activityTime: {
      fontSize: '12px',
      color: '#94a3b8',
    },
    bottomGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    th: {
      textAlign: 'left',
      padding: '12px',
      fontSize: '12px',
      fontWeight: '600',
      color: '#64748b',
      borderBottom: '2px solid #f1f5f9',
    },
    td: {
      padding: '12px',
      fontSize: '13px',
      color: '#1e293b',
      borderBottom: '1px solid #f1f5f9',
    },
    statusBadge: (type) => ({
      padding: '4px 12px',
      borderRadius: '30px',
      fontSize: '11px',
      fontWeight: '600',
      backgroundColor: type === 'scheduled' ? '#10b98110' : '#f59e0b10',
      color: type === 'scheduled' ? '#10b981' : '#f59e0b',
      display: 'inline-block',
    }),
    progressItem: {
      marginBottom: '20px',
    },
    progressHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '8px',
      fontSize: '13px',
    },
    progressBar: {
      height: '8px',
      backgroundColor: '#f1f5f9',
      borderRadius: '30px',
      overflow: 'hidden',
    },
    progressFill: (width) => ({
      height: '100%',
      width: `${width}%`,
      backgroundColor: '#2563eb',
      borderRadius: '30px',
    }),
  };

  const stats = [
    { label: 'Total Students', value: '2,547', icon: FiUsers, color: '#2563eb', trend: '+12%' },
    { label: 'Total Subjects', value: '48', icon: FiBookOpen, color: '#10b981', trend: '+4%' },
    { label: 'Exam Groups', value: '156', icon: FiGrid, color: '#f59e0b', trend: '+8%' },
    { label: 'Exam Rooms', value: '24', icon: FiCalendar, color: '#ef4444', trend: '+2%' },
    { label: 'Upcoming Exams', value: '12', icon: FiClock, color: '#8b5cf6', trend: 'Today' },
  ];

  const activities = [
    { title: 'New exam created: Data Structures Final', time: '5 minutes ago', icon: FiCalendar },
    { title: 'Groups generated for Physics Mid-term', time: '1 hour ago', icon: FiUsers },
    { title: 'Seating arrangement for Room 201', time: '3 hours ago', icon: FiGrid },
    { title: 'Monthly report generated', time: '5 hours ago', icon: FiTrendingUp },
  ];

  const upcomingExams = [
    { name: 'Data Structures', subject: 'CS101', date: '2024-03-20', students: 45, status: 'scheduled' },
    { name: 'Database Systems', subject: 'CS201', date: '2024-03-22', students: 38, status: 'draft' },
    { name: 'Digital Electronics', subject: 'EC101', date: '2024-03-25', students: 42, status: 'scheduled' },
  ];

  return (
    <div style={styles.dashboard}>
      <div style={styles.statsGrid}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} style={styles.statCard}>
              <div style={styles.statHeader}>
                <div style={styles.statIcon(stat.color)}>
                  <Icon />
                </div>
                <span style={styles.statTrend}>{stat.trend}</span>
              </div>
              <div style={styles.statLabel}>{stat.label}</div>
              <div style={styles.statValue}>{stat.value}</div>
            </div>
          );
        })}
      </div>

      <div style={styles.chartsRow}>
        <div style={styles.chartCard}>
          <h3 style={styles.cardTitle}>Exam Distribution</h3>
          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
            {[65, 45, 75, 55, 85, 45, 70].map((height, i) => (
              <div key={i} style={{ flex: 1 }}>
                <div style={{
                  height: `${height}px`,
                  backgroundColor: '#2563eb',
                  borderRadius: '6px 6px 0 0',
                  marginBottom: '8px',
                }}></div>
                <div style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.cardTitle}>Recent Activity</h3>
          <div style={styles.activityList}>
            {activities.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div key={index} style={styles.activityItem}>
                  <div style={styles.activityIcon}>
                    <Icon size={16} />
                  </div>
                  <div style={styles.activityContent}>
                    <div style={styles.activityTitle}>{activity.title}</div>
                    <div style={styles.activityTime}>{activity.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={styles.bottomGrid}>
        <div style={styles.chartCard}>
          <h3 style={styles.cardTitle}>Upcoming Exams</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Exam</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Students</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {upcomingExams.map((exam, index) => (
                <tr key={index}>
                  <td style={styles.td}>
                    <div>{exam.name}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{exam.subject}</div>
                  </td>
                  <td style={styles.td}>{exam.date}</td>
                  <td style={styles.td}>{exam.students}</td>
                  <td style={styles.td}>
                    <span style={styles.statusBadge(exam.status)}>
                      {exam.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.cardTitle}>Room Utilization</h3>
          {[85, 70, 95, 60, 45].map((utilization, index) => (
            <div key={index} style={styles.progressItem}>
              <div style={styles.progressHeader}>
                <span>Room {101 + index}</span>
                <span style={{ fontWeight: '600', color: '#2563eb' }}>{utilization}%</span>
              </div>
              <div style={styles.progressBar}>
                <div style={styles.progressFill(utilization)}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;