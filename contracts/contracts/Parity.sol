// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@fhenixprotocol/cofhe-contracts/FHE.sol";

contract Parity {
    uint8 public constant MIN_THRESHOLD = 3;
    uint8 public constant DEFAULT_MAX_POOL = 5;
    uint8 public constant ABSOLUTE_MAX_POOL = 8;

    struct Deal {
        string label;
        address creator;
        uint8 threshold;
        uint8 maxPool;
        uint8 participantCount;
        uint8 submittedCount;
        uint64 createdAt;
        uint64 submissionDeadline;
        bool exists;
        bool rankingTriggered;
        address[] participants;
        address[] submitters;
        mapping(address => bool) hasJoined;
        mapping(address => bool) hasSubmitted;
        mapping(address => euint64) encryptedBids;
        mapping(address => euint8) encryptedRanks;
        mapping(address => euint8) encryptedPercentiles;
    }

    mapping(bytes32 => Deal) internal deals;

    event DealCreated(
        bytes32 indexed dealId,
        string label,
        address indexed creator,
        uint8 threshold,
        uint8 maxPool,
        uint64 submissionDeadline
    );
    event VendorJoined(bytes32 indexed dealId, address indexed vendor);
    event BidSubmitted(bytes32 indexed dealId, address indexed vendor);
    event RankingTriggered(bytes32 indexed dealId, uint8 participantCount);
    event ResultPermissionGranted(bytes32 indexed dealId, address indexed vendor);

    error DealAlreadyExists();
    error DealNotFound();
    error InvalidThreshold();
    error InvalidMaxPool();
    error SubmissionClosed();
    error DeadlinePassed();
    error AlreadyJoined();
    error PoolFull();
    error MustJoinFirst();
    error AlreadySubmitted();
    error ThresholdNotReached();
    error RankingAlreadyTriggered();
    error NotAuthorized();
    error NothingToReveal();
    error EmptyLabel();

    function createDeal(
        string calldata label,
        uint8 threshold,
        uint8 maxPool,
        uint64 submissionDeadline
    ) external returns (bytes32 dealId) {
        if (bytes(label).length == 0) revert EmptyLabel();
        if (threshold < MIN_THRESHOLD) revert InvalidThreshold();

        uint8 resolvedMaxPool = maxPool == 0 ? DEFAULT_MAX_POOL : maxPool;
        if (resolvedMaxPool < threshold || resolvedMaxPool > ABSOLUTE_MAX_POOL) {
            revert InvalidMaxPool();
        }
        if (submissionDeadline != 0 && submissionDeadline <= block.timestamp) {
            revert DeadlinePassed();
        }

        dealId = keccak256(bytes(label));
        Deal storage d = deals[dealId];
        if (d.exists) revert DealAlreadyExists();

        d.label = label;
        d.creator = msg.sender;
        d.threshold = threshold;
        d.maxPool = resolvedMaxPool;
        d.createdAt = uint64(block.timestamp);
        d.submissionDeadline = submissionDeadline;
        d.exists = true;

        emit DealCreated(dealId, label, msg.sender, threshold, resolvedMaxPool, submissionDeadline);
    }

    function joinDeal(bytes32 dealId) external {
        Deal storage d = _deal(dealId);
        if (d.rankingTriggered) revert SubmissionClosed();
        if (d.hasJoined[msg.sender]) revert AlreadyJoined();
        if (d.participantCount >= d.maxPool) revert PoolFull();
        if (d.submissionDeadline != 0 && block.timestamp > d.submissionDeadline) {
            revert DeadlinePassed();
        }

        d.hasJoined[msg.sender] = true;
        d.participants.push(msg.sender);
        unchecked {
            d.participantCount += 1;
        }

        emit VendorJoined(dealId, msg.sender);
    }

    function submitEncryptedBid(bytes32 dealId, InEuint64 calldata encryptedBid) external {
        Deal storage d = _deal(dealId);
        if (!d.hasJoined[msg.sender]) revert MustJoinFirst();
        if (d.hasSubmitted[msg.sender]) revert AlreadySubmitted();
        if (d.rankingTriggered) revert SubmissionClosed();
        if (d.submissionDeadline != 0 && block.timestamp > d.submissionDeadline) {
            revert DeadlinePassed();
        }

        euint64 bid = FHE.asEuint64(encryptedBid);
        d.encryptedBids[msg.sender] = bid;
        FHE.allowThis(d.encryptedBids[msg.sender]);

        d.hasSubmitted[msg.sender] = true;
        d.submitters.push(msg.sender);
        unchecked {
            d.submittedCount += 1;
        }

        emit BidSubmitted(dealId, msg.sender);
    }

    function triggerRanking(bytes32 dealId) external {
        Deal storage d = _deal(dealId);
        if (!d.hasJoined[msg.sender]) revert MustJoinFirst();
        if (d.rankingTriggered) revert RankingAlreadyTriggered();
        if (d.submittedCount < d.threshold) revert ThresholdNotReached();

        uint256 n = d.submitters.length;
        euint8 zero = FHE.asEuint8(0);
        euint8 one = FHE.asEuint8(1);
        euint16 hundred = FHE.asEuint16(100);
        euint16 denominator = FHE.asEuint16(uint16(n - 1));

        for (uint256 i = 0; i < n; i++) {
            address pi = d.submitters[i];
            euint8 rank = zero;

            for (uint256 j = 0; j < n; j++) {
                if (i == j) continue;
                address pj = d.submitters[j];
                ebool ge = FHE.gte(d.encryptedBids[pi], d.encryptedBids[pj]);
                euint8 inc = FHE.select(ge, one, zero);
                rank = FHE.add(rank, inc);
            }

            d.encryptedRanks[pi] = rank;
            FHE.allowThis(d.encryptedRanks[pi]);
            FHE.allow(d.encryptedRanks[pi], pi);

            euint16 rank16 = FHE.asEuint16(rank);
            euint16 pct16 = FHE.div(FHE.mul(rank16, hundred), denominator);
            euint8 pct8 = FHE.asEuint8(pct16);
            d.encryptedPercentiles[pi] = pct8;
            FHE.allowThis(d.encryptedPercentiles[pi]);
            FHE.allow(d.encryptedPercentiles[pi], pi);

            emit ResultPermissionGranted(dealId, pi);
        }

        d.rankingTriggered = true;
        emit RankingTriggered(dealId, uint8(n));
    }

    function getMyPercentileHandle(bytes32 dealId) external view returns (euint8) {
        return getPercentileHandleFor(dealId, msg.sender);
    }

    function getMyRankHandle(bytes32 dealId) external view returns (euint8) {
        return getRankHandleFor(dealId, msg.sender);
    }

    function getPercentileHandleFor(bytes32 dealId, address account) public view returns (euint8) {
        Deal storage d = _deal(dealId);
        if (!d.rankingTriggered) revert NothingToReveal();
        if (!d.hasSubmitted[account]) revert NothingToReveal();
        if (msg.sender != account) revert NotAuthorized();
        return d.encryptedPercentiles[account];
    }

    function getRankHandleFor(bytes32 dealId, address account) public view returns (euint8) {
        Deal storage d = _deal(dealId);
        if (!d.rankingTriggered) revert NothingToReveal();
        if (!d.hasSubmitted[account]) revert NothingToReveal();
        if (msg.sender != account) revert NotAuthorized();
        return d.encryptedRanks[account];
    }

    function getDealInfo(bytes32 dealId)
        external
        view
        returns (
            string memory label,
            address creator,
            uint8 threshold,
            uint8 maxPool,
            uint8 participantCount,
            uint8 submittedCount,
            uint64 createdAt,
            uint64 submissionDeadline,
            bool rankingTriggered
        )
    {
        Deal storage d = _deal(dealId);
        return (
            d.label,
            d.creator,
            d.threshold,
            d.maxPool,
            d.participantCount,
            d.submittedCount,
            d.createdAt,
            d.submissionDeadline,
            d.rankingTriggered
        );
    }

    function getParticipants(bytes32 dealId) external view returns (address[] memory) {
        return _deal(dealId).participants;
    }

    function getSubmitters(bytes32 dealId) external view returns (address[] memory) {
        return _deal(dealId).submitters;
    }

    function hasJoined(bytes32 dealId, address account) external view returns (bool) {
        return _deal(dealId).hasJoined[account];
    }

    function hasSubmitted(bytes32 dealId, address account) external view returns (bool) {
        return _deal(dealId).hasSubmitted[account];
    }

    function canViewPercentile(bytes32 dealId, address account, address viewer) external view returns (bool) {
        Deal storage d = _deal(dealId);
        if (!d.exists || !d.rankingTriggered || !d.hasSubmitted[account]) return false;
        return viewer == account;
    }

    function _deal(bytes32 dealId) internal view returns (Deal storage d) {
        d = deals[dealId];
        if (!d.exists) revert DealNotFound();
    }
}
