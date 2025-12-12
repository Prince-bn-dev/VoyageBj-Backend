const mongoose = require("mongoose");

const trajetSchema = new mongoose.Schema(
  {
    compagnieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    sousStationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SousStation",
      default: null, // null si c'est un parcours direct sans sous-station
    },

    pointDepart: {
      ville: {
        type: String,
        required: true,
      },
      lieu: {
        type: String,
        required: true,
      },
    },

    pointArrivee: {
      ville: {
        type: String,
        required: true,
      },
      lieu: {
        type: String,
        required: true,
      },
    },

    heureDepart: {
      type: String, // Format: "08:00"
      required: true,
    },

    heureArrivee: {
      type: String, // Format: "12:00"
      required: true,
    },

    joursDisponibles: [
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

    prix: {
      type: Number,
      required: true,
      min: 0,
    },

    nombrePlaces: {
      type: Number,
      required: true,
      default: 40,
    },

    placesDisponibles: {
      type: Number,
      required: true,
    },

    typeVehicule: {
      type: String,
      enum: ["Bus", "Minibus", "Voiture", "Autre"],
      default: "Bus",
    },

    description: {
      type: String,
      maxlength: 500,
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

// Index pour recherche rapide
trajetSchema.index({ "pointDepart.ville": 1, "pointArrivee.ville": 1 });
trajetSchema.index({ compagnieId: 1 });

module.exports = mongoose.model("Trajet", trajetSchema);
