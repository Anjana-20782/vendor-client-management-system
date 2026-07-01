import Client from '../models/Client.js';
import AuditLog from '../models/AuditLog.js';

export const getClients = async (req, res, next) => {
  try {
    const { page = 1, limit = 5, search = '' } = req.query;

    // Apply the active user's scoping filter
    const query = { ...req.scope.filter };

    if (search) {
      // Direct text searching
      query.clientName = { $regex: search, $options: 'i' };
    }

    const clients = await Client.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Client.countDocuments(query);

    res.status(200).json({
      status: 'success',
      total,
      pages: Math.ceil(total / limit),
      data: clients
    });
  } catch (error) {
    next(error);
  }
};

export const getClientById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Enforce scoping check on single view
    const client = await Client.findOne({ _id: id, ...req.scope.filter });
    if (!client) {
      return res.status(404).json({ status: 'error', message: 'Client profile not found or outside authorized scope' });
    }

    res.status(200).json({
      status: 'success',
      data: client
    });
  } catch (error) {
    next(error);
  }
};

export const createClient = async (req, res, next) => {
  try {
    const { clientName, email, phone, address, status, notes } = req.body;

    if (!clientName || !email || !phone || !address) {
      return res.status(400).json({ status: 'error', message: 'Client name, email, phone, and address are required' });
    }

    // Derive parent admin ID from Vendor creator details
    const adminId = req.user.createdBy; // Injected during middleware session verify

    const newClient = await Client.create({
      clientName,
      email,
      phone,
      address,
      vendorId: req.user._id, // Owner is this vendor
      adminId,
      status: status || 'active',
      notes: notes || ''
    });

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'CREATE_CLIENT',
      targetType: 'Client',
      targetName: newClient.clientName
    });

    res.status(201).json({
      status: 'success',
      data: newClient
    });
  } catch (error) {
    next(error);
  }
};

export const updateClient = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { clientName, email, phone, address, status, notes } = req.body;

    // Scoping verification: Only creator Vendor can modify
    const client = await Client.findOne({ _id: id, vendorId: req.user._id });
    if (!client) {
      return res.status(404).json({ status: 'error', message: 'Client not found or write permissions restricted' });
    }

    if (clientName) client.clientName = clientName;
    if (email) client.email = email;
    if (phone) client.phone = phone;
    if (address) client.address = address;
    if (status) client.status = status;
    if (notes !== undefined) client.notes = notes;

    await client.save();

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'UPDATE_CLIENT',
      targetType: 'Client',
      targetName: client.clientName
    });

    res.status(200).json({
      status: 'success',
      data: client
    });
  } catch (error) {
    next(error);
  }
};

export const deleteClient = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Scoping verification: Only creator Vendor can delete
    const client = await Client.findOne({ _id: id, vendorId: req.user._id });
    if (!client) {
      return res.status(404).json({ status: 'error', message: 'Client not found or write permissions restricted' });
    }

    await Client.deleteOne({ _id: id });

    // Write to Audit Logs
    await AuditLog.create({
      performedBy: req.user._id,
      performedByName: req.user.name,
      role: req.user.role,
      action: 'DELETE_CLIENT',
      targetType: 'Client',
      targetName: client.clientName
    });

    res.status(200).json({
      status: 'success',
      message: 'Client portfolio deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
