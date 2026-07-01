// Centralized Mock Database utilizing localStorage for persistence.
// This allows CRUD operations on the frontend to persist across reloads and update dashboards.

const DEFAULT_ADMINS = [
  { id: 'adm_1', name: 'Marcus Wright', email: 'admin@vcms.com', role: 'admin', status: 'active', createdBy: 'usr_sa_1', createdAt: '2026-05-10T10:00:00Z' },
  { id: 'adm_2', name: 'John Connor', email: 'john@vcms.com', role: 'admin', status: 'active', createdBy: 'usr_sa_1', createdAt: '2026-06-01T12:30:00Z' },
  { id: 'adm_3', name: 'Kyle Reese', email: 'kyle@vcms.com', role: 'admin', status: 'inactive', createdBy: 'usr_sa_1', createdAt: '2026-06-15T09:15:00Z' }
];

const DEFAULT_VENDORS = [
  { id: 'ven_1', name: 'Acme Solutions', email: 'vendor@vcms.com', role: 'vendor', status: 'active', createdBy: 'adm_1', createdAt: '2026-05-12T14:20:00Z' },
  { id: 'ven_2', name: 'Cyberdyne Systems', email: 'cyberdyne@vcms.com', role: 'vendor', status: 'active', createdBy: 'adm_1', createdAt: '2026-05-20T16:45:00Z' },
  { id: 'ven_3', name: 'Weyland-Yutani', email: 'weyland@vcms.com', role: 'vendor', status: 'active', createdBy: 'adm_2', createdAt: '2026-06-02T11:00:00Z' },
  { id: 'ven_4', name: 'Tyrell Corp', email: 'tyrell@vcms.com', role: 'vendor', status: 'inactive', createdBy: 'adm_2', createdAt: '2026-06-10T15:30:00Z' }
];

const DEFAULT_CLIENTS = [
  { id: 'cli_1', clientName: 'Stark Industries', email: 'pepper@stark.com', phone: '+1-555-0199', address: '10880 Wilshire Blvd, Los Angeles, CA', vendorId: 'ven_1', adminId: 'adm_1', status: 'active', notes: 'Key enterprise account. Prefers quarterly reviews.', createdAt: '2026-05-15T08:00:00Z' },
  { id: 'cli_2', clientName: 'Oscorp Technologies', email: 'norman@oscorp.com', phone: '+1-555-0142', address: 'Times Square, New York, NY', vendorId: 'ven_1', adminId: 'adm_1', status: 'active', notes: 'Invoiced monthly.', createdAt: '2026-05-18T10:30:00Z' },
  { id: 'cli_3', clientName: 'Wayne Enterprises', email: 'bruce@wayne.com', phone: '+1-555-0100', address: '1007 Mountain Drive, Gotham', vendorId: 'ven_2', adminId: 'adm_1', status: 'active', notes: 'High-volume shipping client.', createdAt: '2026-05-22T09:00:00Z' },
  { id: 'cli_4', clientName: 'LexCorp', email: 'lex@lexcorp.com', phone: '+1-555-0188', address: 'LexCorp Tower, Metropolis', vendorId: 'ven_3', adminId: 'adm_2', status: 'active', notes: 'Awaiting contract renewal.', createdAt: '2026-06-05T14:00:00Z' },
  { id: 'cli_5', clientName: 'Umbrella Corp', email: 'albert@umbrella.com', phone: '+1-555-0166', address: 'Raccoon City, Midwest', vendorId: 'ven_4', adminId: 'adm_2', status: 'inactive', notes: 'Account suspended pending compliance review.', createdAt: '2026-06-12T11:45:00Z' }
];

const DEFAULT_LOGS = [
  { id: 'log_1', performedBy: 'Sarah Connor', role: 'superadmin', action: 'CREATE_ADMIN', targetType: 'Admin', targetName: 'John Connor', timestamp: '2026-06-01T12:30:00Z' },
  { id: 'log_2', performedBy: 'Marcus Wright', role: 'admin', action: 'CREATE_VENDOR', targetType: 'Vendor', targetName: 'Cyberdyne Systems', timestamp: '2026-05-20T16:45:00Z' },
  { id: 'log_3', performedBy: 'Acme Solutions', role: 'vendor', action: 'CREATE_CLIENT', targetType: 'Client', targetName: 'Stark Industries', timestamp: '2026-05-15T08:00:00Z' },
  { id: 'log_4', performedBy: 'John Connor', role: 'admin', action: 'CREATE_VENDOR', targetType: 'Vendor', targetName: 'Weyland-Yutani', timestamp: '2026-06-02T11:00:00Z' }
];

// Initializer
const initializeDB = () => {
  if (!localStorage.getItem('vcms_admins')) {
    localStorage.setItem('vcms_admins', JSON.stringify(DEFAULT_ADMINS));
  }
  if (!localStorage.getItem('vcms_vendors')) {
    localStorage.setItem('vcms_vendors', JSON.stringify(DEFAULT_VENDORS));
  }
  if (!localStorage.getItem('vcms_clients')) {
    localStorage.setItem('vcms_clients', JSON.stringify(DEFAULT_CLIENTS));
  }
  if (!localStorage.getItem('vcms_logs')) {
    localStorage.setItem('vcms_logs', JSON.stringify(DEFAULT_LOGS));
  }
};

initializeDB();

// Helper to write audit logs
const addAuditLog = (action, targetType, targetName, user) => {
  const logs = JSON.parse(localStorage.getItem('vcms_logs') || '[]');
  const newLog = {
    id: `log_${Date.now()}`,
    performedBy: user?.name || 'System',
    role: user?.role || 'system',
    action,
    targetType,
    targetName,
    timestamp: new Date().toISOString()
  };
  localStorage.setItem('vcms_logs', JSON.stringify([newLog, ...logs]));
};

export const mockDb = {
  // --- ADMINS ---
  getAdmins: () => {
    return JSON.parse(localStorage.getItem('vcms_admins') || '[]');
  },
  createAdmin: (adminData, currentUser) => {
    const admins = mockDb.getAdmins();
    const newAdmin = {
      id: `adm_${Date.now()}`,
      ...adminData,
      role: 'admin',
      createdBy: currentUser?.id || 'usr_sa_1',
      createdAt: new Date().toISOString()
    };
    admins.unshift(newAdmin);
    localStorage.setItem('vcms_admins', JSON.stringify(admins));
    addAuditLog('CREATE_ADMIN', 'Admin', newAdmin.name, currentUser);
    return newAdmin;
  },
  updateAdmin: (id, adminData, currentUser) => {
    const admins = mockDb.getAdmins();
    const index = admins.findIndex(a => a.id === id);
    if (index === -1) throw new Error('Admin not found');
    
    admins[index] = { ...admins[index], ...adminData };
    localStorage.setItem('vcms_admins', JSON.stringify(admins));
    addAuditLog('UPDATE_ADMIN', 'Admin', admins[index].name, currentUser);
    return admins[index];
  },
  deleteAdmin: (id, currentUser) => {
    const admins = mockDb.getAdmins();
    const admin = admins.find(a => a.id === id);
    if (!admin) throw new Error('Admin not found');
    
    const filtered = admins.filter(a => a.id !== id);
    localStorage.setItem('vcms_admins', JSON.stringify(filtered));
    addAuditLog('DELETE_ADMIN', 'Admin', admin.name, currentUser);
    return true;
  },
  toggleAdminStatus: (id, currentUser) => {
    const admins = mockDb.getAdmins();
    const index = admins.findIndex(a => a.id === id);
    if (index === -1) throw new Error('Admin not found');
    
    const newStatus = admins[index].status === 'active' ? 'inactive' : 'active';
    admins[index].status = newStatus;
    localStorage.setItem('vcms_admins', JSON.stringify(admins));
    addAuditLog(`STATUS_TOGGLE_${newStatus.toUpperCase()}`, 'Admin', admins[index].name, currentUser);
    return admins[index];
  },

  // --- VENDORS ---
  getVendors: (currentUser) => {
    const allVendors = JSON.parse(localStorage.getItem('vcms_vendors') || '[]');
    if (!currentUser) return allVendors;
    
    // Scoping: Super Admin sees all. Admin sees only vendors they created.
    if (currentUser.role === 'superadmin') {
      return allVendors;
    } else if (currentUser.role === 'admin') {
      return allVendors.filter(v => v.createdBy === currentUser.id);
    }
    return [];
  },
  createVendor: (vendorData, currentUser) => {
    const vendors = JSON.parse(localStorage.getItem('vcms_vendors') || '[]');
    const newVendor = {
      id: `ven_${Date.now()}`,
      ...vendorData,
      role: 'vendor',
      createdBy: currentUser?.id || 'usr_ad_1',
      createdAt: new Date().toISOString()
    };
    vendors.unshift(newVendor);
    localStorage.setItem('vcms_vendors', JSON.stringify(vendors));
    addAuditLog('CREATE_VENDOR', 'Vendor', newVendor.name, currentUser);
    return newVendor;
  },
  updateVendor: (id, vendorData, currentUser) => {
    const vendors = JSON.parse(localStorage.getItem('vcms_vendors') || '[]');
    const index = vendors.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vendor not found');
    
    vendors[index] = { ...vendors[index], ...vendorData };
    localStorage.setItem('vcms_vendors', JSON.stringify(vendors));
    addAuditLog('UPDATE_VENDOR', 'Vendor', vendors[index].name, currentUser);
    return vendors[index];
  },
  deleteVendor: (id, currentUser) => {
    const vendors = JSON.parse(localStorage.getItem('vcms_vendors') || '[]');
    const vendor = vendors.find(v => v.id === id);
    if (!vendor) throw new Error('Vendor not found');
    
    const filtered = vendors.filter(v => v.id !== id);
    localStorage.setItem('vcms_vendors', JSON.stringify(filtered));
    
    // Also clean up or flag clients of this vendor
    const clients = JSON.parse(localStorage.getItem('vcms_clients') || '[]');
    const remainingClients = clients.filter(c => c.vendorId !== id);
    localStorage.setItem('vcms_clients', JSON.stringify(remainingClients));

    addAuditLog('DELETE_VENDOR', 'Vendor', vendor.name, currentUser);
    return true;
  },
  toggleVendorStatus: (id, currentUser) => {
    const vendors = JSON.parse(localStorage.getItem('vcms_vendors') || '[]');
    const index = vendors.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vendor not found');
    
    const newStatus = vendors[index].status === 'active' ? 'inactive' : 'active';
    vendors[index].status = newStatus;
    localStorage.setItem('vcms_vendors', JSON.stringify(vendors));
    addAuditLog(`STATUS_TOGGLE_${newStatus.toUpperCase()}`, 'Vendor', vendors[index].name, currentUser);
    return vendors[index];
  },

  // --- CLIENTS ---
  getClients: (currentUser) => {
    const allClients = JSON.parse(localStorage.getItem('vcms_clients') || '[]');
    if (!currentUser) return allClients;
    
    // Scoping: 
    // - Super Admin sees all. 
    // - Admin sees clients of vendors they created.
    // - Vendor sees only their own clients.
    if (currentUser.role === 'superadmin') {
      return allClients;
    } else if (currentUser.role === 'admin') {
      return allClients.filter(c => c.adminId === currentUser.id);
    } else if (currentUser.role === 'vendor') {
      return allClients.filter(c => c.vendorId === currentUser.id);
    }
    return [];
  },
  getClientById: (id) => {
    const clients = JSON.parse(localStorage.getItem('vcms_clients') || '[]');
    return clients.find(c => c.id === id);
  },
  createClient: (clientData, currentUser) => {
    const clients = JSON.parse(localStorage.getItem('vcms_clients') || '[]');
    const newClient = {
      id: `cli_${Date.now()}`,
      ...clientData,
      vendorId: currentUser?.id || 'ven_1',
      adminId: currentUser?.createdBy || 'adm_1', // Derived from Vendor's creator
      createdAt: new Date().toISOString()
    };
    clients.unshift(newClient);
    localStorage.setItem('vcms_clients', JSON.stringify(clients));
    addAuditLog('CREATE_CLIENT', 'Client', newClient.clientName, currentUser);
    return newClient;
  },
  updateClient: (id, clientData, currentUser) => {
    const clients = JSON.parse(localStorage.getItem('vcms_clients') || '[]');
    const index = clients.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Client not found');
    
    clients[index] = { ...clients[index], ...clientData };
    localStorage.setItem('vcms_clients', JSON.stringify(clients));
    addAuditLog('UPDATE_CLIENT', 'Client', clients[index].clientName, currentUser);
    return clients[index];
  },
  deleteClient: (id, currentUser) => {
    const clients = JSON.parse(localStorage.getItem('vcms_clients') || '[]');
    const client = clients.find(c => c.id === id);
    if (!client) throw new Error('Client not found');
    
    const filtered = clients.filter(c => c.id !== id);
    localStorage.setItem('vcms_clients', JSON.stringify(filtered));
    addAuditLog('DELETE_CLIENT', 'Client', client.clientName, currentUser);
    return true;
  },

  // --- AUDIT LOGS ---
  getAuditLogs: (currentUser) => {
    const allLogs = JSON.parse(localStorage.getItem('vcms_logs') || '[]');
    if (!currentUser || currentUser.role === 'superadmin') {
      return allLogs;
    }
    
    // Scoped logs for admins and vendors
    if (currentUser.role === 'admin') {
      return allLogs.filter(log => log.role === 'admin' || log.role === 'vendor');
    }
    
    return allLogs.filter(log => log.performedBy === currentUser.name);
  }
};
