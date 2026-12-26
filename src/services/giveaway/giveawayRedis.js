require("dotenv").config();

const { Redis } = require("@upstash/redis");

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// ============================================================
// KEYS
// ============================================================

const ACTIVE_KEY = "pierro:giveaway:active";
const LOCK_KEY = "pierro:giveaway:lock";
const PREVIOUS_WINNER_KEY = "pierro:giveaway:previousWinner";
const LAST_COMPLETED_KEY = "pierro:giveaway:lastCompleted";

const giveawayKey = (id) => `pierro:giveaway:${id}`;
const participantsKey = (id) => `pierro:giveaway:${id}:participants`;

// ============================================================
// ACTIVE GIVEAWAY
// ============================================================

async function getActiveGiveawayId() {
    return await redis.get(ACTIVE_KEY);
}

async function setActiveGiveawayId(id) {
    await redis.set(ACTIVE_KEY, id);
}

async function clearActiveGiveawayId() {
    await redis.del(ACTIVE_KEY);
}

// ============================================================
// GIVEAWAY DATA
// ============================================================

async function getGiveaway(id) {
    return await redis.get(giveawayKey(id));
}

async function saveGiveaway(giveaway) {
    await redis.set(giveawayKey(giveaway.id), giveaway);
    return giveaway;
}

// ============================================================
// PARTICIPANTS
// ============================================================

async function addParticipant(giveawayId, userId) {
    return await redis.sadd(participantsKey(giveawayId), userId);
}

async function getParticipants(giveawayId) {
    return await redis.smembers(participantsKey(giveawayId));
}

async function getParticipantCount(giveawayId) {
    return await redis.scard(participantsKey(giveawayId));
}

// ============================================================
// PREVIOUS WINNER
// ============================================================

async function getPreviousWinnerId() {
    return await redis.get(PREVIOUS_WINNER_KEY);
}

async function setPreviousWinnerId(userId) {
    if (userId) {
        await redis.set(PREVIOUS_WINNER_KEY, userId);
    }
}

async function getLastCompletedGiveawayId() {
    const savedId = await redis.get(LAST_COMPLETED_KEY);
    if (savedId) return savedId;

    // Find giveaways completed before the latest-completed pointer existed.
    let cursor = "0";
    const giveawayIds = [];
    do {
        const [nextCursor, keys] = await redis.scan(cursor, {
            match: "pierro:giveaway:*",
            count: 100,
        });
        cursor = nextCursor;
        for (const key of keys) {
            const match = key.match(/^pierro:giveaway:([^:]+)$/);
            if (match) giveawayIds.push(match[1]);
        }
    } while (cursor !== "0");

    const giveaways = await Promise.all(
        giveawayIds.map(id => redis.get(giveawayKey(id)))
    );
    let latest = null;
    for (const giveaway of giveaways) {
        if (
            giveaway?.status === "completed" &&
            (!latest || (giveaway.finishedAt || 0) > (latest.finishedAt || 0))
        ) {
            latest = giveaway;
        }
    }

    if (latest) {
        await redis.set(LAST_COMPLETED_KEY, latest.id);
        return latest.id;
    }
    return null;
}

async function setLastCompletedGiveawayId(id) {
    await redis.set(LAST_COMPLETED_KEY, id);
}

// ============================================================
// LOCK
// ============================================================

async function acquireGiveawayLock() {
    const result = await redis.set(
        LOCK_KEY,
        Date.now().toString(),
        {
            nx: true,
            ex: 30,
        }
    );

    return result === "OK";
}

async function releaseGiveawayLock() {
    await redis.del(LOCK_KEY);
}

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
    getActiveGiveawayId,
    setActiveGiveawayId,
    clearActiveGiveawayId,

    getGiveaway,
    saveGiveaway,

    addParticipant,
    getParticipants,
    getParticipantCount,

    getPreviousWinnerId,
    setPreviousWinnerId,
    getLastCompletedGiveawayId,
    setLastCompletedGiveawayId,

    acquireGiveawayLock,
    releaseGiveawayLock,
};
