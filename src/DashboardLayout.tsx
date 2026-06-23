import React from 'react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <nav style={{ background: '#1e3a8a', color: 'white', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>🛡️ Enterprise Quality Tracker</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '14px', background: '#3b82f6', padding: '4px 8px', borderRadius: '4px' }}>Admin Workspace</span>
        </div>
      </nav>
      
      {/* Main Content Area */}
      <main style={{ flex: 1, background: '#f3f4f6' }}>
        {children}
      </main>
    </div>
  );
}