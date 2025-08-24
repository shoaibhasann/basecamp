import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = Schema(
  {
    fullName: {
      type: String,
      required: [true, "fullname is required"],
      trim: true,
      maxLength: [30, "fullname can't be more than 30 characters long"],
    },

    username: {
      type: String,
      required: [true, "username is required"],
      trim: true,
      unique: [true, "username must be unique"],
      maxLength: [20, "username can't be more than 20 characters long"],
    },

    email: {
      type: String,
      required: [true, "email is required"],
      trim: true,
      lowercase: true,
      unique: [true, "email must be unique"],
      match: [
        /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/,
        "Invalid email format",
      ],
    },

    password: {
      type: String,
      required: [true, "password is required"],
      select: false,
      minLength: [8, "password must be atleast 8 characters long"],
    },

    avatar: {
      public_id: {
        type: String,
      },
      secure_url: {
        type: String,
      }
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    refreshTokens: [
      {
        type: String,
      },
    ],

    forgotPasswordToken: {
      type: String,
    },

    forgotPasswordExpiry: {
      type: Date,
    },

    emailVerificationToken: {
      type: String,
    },

    emailVerificationExpiry: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAcessToken = async function () {
  return await jwt.sign(
    { id: this._id, username: this.username, email: this.email },
    process.env.ACESS_TOKEN_SECRET,
    { expiresIn: process.env.ACESS_TOKEN_EXPIRY }
  );
};

userSchema.methods.generateRefreshToken = async function () {
  return await jwt.sign(
    { id: this._id, username: this.username, email: this.email },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
  );
};

userSchema.methods.generateTemporaryToken = async function () {
  const unhashedToken = crypto.randomBytes(20).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(unhashedToken)
    .digest("hex");
  
  const tokenExpiry = Date.now() + (20 * 60 * 1000); // 20 minutes
  return { unhashedToken, hashedToken, tokenExpiry };
};

export const User = model("User", userSchema);
