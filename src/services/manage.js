const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const redis = require("./pierroRedis");
const { hasCommandAccess } = require("./COMMAND_ACCESS");

const CONFIG_KEY = "pierro:trivia:manage-config";
const DEFAULT_CONFIG = {
    reward: { min: 20, max: 50 },
    cooldown: { min: 24 * 60 * 60, max: 24 * 60 * 60 },
};

const manageCommand = new SlashCommandBuilder()
    .setIntegrationTypes(1)
    .setContexts(0, 1, 2)
    .setName("manage")
    .setDescription("Manage trivia rewards and cooldown settings.")
    .addStringOption(option => option.setName("action").setDescription("Setting to manage.").setRequired(true).addChoices(
        { name: "reward", value: "reward" },
        { name: "cooldown", value: "cooldown" },
    ))
    .addIntegerOption(option => option.setName("min").setDescription("Minimum value (Mora or seconds). ").setRequired(true).setMinValue(1))
    .addIntegerOption(option => option.setName("max").setDescription("Maximum value (Mora or seconds). ").setRequired(true).setMinValue(1));

async function getTriviaConfig() {
    const saved = await redis.get(CONFIG_KEY);
    return {
        reward: { ...DEFAULT_CONFIG.reward, ...(saved?.reward || {}) },
        cooldown: { ...DEFAULT_CONFIG.cooldown, ...(saved?.cooldown || {}) },
    };
}

async function setTriviaRange(action, min, max) {
    if (!Object.hasOwn(DEFAULT_CONFIG, action)) throw new Error("Unsupported trivia setting.");
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min < 1 || max < min) {
        throw new Error("Minimum and maximum must be positive whole numbers, and minimum cannot exceed maximum.");
    }
    const config = await getTriviaConfig();
    config[action] = { min, max };
    await redis.set(CONFIG_KEY, config);
    return config;
}

async function handleManageCommand(interaction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    if (!hasCommandAccess("manage", interaction.user.id)) {
        return interaction.editReply("You are not authorized to manage trivia settings.");
    }
    const action = interaction.options.getString("action", true);
    const min = interaction.options.getInteger("min", true);
    const max = interaction.options.getInteger("max", true);
    try {
        const config = await setTriviaRange(action, min, max);
        const unit = action === "reward" ? "Mora" : "seconds";
        return interaction.editReply(`Trivia ${action} range set to **${config[action].min}–${config[action].max} ${unit}**.`);
    } catch (error) {
        return interaction.editReply(error.message);
    }
}

module.exports = { manageCommand, handleManageCommand, getTriviaConfig, setTriviaRange };
