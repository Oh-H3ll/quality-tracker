import React, { useState, useEffect } from 'react';

export interface Issue {
  id: number;
  timestamp: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'Resolved' | 'Closed';
  responsible: string; // 👈 Track owner parameters
  createdAt: string;
  updatedAt: string;
}

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [responsible, setResponsible] = useState(''); // 👈 State for tracking input
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // --- Read Database rows from Live Python API on load ---
  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/issues');
      if (response.ok) {
        const data = await response.json();
        setIssues(data);
      }
    } catch (error) {
      print("🔴 UI Fetch Error: ", error);
    } finally {
      setLoading(false);
    }
  };

  // --- POST Log submission to SQLite Database ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          severity,
          responsible: responsible.trim() || 'Unassigned' // 👈 Send new field
        })
      });

      if (response.ok) {
        // Clear forms and fetch fresh rows
        setDescription('');
        setResponsible('');
        fetchIssues();
      }
    } catch (error) {
      console.error("🔴 Submission Error: ", error);
    }
  };

  // --- Cycle Status Pipeline via API ---
  const handleUpdateStatus = async (id: number, currentStatus: 'Open' | 'Resolved' | 'Closed') => {
    const nextStatusMap: Record<string, 'Open' | 'Resolved' | 'Closed'> = {
      'Open': 'Resolved',
      'Resolved': 'Closed',
      'Closed': 'Open'
    };
    
    const nextStatus = nextStatusMap[currentStatus];

    try {
      const response = await fetch(`http://localhost:5000/api/issues/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });

      if (response.ok) {
        fetchIssues();
      }
    } catch (error) {
      console.error("🔴 Status Update Error: ", error);
    }
  };

  const totalIssues = issues.length;
  const highRiskIssues = issues.filter(i => i.severity === 'High' && i.status !== 'Closed').length;
  const resolvedOrClosedCount = issues.filter(i => i.status === 'Resolved' || i.status === 'Closed').length;
  const resolutionRate = totalIssues > 0 ? Math.round((resolvedOrClosedCount / totalIssues) * 100) : 0;

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = 
      issue.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (issue.responsible && issue.responsible.toLowerCase().includes(searchQuery.toLowerCase())) ||
      issue.id.toString() === searchQuery;
    const matchesSeverity = severityFilter === 'All' || issue.severity === severityFilter;
    const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #2563eb' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Total Logged Issues</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#111827', marginTop: '4px' }}>{totalIssues}</div>
        </div>

        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #dc2626' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Active High Risk</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: highRiskIssues > 0 ? '#dc2626' : '#111827', marginTop: '4px' }}>
            {highRiskIssues}
          </div>
        </div>

        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #16a34a' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Resolution Rate</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#16a34a', marginTop: '4px' }}>{resolutionRate}%</div>
        </div>
      </div>
      
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', color: '#1e3a8a' }}>📋 Log New Vulnerability / Quality Deviation</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 2, minWidth: '250px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', color: '#4b5563', fontWeight: 500 }}>Vulnerability Description</label>
            <input 
              type="text" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Temperature variant deviation in bio-storage line B"
              style={{ width: '100%', padding: '8px 12px', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '14px' }}
            />
          </div>

          {/* 💥 NEW RESPONSIBLE OWNER INPUT FIELD */}
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', color: '#4b5563', fontWeight: 500 }}>Responsible Owner</label>
            <input 
              type="text" 
              value={responsible}
              onChange={(e) => setResponsible(e.target.value)}
              placeholder="e.g., QA Team / Lab Tech"
              style={{ width: '100%', padding: '8px 12px', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '14px' }}
            />
          </div>

          <div style={{ width: '150px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', color: '#4b5563', fontWeight: 500 }}>Severity Rating</label>
            <select 
              value={severity} 
              onChange={(e) => setSeverity(e.target.value as any)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '14px', background: 'white' }}
            >
              <option value="Low">Low Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="High">High Risk</option>
            </select>
          </div>
          <button type="submit" style={{ background: '#1e3a8a', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', height: '38px' }}>
            Submit Log
          </button>
        </form>
      </div>

      <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '8px', border: '1px solid #e5e7eb', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 Search descriptions, owners, or ID..."
            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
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
      </div>

      <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '18px', color: '#111827' }}>Live Quality Vulnerability Matrix</h3>
          <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 'bold', background: '#f0fdf4', padding: '4px 8px', borderRadius: '4px' }}>● Workspace Online</span>
        </div>

        {loading && <p style={{ color: '#6b7280', fontSize: '14px' }}>Loading ledger...</p>}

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
                <th style={{ padding: '12px 8px' }}>Responsible Party</th> {/* 👈 Header updated */}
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
                  
                  {/* 💥 DISPLAY NEW RESPONSIBLE CELL */}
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