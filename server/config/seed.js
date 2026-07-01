import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Client from '../models/Client.js';
import AuditLog from '../models/AuditLog.js';
import RefreshToken from '../models/RefreshToken.js';
import logger from '../utils/logger.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vcms');
    logger.info('Database connection established for seeding');

    // Clean existing database states
    await User.deleteMany({});
    await Client.deleteMany({});
    await AuditLog.deleteMany({});
    await RefreshToken.deleteMany({});
    logger.warn('Pre-existing collection documents purged');

    // 1. Create Super Admin (Root)
    const superAdmin = await User.create({
      name: 'Sarah Connor',
      email: 'superadmin@vcms.com',
      password: 'password', // bcrypt pre-save middleware will automatically hash this
      role: 'superadmin',
      createdBy: null,
      status: 'active'
    });
    logger.info(`Super Admin created: ${superAdmin.email}`);

    // 2. Create Scoped Admin (Created by Super Admin)
    const adminUser = await User.create({
      name: 'Marcus Wright',
      email: 'admin@vcms.com',
      password: 'password',
      role: 'admin',
      createdBy: superAdmin._id,
      status: 'active'
    });
    logger.info(`Admin created: ${adminUser.email}`);

    // 3. Create Scoped Vendor (Created by Admin)
    const vendorUser = await User.create({
      name: 'Acme Solutions',
      email: 'vendor@vcms.com',
      password: 'password',
      role: 'vendor',
      createdBy: adminUser._id,
      status: 'active'
    });
    logger.info(`Vendor created: ${vendorUser.email}`);

    // 4. Create Scoped Clients (Created by Vendor, derived Admin ID)
    const client1 = await Client.create({
      clientName: 'Stark Industries',
      email: 'pepper@stark.com',
      phone: '+1-555-0199',
      address: '10880 Wilshire Blvd, Los Angeles, CA',
      vendorId: vendorUser._id,
      adminId: adminUser._id, // Scoped to Marcus Wright (Vendor's creator)
      status: 'active',
      notes: 'Key enterprise account. Prefers quarterly reviews.'
    });

    const client2 = await Client.create({
      clientName: 'Wayne Enterprises',
      email: 'bruce@wayne.com',
      phone: '+1-555-0100',
      address: '1007 Mountain Drive, Gotham',
      vendorId: vendorUser._id,
      adminId: adminUser._id,
      status: 'active',
      notes: 'High-volume shipping client.'
    });
    logger.info('Scoped clients initialized');

    // 5. Seed initial Audit Logs
    await AuditLog.create([
      {
        performedBy: superAdmin._id,
        performedByName: superAdmin.name,
        role: 'superadmin',
        action: 'CREATE_ADMIN',
        targetType: 'Admin',
        targetName: adminUser.name,
        timestamp: new Date(Date.now() - 3600000 * 2)
      },
      {
        performedBy: adminUser._id,
        performedByName: adminUser.name,
        role: 'admin',
        action: 'CREATE_VENDOR',
        targetType: 'Vendor',
        targetName: vendorUser.name,
        timestamp: new Date(Date.now() - 3600000)
      },
      {
        performedBy: vendorUser._id,
        performedByName: vendorUser.name,
        role: 'vendor',
        action: 'CREATE_CLIENT',
        targetType: 'Client',
        targetName: client1.clientName,
        timestamp: new Date()
      }
    ]);
    logger.info('Audit trail logs seeded');

    logger.info('Database seeding completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error(`Database seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
