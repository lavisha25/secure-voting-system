const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VotingSystem", function () {
    let votingSystem;
    let owner, voter1, voter2, voter3;
    let electionId;
    let endTime;

    beforeEach(async function () {
        [owner, voter1, voter2, voter3] = await ethers.getSigners();

        const VotingSystem = await ethers.getContractFactory("VotingSystem");
        votingSystem = await VotingSystem.deploy();
        await votingSystem.waitForDeployment();

        electionId = 1;
        const block = await ethers.provider.getBlock("latest");
        endTime = block.timestamp + 3600; // 1 hour from now
    });

    // ───────────────── Deployment ─────────────────

    describe("Deployment", function () {
        it("Should set the correct owner", async function () {
            expect(await votingSystem.owner()).to.equal(owner.address);
        });

        it("Should start with zero elections", async function () {
            expect(await votingSystem.electionCount()).to.equal(0);
        });
    });

    // ───────────────── Election Creation ─────────────────

    describe("Election Creation", function () {
        it("Should allow owner to create an election", async function () {
            await expect(votingSystem.createElection(electionId, endTime))
                .to.emit(votingSystem, "ElectionCreated")
                .withArgs(electionId, endTime, owner.address);

            expect(await votingSystem.electionCount()).to.equal(1);
        });

        it("Should store correct election data", async function () {
            await votingSystem.createElection(electionId, endTime);
            const election = await votingSystem.getElection(electionId);

            expect(election.id).to.equal(electionId);
            expect(election.endTime).to.equal(endTime);
            expect(election.admin).to.equal(owner.address);
            expect(election.exists).to.be.true;
        });

        it("Should reject election creation by non-owner", async function () {
            await expect(
                votingSystem.connect(voter1).createElection(electionId, endTime)
            ).to.be.revertedWithCustomError(votingSystem, "OnlyOwner");
        });

        it("Should reject duplicate election ID", async function () {
            await votingSystem.createElection(electionId, endTime);
            await expect(
                votingSystem.createElection(electionId, endTime)
            ).to.be.revertedWithCustomError(votingSystem, "ElectionAlreadyExists");
        });

        it("Should reject election with past end time", async function () {
            const pastTime = Math.floor(Date.now() / 1000) - 3600;
            await expect(
                votingSystem.createElection(electionId, pastTime)
            ).to.be.revertedWithCustomError(votingSystem, "InvalidEndTime");
        });
    });

    // ───────────────── Vote Casting ─────────────────

    describe("Vote Casting", function () {
        beforeEach(async function () {
            await votingSystem.createElection(electionId, endTime);
        });

        it("Should allow a voter to cast a vote", async function () {
            const hashedVote = ethers.keccak256(
                ethers.toUtf8Bytes("1-candidate1-" + voter1.address)
            );

            await expect(votingSystem.connect(voter1).castVote(electionId, hashedVote))
                .to.emit(votingSystem, "VoteCast")
                .withArgs(electionId, hashedVote, (val) => val > 0, voter1.address);

            expect(await votingSystem.getVoteCount(electionId)).to.equal(1);
        });

        it("Should mark voter as having voted", async function () {
            const hashedVote = ethers.keccak256(
                ethers.toUtf8Bytes("1-candidate1-" + voter1.address)
            );

            await votingSystem.connect(voter1).castVote(electionId, hashedVote);
            expect(await votingSystem.checkIfVoted(electionId, voter1.address)).to.be.true;
        });

        it("Should store vote data correctly", async function () {
            const hashedVote = ethers.keccak256(
                ethers.toUtf8Bytes("1-candidate1-" + voter1.address)
            );

            await votingSystem.connect(voter1).castVote(electionId, hashedVote);
            const vote = await votingSystem.getVote(electionId, 0);

            expect(vote.hashedVote).to.equal(hashedVote);
            expect(vote.voter).to.equal(voter1.address);
        });

        it("Should allow multiple voters", async function () {
            const hash1 = ethers.keccak256(ethers.toUtf8Bytes("1-c1-" + voter1.address));
            const hash2 = ethers.keccak256(ethers.toUtf8Bytes("1-c2-" + voter2.address));
            const hash3 = ethers.keccak256(ethers.toUtf8Bytes("1-c1-" + voter3.address));

            await votingSystem.connect(voter1).castVote(electionId, hash1);
            await votingSystem.connect(voter2).castVote(electionId, hash2);
            await votingSystem.connect(voter3).castVote(electionId, hash3);

            expect(await votingSystem.getVoteCount(electionId)).to.equal(3);
        });

        it("Should prevent double voting", async function () {
            const hash1 = ethers.keccak256(ethers.toUtf8Bytes("vote1"));
            const hash2 = ethers.keccak256(ethers.toUtf8Bytes("vote2"));

            await votingSystem.connect(voter1).castVote(electionId, hash1);
            await expect(
                votingSystem.connect(voter1).castVote(electionId, hash2)
            ).to.be.revertedWithCustomError(votingSystem, "AlreadyVoted");
        });

        it("Should reject vote for non-existent election", async function () {
            const hashedVote = ethers.keccak256(ethers.toUtf8Bytes("test"));
            await expect(
                votingSystem.connect(voter1).castVote(999, hashedVote)
            ).to.be.revertedWithCustomError(votingSystem, "ElectionDoesNotExist");
        });

        it("Should reject vote after election ends", async function () {
            // Increase time past end time
            await ethers.provider.send("evm_increaseTime", [3601]);
            await ethers.provider.send("evm_mine");

            const hashedVote = ethers.keccak256(ethers.toUtf8Bytes("test"));
            await expect(
                votingSystem.connect(voter1).castVote(electionId, hashedVote)
            ).to.be.revertedWithCustomError(votingSystem, "ElectionEnded");
        });

        it("Should reject empty hash", async function () {
            await expect(
                votingSystem.connect(voter1).castVote(electionId, ethers.ZeroHash)
            ).to.be.revertedWithCustomError(votingSystem, "InvalidHash");
        });
    });

    // ───────────────── Ownership ─────────────────

    describe("Ownership", function () {
        it("Should allow ownership transfer", async function () {
            await votingSystem.transferOwnership(voter1.address);
            expect(await votingSystem.owner()).to.equal(voter1.address);
        });

        it("Should reject ownership transfer by non-owner", async function () {
            await expect(
                votingSystem.connect(voter1).transferOwnership(voter2.address)
            ).to.be.revertedWithCustomError(votingSystem, "OnlyOwner");
        });
    });
});
