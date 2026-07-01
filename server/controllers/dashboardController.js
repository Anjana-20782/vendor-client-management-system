import User from '../models/User.js';
import Client from '../models/Client.js';
import AuditLog from '../models/AuditLog.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const { role, id } = req.user;
    
    let adminCount = 0;
    let vendorCount = 0;
    let clientCount = 0;

    if (role === 'superadmin') {
      // Global counts
      adminCount = await User.countDocuments({ role: 'admin' });
      vendorCount = await User.countDocuments({ role: 'vendor' });
      clientCount = await Client.countDocuments({});
    } else if (role === 'admin') {
      // Scoped to Admin
      vendorCount = await User.countDocuments({ role: 'vendor', createdBy: id });
      clientCount = await Client.countDocuments({ adminId: id });
    } else if (role === 'vendor') {
      // Scoped to Vendor
      clientCount = await Client.countDocuments({ vendorId: id });
    }

    res.status(200).json({
      status: 'success',
      data: {
        admins: adminCount,
        vendors: vendorCount,
        clients: clientCount
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getActivityLogs = async (req, res, next) => {
  try {
    const { role, id, name } = req.user;
    let query = {};

    if (role === 'superadmin') {
      // Super Admin reads all logs
      query = {};
    } else if (role === 'admin') {
      // Admin reads logs from their registered vendors
      // Find vendors created by this admin
      const vendors = await User.find({ role: 'vendor', createdBy: id });
      const vendorIds = vendors.map(v => v._id);

      query = {
        $or: [
          { performedBy: id },
          { performedBy: { $in: vendorIds } }
        ]
      };
    } else if (role === 'vendor') {
      // Vendor reads logs they performed
      query = { performedBy: id };
    }

    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(20);

    res.status(200).json({
      status: 'success',
      data: logs
    });
  } catch (error) {
    next(error);
  }
};
