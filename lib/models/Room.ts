import mongoose, { Schema, models } from 'mongoose'
import { Room, RoomCategory } from '@/types'

const RoomSchema = new Schema<Room>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Ghibli', 'Cozy', 'Nature', 'Urban', 'Jazz Rap', 'Chill Cutie', 'Healing Soul'] as RoomCategory[],
    },
    description: {
      type: String,
      required: true,
      maxlength: 200,
    },
    videoId: {
      type: String,
      required: true,
    },
    audioId: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    isHero: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

const RoomModel = models.Room || mongoose.model<Room>('Room', RoomSchema)

export default RoomModel
