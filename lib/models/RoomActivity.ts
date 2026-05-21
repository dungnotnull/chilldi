import mongoose, { Schema, models } from 'mongoose'

const RoomActivitySchema = new Schema(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    joinedAt: {
      type: Date,
      required: true,
    },
    lastHeartbeat: {
      type: Date,
      required: true,
      index: true,
    },
    leftAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
)

// Compound index for efficient active user queries
RoomActivitySchema.index({ sessionId: 1, roomId: 1, lastHeartbeat: -1 })

const RoomActivityModel = models.RoomActivity || mongoose.model('RoomActivity', RoomActivitySchema)

export default RoomActivityModel
