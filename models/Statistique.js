const mongoose = require("mongoose");

const statistiqueSchema = new mongoose.Schema(
  {
    compagnieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    nombreSousStations: {
      type: Number,
      default: 0,
    },

    nombreTrajets: {
      type: Number,
      default: 0,
    },

    nombreReservationsTotal: {
      type: Number,
      default: 0,
    },

    nombreReservationsMois: {
      type: Number,
      default: 0,
    },

    chiffreAffaireTotal: {
      type: Number,
      default: 0,
    },

    chiffreAffaireMois: {
      type: Number,
      default: 0,
    },

    tauxOccupation: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // Statistiques par trajet
    trajetsPopulaires: [
      {
        trajetId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Trajet",
        },
        nombreReservations: Number,
      },
    ],

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Statistique", statistiqueSchema);
