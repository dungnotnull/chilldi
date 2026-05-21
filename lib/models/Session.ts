import mongoose, { Schema, models } from 'mongoose'

const SessionSchema = new Schema(
  {
    sessionTime: {
      type: Date,
      required: true,
      index: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
)

const SessionModel = models.Session || mongoose.model('Session', SessionSchema)

export default SessionModel
