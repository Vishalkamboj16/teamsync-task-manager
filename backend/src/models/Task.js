import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    project_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    description: String,

    assigned_to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    assigned_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    status: {
      type: String,
      enum: [
        'TODO',
        'IN_PROGRESS',
        'COMPLETED',
        'APPROVED',
      ],
      default: 'TODO',
    },

    due_date: Date,

    reminder_sent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Task', taskSchema);