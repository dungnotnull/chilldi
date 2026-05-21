import mongoose, { Schema, models } from 'mongoose'

const CommentSchema = new Schema(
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
    },
    message: {
      type: String,
      required: true,
      maxlength: 280,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

// Compound index for efficient queries, sorted by createdAt desc
CommentSchema.index({ sessionId: 1, roomId: 1, createdAt: -1 })

const CommentModel = models.Comment || mongoose.model('Comment', CommentSchema)

export default CommentModel
