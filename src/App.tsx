import React from 'react';
import DashboardLayout from './DashboardLayout';
import IssuesPage from './IssuesPage';

function App() {
  return (
    <DashboardLayout>
      <div style={{ padding: '10px 0' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', padding: '0 24px', margin: '20px 0 0 0', color: '#111827' }}>
          Quality Tracker Workspace
        </h2>
        <IssuesPage />
      </div>
    </DashboardLayout>
  );
}

export default App;