const mongoose = require("mongoose");

const sousStationSchema = new mongoose.Schema(
  {
    compagnieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    nomAgence: {
      type: String,
      required: true,
      trim: true,
    },

    photo: {
      type: String,
      default: "default-station.png",
    },

    localisation: {
      ville: {
        type: String,
        required: true,
      },
      adresse: {
        type: String,
        required: true,
      },
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
    },

    joursOuverture: [
      {
        type: String,
        enum: [
          "Lundi",
          "Mardi",
          "Mercredi",
          "Jeudi",
          "Vendredi",
          "Samedi",
          "Dimanche",
        ],
      },
    ],

    heuresOuverture: {
      type: String, // Format: "08:00"
      required: true,
    },

    heuresFermeture: {
      type: String, // Format: "18:00"
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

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

module.exports = mongoose.model("SousStation", sousStationSchema);
