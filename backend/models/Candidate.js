const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Candidate name is required"],
            trim: true,
            maxlength: 100,
        },
        party: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "Independent",
        },
        description: {
            type: String,
            maxlength: 500,
            default: "",
        },
        image: {
            type: String,
            default: null,
        },
        election: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Election",
            required: true,
        },
        voteCount: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Candidate", candidateSchema);
