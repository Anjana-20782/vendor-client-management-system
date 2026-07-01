import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    performedByName: {
      type: String,
      required: [true, 'Actor name is required']
    },
    role: {
      type: String,
      required: [true, 'User role is required']
    },
    action: {
      type: String,
      required: [true, 'Action description is required'],
      enum: [
        'CREATE_ADMIN', 'UPDATE_ADMIN', 'DELETE_ADMIN', 'STATUS_TOGGLE_ACTIVE', 'STATUS_TOGGLE_INACTIVE',
        'CREATE_VENDOR', 'UPDATE_VENDOR', 'DELETE_VENDOR',
        'CREATE_CLIENT', 'UPDATE_CLIENT', 'DELETE_CLIENT'
      ]
    },
    targetType: {
      type: String,
      required: [true, 'Target type is required'],
      enum: ['Admin', 'Vendor', 'Client']
    },
    targetName: {
      type: String,
      required: [true, 'Target resource name is required']
    },
    metadata: {
      type: Map,
      of: String,
      default: {}
    }
  },
  {
    timestamps: { createdAt: 'timestamp', updatedAt: false } // Only record creation time
  }
);

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
