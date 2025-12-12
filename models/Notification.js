const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    destinataireId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: [
        "nouvelle_inscription_compagnie",
        "inscription_approuvee",
        "inscription_refusee",
        "nouvelle_reservation",
        "reservation_confirmee",
        "reservation_annulee",
      ],
      required: true,
    },

    titre: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    // Données contextuelles
    data: {
      compagnieId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      reservationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reservation",
      },
      trajetId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trajet",
      },
    },

    isRead: {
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

// Index pour recherche rapide
notificationSchema.index({ destinataireId: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
