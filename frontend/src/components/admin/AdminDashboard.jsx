import React, { useState, useEffect } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { WelcomeHeroBanner } from '../dashboard/WelcomeHeroBanner';
import { LiveOperationalFleetPulse } from '../dashboard/LiveOperationalFleetPulse';
import { MiddleRowGrid } from '../dashboard/MiddleRowGrid';
import { BottomRowGrid } from '../dashboard/BottomRowGrid';
import {
  UserManagementView,
  RolePermissionsView,
  BranchManagementView,
  SubscriptionManagementView,
  AuditLogsView
} from './AdminSubViews';

export const AdminDashboard = ({
  currentUser,
  onLogout,
  onSwitchPortal
}) => {
  // Remember the open admin page across page reloads.
  const [activeTab, setActiveTab] = useState(() => {
    try { return sessionStorage.getItem('ttc_admin_tab') || 'dashboard'; } catch { return 'dashboard'; }
  });
  useEffect(() => {
    try { sessionStorage.setItem('ttc_admin_tab', activeTab); } catch { }
  }, [activeTab]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Admin notifications (bell icon): kept here so the header dropdown and the
  // "All Notifications" page share the same read / unread state.
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('ttc_admin_notifications_v1');
      if (saved) return JSON.parse(saved);
    } catch { }
    return [
      { id: 1, title: 'Maintenance Due: Volvo FH16 (TRK-01)', time: '12 min ago', type: 'warning', tab: 'configuration', read: false },
      { id: 2, title: 'Driver License Expiry: Marcus Vance in 20 days', time: '1 hr ago', type: 'info', tab: 'users', read: false },
      { id: 3, title: 'NH-44 Highway Congestion reroute SHP-8091', time: '2 hrs ago', type: 'warning', tab: 'audit', read: false },
      { id: 4, title: 'Invoice INV-2024-001 (₹45,000) pending payment', time: '3 hrs ago', type: 'info', tab: 'subscriptions', read: false },
      { id: 5, title: 'Warehouse Hyderabad Central: Low pallet stock', time: '5 hrs ago', type: 'alert', tab: 'branches', read: false }
    ];
  });
  useEffect(() => {
    try { localStorage.setItem('ttc_admin_notifications_v1', JSON.stringify(notifications)); } catch { }
  }, [notifications]);
  const markNotificationRead = (id) =>
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAllNotificationsRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const openNotification = (n) => {
    markNotificationRead(n.id);
    if (n.tab) setActiveTab(n.tab);
  };

  return (
    <div className="dashboard-layout">
      {/* 1. Left Sidebar matching Screenshot 2 */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={onLogout}
        onSwitchPortal={onSwitchPortal}
      />

      {/* 2. Main Executive Area */}
      <div className="dashboard-main">
        {/* Top bar with search, notification, date and portal switcher */}
        <AdminHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          currentUser={currentUser}
          onLogout={onLogout}
          onSwitchPortal={onSwitchPortal}
          onNavigateTab={setActiveTab}
          notifications={notifications}
          onOpenNotification={openNotification}
          onMarkAllRead={markAllNotificationsRead}
        />

        {/* Content Area */}
        <main className="dashboard-content-area">
          {activeTab === 'dashboard' && (
            <>
              {/* Row 1: Welcome Greeting + 4 KPI Cards + 360° Logistics Truck Card */}
              <WelcomeHeroBanner onCardClick={(tab) => setActiveTab(tab)} />

              {/* Row 1.5: Live Operational Fleet Pulse (12 summary cards matching Screenshot 4) */}
              <LiveOperationalFleetPulse onCardClick={(tab) => setActiveTab(tab)} />

              {/* Row 2: Fleet Performance Chart + Branch Distribution + Recent Activities */}
              <MiddleRowGrid onNavigate={(tab) => setActiveTab(tab)} />

              {/* Row 3: Subscription Overview + Upcoming Renewals + Promo Banner */}
              <BottomRowGrid
                onNavigate={(tab) => setActiveTab(tab)}
                onSelectPlan={(plan) => {
                  setSelectedPlan(plan);
                  setActiveTab('subscriptions');
                }}
              />
            </>
          )}

          {activeTab === 'users' && <UserManagementView />}
          {activeTab === 'roles' && <RolePermissionsView />}
          {activeTab === 'branches' && <BranchManagementView />}
          {activeTab === 'subscriptions' && <SubscriptionManagementView key={selectedPlan || 'plans'} highlightPlan={selectedPlan} />}

          {activeTab === 'notifications' && (
            <div className="module-container">
              <div className="module-header-row" style={{ flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h2 className="module-title">Notifications</h2>
                  <p className="module-desc">
                    {notifications.filter((n) => !n.read).length} unread of {notifications.length} operational alerts
                  </p>
                </div>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(255,122,26,0.35)', background: 'rgba(255,122,26,0.12)', color: '#FF9E4A', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                >
                  Mark all as read
                </button>
              </div>
              <div className="dashboard-card" style={{ padding: '8px', gap: '6px' }}>
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => openNotification(n)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
                      width: '100%', textAlign: 'left', padding: '12px 14px', borderRadius: '10px', cursor: 'pointer',
                      border: '1px solid rgba(255,255,255,0.06)',
                      background: n.read ? 'transparent' : 'rgba(255,122,26,0.06)'
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, background: n.read ? '#334155' : n.type === 'alert' ? '#ef4444' : n.type === 'warning' ? '#f59e0b' : '#38bdf8' }} />
                      <span style={{ color: n.read ? '#94a3b8' : '#fff', fontWeight: n.read ? 500 : 600, fontSize: '13px' }}>{n.title}</span>
                    </span>
                    <span style={{ color: '#64748b', fontSize: '11.5px', whiteSpace: 'nowrap' }}>{n.time}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'audit' && <AuditLogsView />}

          {activeTab === 'company' && (
            <div className="module-container">
              <h2 className="module-title">Enterprise Company Profile</h2>
              <p className="module-desc">TTC Fleet360 Logistics Network • Established Fleet Operator • ISO 9001:2015 Certified</p>
              <div className="dashboard-card" style={{ padding: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '13px' }}>
                  <div><strong>Legal Entity:</strong> TTC Global Freight & Fleet Solutions Pvt. Ltd.</div>
                  <div><strong>Operating Headquarters:</strong> Hyderabad Central Logistics Park, Telangana</div>
                  <div><strong>Total Fleet Assets:</strong> 120 Commercial Vehicles</div>
                  <div><strong>Active Drivers:</strong> 110 Commercial Pilots (CDL-A certified)</div>
                  <div><strong>Enterprise GSTIN:</strong> 36AAACT8492K1Z9</div>
                  <div><strong>Telematics Server:</strong> Active AWS S3 & Kafka Stream Live</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'configuration' && (
            <div className="module-container">
              <h2 className="module-title">System & Telemetry Configuration</h2>
              <p className="module-desc">Global platform synchronization parameters and telemetry polling intervals.</p>
              <div className="dashboard-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '480px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>GPS Telemetry Polling Frequency</label>
                    <input className="table-search-input" defaultValue="Every 5 seconds (Real-Time)" style={{ width: '100%', color: '#fff' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Speeding Alert Threshold</label>
                    <input className="table-search-input" defaultValue="85 KM/H" style={{ width: '100%', color: '#fff' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Electronic POD Certification Security</label>
                    <input className="table-search-input" defaultValue="SHA-256 Tamper-Proof Cryptographic Signature" style={{ width: '100%', color: '#fff' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="module-container">
              <h2 className="module-title">Enterprise Platform Settings</h2>
              <p className="module-desc">Manage system preferences, role notification policies and security defaults.</p>
              <div className="dashboard-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', color: '#cbd5e1' }}>
                  <label><input type="checkbox" defaultChecked /> Enable automatic driver license expiration reminders (30 days prior)</label>
                  <label><input type="checkbox" defaultChecked /> Require dual-factor biometric authorization for dispatch creation</label>
                  <label><input type="checkbox" defaultChecked /> High-definition 3D truck telemetry rendering on hero banner</label>
                  <label><input type="checkbox" defaultChecked /> Auto-generate electronic billing invoice upon ePOD certification</label>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
