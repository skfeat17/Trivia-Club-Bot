require("dotenv").config();

const {
    REST,
    Routes,
    SlashCommandBuilder,
} = require("discord.js");

const {
    triviaCommand,
} = require("./src/services/trivia");

const {
    cooldownCommand,
} = require("./src/services/cooldown");

const {
    statsCommand,
} = require("./src/services/stats");

const {
    giveawayCommand,
} = require("./src/services/giveaway/giveaway");
const {
    dropCommand,
} = require("./src/services/drop/dropEvent");
const {
    domainCommand,
} = require("./src/services/domain/domain");
const {
    leaderboardCommand,
} = require("./src/services/leaderboard");
const { manageCommand } = require("./src/services/manage");
const commands = [
    new SlashCommandBuilder()
        .setName("ping")
        .setDescription("Check the bot response time and gateway latency")
        .toJSON(),
    triviaCommand.toJSON(),
    cooldownCommand.toJSON(),
    statsCommand.toJSON(),
    giveawayCommand.toJSON(),
        leaderboardCommand.toJSON(),
    manageCommand.toJSON(),
    // dropCommand.toJSON(),
    // domainCommand.toJSON()
];
console.log(
    commands.map(command => ({
        name: command.name,
        description: command.description,
    }))
);
const rest =
    new REST({
        version:
            "10",
    }).setToken(
        process.env.DISCORD_TOKEN
    );

(async () => {
    try {
        console.log(
            `🚀 Deploying ${commands.length} Pierro command(s) globally...`
        );

        await rest.put(
            Routes.applicationCommands(
                process.env.DISCORD_CLIENT_ID
            ),
            {
                body:
                    commands,
            }
        );

        console.log(
            "✅ Pierro global commands deployed successfully."
        );
    } catch (error) {
        console.error(
            "❌ COMMAND DEPLOYMENT FAILED:",
            error
        );

        process.exitCode =
            1;
    }
})();
