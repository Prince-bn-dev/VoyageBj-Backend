const mongoose = require("mongoose");

const avisSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    compagnieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reservationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reservation",
      required: true,
    },

    note: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    commentaire: {
      type: String,
      maxlength: 1000,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index
avisSchema.index({ compagnieId: 1, note: -1 });
avisSchema.index({ clientId: 1 });

module.exports = mongoose.model("Avis", avisSchema);
