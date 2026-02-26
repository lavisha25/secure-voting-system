const mongoose = require("mongoose");

const electionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Election title is required"],
            trim: true,
            maxlength: 200,
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            maxlength: 1000,
        },
        startTime: {
            type: Date,
            required: [true, "Start time is required"],
        },
        endTime: {
            type: Date,
            required: [true, "End time is required"],
        },
        status: {
            type: String,
            enum: ["draft", "active", "ended", "published"],
            default: "draft",
        },
        onChainId: {
            type: Number,
            default: null,
        },
        candidates: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Candidate",
            },
        ],
        totalVotes: {
            type: Number,
            default: 0,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Virtual to check if election is currently active
electionSchema.virtual("isActive").get(function () {
    const now = new Date();
    return (
        this.status === "active" && now >= this.startTime && now <= this.endTime
    );
});

electionSchema.set("toJSON", { virtuals: true });
electionSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Election", electionSchema);
