const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    trajetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trajet",
      required: true,
    },

    compagnieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Informations client (copie pour historique)
    nomClient: {
      type: String,
      required: true,
    },
    prenomClient: {
      type: String,
      required: true,
    },
    emailClient: {
      type: String,
      required: true,
    },
    telephoneClient: {
      type: String,
      required: true,
    },

    // Informations réservation
    dateVoyage: {
      type: Date,
      required: true,
    },

    nombrePlaces: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },

    prixTotal: {
      type: Number,
      required: true,
    },

    numeroReservation: {
      type: String,
      unique: true,
      required: true,
    },

    statut: {
      type: String,
      enum: ["en_attente", "confirmee", "annulee", "terminee"],
      default: "en_attente",
    },

    // QR Code pour validation
    qrCode: {
      type: String,
    },

    // Notes
    notes: {
      type: String,
      maxlength: 500,
    },

    // Métadonnées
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

// Générer automatiquement un numéro de réservation
reservationSchema.pre("save", async function (next) {
  if (!this.numeroReservation) {
    const count = await mongoose.model("Reservation").countDocuments();
    this.numeroReservation = `VBJ${Date.now()}${count + 1}`;
  }
  next();
});

// Index pour recherche
reservationSchema.index({ clientId: 1, dateVoyage: 1 });
reservationSchema.index({ compagnieId: 1, dateVoyage: 1 });
reservationSchema.index({ numeroReservation: 1 });

module.exports = mongoose.model("Reservation", reservationSchema);
