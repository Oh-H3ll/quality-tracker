import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Issue {
  id: number;
  timestamp: string;
  description: string;
  responsible: string;
  severity: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Resolved' | 'Closed';
}

export default function IssuesPage() {
  // --- Core States ---
  const [issues, setIssues] = useState<Issue[]>([]);
  const [description, setDescription] = useState('');
  const [responsible, setResponsible] = useState('');
  const [severity, setSeverity] = useState<'High' | 'Medium' | 'Low'>('High');
  const [loading, setLoading] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Load Initial Dataset
  useEffect(() => {
    const mockData: Issue[] = [
      { id: 4, timestamp: '2026-06-23T10:36:36.000Z', description: 'Batch 04 pH variant deviation', responsible: 'Lab tech', severity: 'High', status: 'Resolved' },
      { id: 3, timestamp: '2026-06-23T10:04:57.000Z', description: 'high temperature in warehouse 3', responsible: 'Unassigned', severity: 'High', status: 'Resolved' },
      { id: 2, timestamp: '2026-06-22T16:34:44.000Z', description: 'Temperature drop in packaging-stage line', responsible: 'production', severity: 'High', status: 'Closed' },
      { id: 1, timestamp: '2026-06-22T16:31:40.000Z', description: 'package material broken in lot 12345', responsible: 'QA', severity: 'High', status: 'Open' }
    ];
    setIssues(mockData);
    setLoading(false);
  }, []);

  // Submit Handler for New Logs
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const newIssue: Issue = {
      id: issues.length > 0 ? Math.max(...issues.map(i => i.id)) + 1 : 1,
      timestamp: new Date().toISOString(),
      description,
      responsible: responsible.trim() || 'Unassigned',
      severity,
      status: 'Open'
    };

    setIssues([newIssue, ...issues]);
    setDescription('');
    setResponsible('');
  };

  // Cycle Through Lifecycle Statuses
  const handleUpdateStatus = (id: number, currentStatus: 'Open' | 'Resolved' | 'Closed') => {
    const statusMap: Record<string, 'Open' | 'Resolved' | 'Closed'> = {
      Open: 'Resolved',
      Resolved: 'Closed',
      Closed: 'Open'
    };
    
    setIssues(issues.map(issue => 
      issue.id === id ? { ...issue, status: statusMap[currentStatus] } : issue
    ));
  };

  // --- Analytics Computations ---
  const severityCounts = issues.reduce((acc, curr) => {
    acc[curr.severity] = (acc[curr.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = [
    { name: 'High', value: severityCounts['High'] || 0, color: '#dc2626' },
    { name: 'Medium', value: severityCounts['Medium'] || 0, color: '#f59e0b' },
    { name: 'Low', value: severityCounts['Low'] || 0, color: '#0284c7' }
  ];

  const statusCounts = issues.reduce((acc, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const barData = [
    { name: 'Open', count: statusCounts['Open'] || 0, fill: '#ef4444' },
    { name: 'Resolved', count: statusCounts['Resolved'] || 0, fill: '#10b981' },
    { name: 'Closed', count: statusCounts['Closed'] || 0, fill: '#6b7280' }
  ];

  // --- Search & Filter Logic ---
  const filteredIssues = issues.filter(issue => {
    const matchesSearch = 
      issue.id.toString().includes(searchQuery) ||
      issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.responsible.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSeverity = severityFilter === 'All' || issue.severity === severityFilter;
    const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  // --- EXPORT DRIVERS ---
  const exportToCSV = () => {
    const headers = ['ID', 'Timestamp', 'Description', 'Responsible Party', 'Severity', 'Status'];
    const rows = filteredIssues.map(i => [
      `#${i.id}`,
      new Date(i.timestamp).toLocaleString(),
      `"${i.description.replace(/"/g, '""')}"`,
      i.responsible,
      i.severity,
      i.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Quality_Deviation_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Header Corporate Branding
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138); // Deep Corporate Blue
    doc.text('Quality Vulnerability & Deviation Ledger', 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    doc.text(`Generated: ${new Date().toLocaleString()} | Compliance Export`, 14, 26);

    const tableColumn = ["ID", "Logged Date", "Description", "Responsible", "Severity", "Status"];
    const tableRows = filteredIssues.map(issue => [
      `#${issue.id}`,
      new Date(issue.timestamp).toLocaleDateString(),
      issue.description,
      issue.responsible,
      issue.severity,
      issue.status
    ]);

    // Use explicit autoTable structural driver configuration
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 32,
      theme: 'striped',
      headStyles: { fillColor: [30, 58, 138] },
      styles: { fontSize: 9 }
    });

    doc.save(`Quality_Compliance_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* --- Log Entry Module Form --- */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h3 style={{ marginTop: 0, marginBottom: '16px', color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📋 Log New Vulnerability / Quality Deviation
        </h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 2, minWidth: '250px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: '#4b5563' }}>Vulnerability Description</label>
            <input 
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Temperature variant deviation in bio-storage line B"
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
            />
          </div>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: '#4b5563' }}>Responsible Owner</label>
            <input 
              type="text"
              value={responsible}
              onChange={(e) => setResponsible(e.target.value)}
              placeholder="e.g., QA Team / Lab Tech"
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
            />
          </div>
          <div style={{ width: '140px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: '#4b5563' }}>Severity Rating</label>
            <select 
              value={severity} 
              onChange={(e) => setSeverity(e.target.value as any)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', background: 'white' }}
            >
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>
          </div>
          <button type="submit" style={{ background: '#1e3a8a', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>
            Submit Log
          </button>
        </form>
      </div>

      {/* --- Charts & Analytics Dashboards --- */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {/* Ring Chart */}
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '15px', color: '#374151' }}>Risk Severity Distribution</h4>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={75} paddingAngle={4}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '15px', color: '#374151' }}>Deviation Lifecycle Status</h4>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* --- Table Filter & EXPORT Panel --- */}
      <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '8px', border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '12px', flex: 1, minWidth: '300px' }}>
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 Search descriptions, owners, or ID..."
            style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
          />
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', background: 'white' }}>
            <option value="All">All Severities</option>
            <option value="High">High Severity</option>
            <option value="Medium">Medium Severity</option>
            <option value="Low">Low Severity</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', background: 'white' }}>
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {/* Export Action Suite UI */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={exportToCSV} style={{ background: '#10b981', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            📥 Export CSV
          </button>
          <button onClick={exportToPDF} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            📄 Download PDF
          </button>
        </div>
      </div>

      {/* --- Live Vulnerability Matrix Table --- */}
      <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '18px', color: '#111827' }}>Live Quality Vulnerability Matrix</h3>
          <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 'bold', background: '#f0fdf4', padding: '4px 8px', borderRadius: '4px' }}>● Workspace Online</span>
        </div>

        {loading && <p style={{ color: '#6b7280', fontSize: '14px' }}>Loading ledger data...</p>}

        {filteredIssues.length === 0 && !loading && (
          <p style={{ color: '#6b7280', textAlign: 'center', padding: '30px', background: '#f9fafb', borderRadius: '6px' }}>
            No log entries match your specified filter matrices.
          </p>
        )}

        {filteredIssues.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb', color: '#4b5563', fontSize: '14px' }}>
                <th style={{ padding: '12px 8px' }}>ID</th>
                <th style={{ padding: '12px 8px' }}>Log Timestamp</th>
                <th style={{ padding: '12px 8px' }}>Issue Context & Parameters</th>
                <th style={{ padding: '12px 8px' }}>Responsible Party</th> 
                <th style={{ padding: '12px 8px' }}>Risk Severity</th>
                <th style={{ padding: '12px 8px' }}>Lifecycle Status</th>
                <th style={{ padding: '12px 8px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredIssues.map((issue) => (
                <tr key={issue.id} style={{ borderBottom: '1px solid #e5e7eb', fontSize: '14px' }}>
                  <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>#{issue.id}</td>
                  <td style={{ padding: '12px 8px', color: '#6b7280', fontSize: '13px' }}>
                    {new Date(issue.timestamp).toLocaleString()}
                  </td>
                  <td style={{ padding: '12px 8px', color: '#1f2937' }}>{issue.description}</td>
                  
                  <td style={{ padding: '12px 8px', color: '#4b5563', fontWeight: 500, fontStyle: issue.responsible === 'Unassigned' ? 'italic' : 'normal' }}>
                    {issue.responsible || 'Unassigned'}
                  </td>

                  <td style={{ padding: '12px 8px' }}>
                    <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', background: issue.severity === 'High' ? '#fee2e2' : issue.severity === 'Medium' ? '#fef3c7' : '#e0f2fe', color: issue.severity === 'High' ? '#991b1b' : issue.severity === 'Medium' ? '#92400e' : '#0369a1' }}>{issue.severity}</span>
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 500, border: `1px solid ${issue.status === 'Open' ? '#dc2626' : issue.status === 'Resolved' ? '#16a34a' : '#4b5563'}`, color: issue.status === 'Open' ? '#dc2626' : issue.status === 'Resolved' ? '#16a34a' : '#4b5563' }}>{issue.status}</span>
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <button onClick={() => handleUpdateStatus(issue.id, issue.status)} style={{ padding: '4px 10px', fontSize: '12px', cursor: 'pointer', background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '4px', fontWeight: 500 }}>
                      Cycle Status 🔄
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}