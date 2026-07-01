import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

export const getAdmins = async (req, res, next) => {
  try {
    const { page = 1, limit = 5, search = '' } = req.query;

    const query = { role: 'admin' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const admins = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      status: 'success',
      total,
      pages: Math.ceil(total / limit),
      data: admins
    });
  } catch (error) {
    next(error);
  }
};

export const createAdmin = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ status: 'error', message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ status: 'error', message: 'Email already in use' });
    }

    const newAdmin = await User.create({
      name,
      email,
      password,
      role: 'admin',
      createdBy: req.user._id,
      status: 'active'
    });

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'CREATE_ADMIN',
      targetType: 'Admin',
      targetName: newAdmin.name
    });

    res.status(201).json({
      status: 'success',
      data: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role,
        status: newAdmin.status,
        createdAt: newAdmin.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    const admin = await User.findOne({ _id: id, role: 'admin' });
    if (!admin) {
      return res.status(404).json({ status: 'error', message: 'Administrator not found' });
    }

    if (name) admin.name = name;
    if (email) {
      const emailUser = await User.findOne({ email });
      if (emailUser && emailUser._id.toString() !== id) {
        return res.status(409).json({ status: 'error', message: 'Email already in use' });
      }
      admin.email = email;
    }

    await admin.save();

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'UPDATE_ADMIN',
      targetType: 'Admin',
      targetName: admin.name
    });

    res.status(200).json({
      status: 'success',
      data: admin
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;

    const admin = await User.findOne({ _id: id, role: 'admin' });
    if (!admin) {
      return res.status(404).json({ status: 'error', message: 'Administrator not found' });
    }

    // Delete
    await User.deleteOne({ _id: id });

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'DELETE_ADMIN',
      targetType: 'Admin',
      targetName: admin.name
    });

    res.status(200).json({
      status: 'success',
      message: 'Administrator account deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const toggleAdminStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const admin = await User.findOne({ _id: id, role: 'admin' });
    if (!admin) {
      return res.status(404).json({ status: 'error', message: 'Administrator not found' });
    }

    const newStatus = admin.status === 'active' ? 'inactive' : 'active';
    admin.status = newStatus;
    await admin.save();

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: newStatus === 'active' ? 'STATUS_TOGGLE_ACTIVE' : 'STATUS_TOGGLE_INACTIVE',
      targetType: 'Admin',
      targetName: admin.name
    });

    res.status(200).json({
      status: 'success',
      data: admin
    });
  } catch (error) {
    next(error);
  }
};
