import mongoose, { Schema, models } from 'mongoose'
import { User, Career } from '@/types'

const UserSchema = new Schema<User>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: false,
      unique: true,
      sparse: true, // Allows multiple null values
      trim: true,
      minlength: 2,
      maxlength: 20,
    },
    age: {
      type: Number,
      required: false,
      min: 13,
      max: 120,
    },
    gender: {
      type: String,
      required: false,
    },
    career: {
      type: String,
      required: false,
      enum: ['Student', 'Developer', 'Designer', 'Writer', 'Teacher', 'Other'] as Career[],
    },
    avatar: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
)

const UserModel = models.User || mongoose.model<User>('User', UserSchema)

export default UserModel
