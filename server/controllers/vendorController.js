import User from '../models/User.js';
import Client from '../models/Client.js';
import AuditLog from '../models/AuditLog.js';

export const getVendors = async (req, res, next) => {
  try {
    const { page = 1, limit = 5, search = '', status = 'all' } = req.query;

    // Build the query starting with role-specific scoping
    const query = { role: 'vendor', ...req.scope.filter };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    const vendors = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      status: 'success',
      total,
      pages: Math.ceil(total / limit),
      data: vendors
    });
  } catch (error) {
    next(error);
  }
};

export const createVendor = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ status: 'error', message: 'Company name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ status: 'error', message: 'Email already in use' });
    }

    const newVendor = await User.create({
      name,
      email,
      password,
      role: 'vendor',
      createdBy: req.user._id, // Scoped to creator Admin
      status: 'active'
    });

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'CREATE_VENDOR',
      targetType: 'Vendor',
      targetName: newVendor.name
    });

    res.status(201).json({
      status: 'success',
      data: {
        id: newVendor._id,
        name: newVendor.name,
        email: newVendor.email,
        role: newVendor.role,
        status: newVendor.status,
        createdAt: newVendor.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateVendor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    // Enforce scoping check during edit
    const vendor = await User.findOne({ _id: id, role: 'vendor', ...req.scope.filter });
    if (!vendor) {
      return res.status(404).json({ status: 'error', message: 'Vendor not found or outside authorized scope' });
    }

    if (name) vendor.name = name;
    if (email) {
      const emailUser = await User.findOne({ email });
      if (emailUser && emailUser._id.toString() !== id) {
        return res.status(409).json({ status: 'error', message: 'Email already in use' });
      }
      vendor.email = email;
    }

    await vendor.save();

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'UPDATE_VENDOR',
      targetType: 'Vendor',
      targetName: vendor.name
    });

    res.status(200).json({
      status: 'success',
      data: vendor
    });
  } catch (error) {
    next(error);
  }
};

export const deleteVendor = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Enforce scoping check during deletion
    const vendor = await User.findOne({ _id: id, role: 'vendor', ...req.scope.filter });
    if (!vendor) {
      return res.status(404).json({ status: 'error', message: 'Vendor not found or outside authorized scope' });
    }

    // Delete Vendor
    await User.deleteOne({ _id: id });

    // Cascade delete: purge all Clients under this Vendor
    await Client.deleteMany({ vendorId: id });

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'DELETE_VENDOR',
      targetType: 'Vendor',
      targetName: vendor.name
    });

    res.status(200).json({
      status: 'success',
      message: 'Vendor and associated clients deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const toggleVendorStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Scoping check
    const vendor = await User.findOne({ _id: id, role: 'vendor', ...req.scope.filter });
    if (!vendor) {
      return res.status(404).json({ status: 'error', message: 'Vendor not found or outside authorized scope' });
    }

    const newStatus = vendor.status === 'active' ? 'inactive' : 'active';
    vendor.status = newStatus;
    await vendor.save();

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: newStatus === 'active' ? 'STATUS_TOGGLE_ACTIVE' : 'STATUS_TOGGLE_INACTIVE',
      targetType: 'Vendor',
      targetName: vendor.name
    });

    res.status(200).json({
      status: 'success',
      data: vendor
    });
  } catch (error) {
    next(error);
  }
};
