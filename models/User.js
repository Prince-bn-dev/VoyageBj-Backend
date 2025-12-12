const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["admin", "compagnie", "client"],
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    telephone: {
      type: String,
      required: true,
    },

    nom: {
      type: String,
      required: function () {
        return this.role === "client";
      },
    },
    prenom: {
      type: String,
      required: function () {
        return this.role === "client";
      },
    },
    age: {
      type: Number,
      required: function () {
        return this.role === "client";
      },
    },

    nomEntreprise: {
      type: String,
      required: function () {
        return this.role === "compagnie";
      },
    },
    ifu: {
      type: String,
      required: function () {
        return this.role === "compagnie";
      },
    },
    rccm: {
      type: String,
      required: function () {
        return this.role === "compagnie";
      },
    },

    documents: {
      autorisation: { type: String },
      accreditation: { type: String },
      autorisationAnatt: { type: String },
    },

    photoProfil: {
      type: String,
      default: "default-profile.png",
    },
    photoCouverture: {
      type: String,
    },
    npi: {
      type: Number,
      required: true,
      unique: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isApprovedByAdmin: {
      type: Boolean,
      default: function () {
        return this.role === "client" || this.role === "admin";
      },
    },
    emailVerificationToken: String,
    emailVerificationExpires: Date,

    resetPasswordToken: String,
    resetPasswordExpires: Date,

    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
