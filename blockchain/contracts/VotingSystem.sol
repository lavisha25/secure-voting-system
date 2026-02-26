// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title VotingSystem
 * @notice Decentralized voting contract that stores only hashed votes on-chain.
 * @dev No personal data is stored. Only election metadata and vote hashes.
 */
contract VotingSystem {
    // ──────────────────────────────── Types ────────────────────────────────

    struct Election {
        uint256 id;
        uint256 endTime;
        address admin;
        bool exists;
    }

    struct Vote {
        bytes32 hashedVote;
        uint256 timestamp;
        address voter;
    }

    // ──────────────────────────────── State ────────────────────────────────

    address public owner;

    /// @notice electionId => Election
    mapping(uint256 => Election) public elections;

    /// @notice electionId => voter address => has voted
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    /// @notice electionId => array of votes
    mapping(uint256 => Vote[]) public electionVotes;

    /// @notice Total elections created
    uint256 public electionCount;

    // ──────────────────────────────── Events ───────────────────────────────

    event ElectionCreated(
        uint256 indexed electionId,
        uint256 endTime,
        address indexed admin
    );

    event VoteCast(
        uint256 indexed electionId,
        bytes32 hashedVote,
        uint256 timestamp,
        address indexed voter
    );

    // ──────────────────────────────── Errors ───────────────────────────────

    error OnlyOwner();
    error ElectionAlreadyExists();
    error ElectionDoesNotExist();
    error ElectionEnded();
    error AlreadyVoted();
    error InvalidEndTime();
    error InvalidHash();

    // ──────────────────────────────── Modifiers ────────────────────────────

    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }

    // ──────────────────────────────── Constructor ──────────────────────────

    constructor() {
        owner = msg.sender;
    }

    // ──────────────────────────────── Functions ────────────────────────────

    /**
     * @notice Create a new election on-chain.
     * @param _electionId Unique election identifier (from backend DB).
     * @param _endTime    Unix timestamp when voting closes.
     */
    function createElection(uint256 _electionId, uint256 _endTime) external onlyOwner {
        if (elections[_electionId].exists) revert ElectionAlreadyExists();
        if (_endTime <= block.timestamp) revert InvalidEndTime();

        elections[_electionId] = Election({
            id: _electionId,
            endTime: _endTime,
            admin: msg.sender,
            exists: true
        });

        electionCount++;

        emit ElectionCreated(_electionId, _endTime, msg.sender);
    }

    /**
     * @notice Cast a hashed vote for an election.
     * @param _electionId  The election to vote in.
     * @param _hashedVote  SHA-256 hash: keccak256(electionId + candidateId + voterAddress).
     */
    function castVote(uint256 _electionId, bytes32 _hashedVote) external {
        Election storage election = elections[_electionId];

        if (!election.exists) revert ElectionDoesNotExist();
        if (block.timestamp > election.endTime) revert ElectionEnded();
        if (hasVoted[_electionId][msg.sender]) revert AlreadyVoted();
        if (_hashedVote == bytes32(0)) revert InvalidHash();

        hasVoted[_electionId][msg.sender] = true;

        electionVotes[_electionId].push(
            Vote({
                hashedVote: _hashedVote,
                timestamp: block.timestamp,
                voter: msg.sender
            })
        );

        emit VoteCast(_electionId, _hashedVote, block.timestamp, msg.sender);
    }

    // ──────────────────────────────── View Functions ───────────────────────

    /**
     * @notice Get the total number of votes for an election.
     */
    function getVoteCount(uint256 _electionId) external view returns (uint256) {
        return electionVotes[_electionId].length;
    }

    /**
     * @notice Check if a voter has voted in an election.
     */
    function checkIfVoted(uint256 _electionId, address _voter) external view returns (bool) {
        return hasVoted[_electionId][_voter];
    }

    /**
     * @notice Get election details.
     */
    function getElection(uint256 _electionId)
        external
        view
        returns (uint256 id, uint256 endTime, address admin, bool exists)
    {
        Election storage e = elections[_electionId];
        return (e.id, e.endTime, e.admin, e.exists);
    }

    /**
     * @notice Get a specific vote from an election.
     */
    function getVote(uint256 _electionId, uint256 _index)
        external
        view
        returns (bytes32 hashedVote, uint256 timestamp, address voter)
    {
        Vote storage v = electionVotes[_electionId][_index];
        return (v.hashedVote, v.timestamp, v.voter);
    }

    /**
     * @notice Transfer contract ownership.
     */
    function transferOwnership(address _newOwner) external onlyOwner {
        owner = _newOwner;
    }
}
