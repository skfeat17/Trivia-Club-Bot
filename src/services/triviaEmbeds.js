const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
} = require("discord.js");

const EMOJI = {
    nitro: "<a:nitro:1504293035813634218>",
    mora: "<:mora:1503931162525962333>",
    loading: "<a:kittyDance:1518644298353213540>",
    robux: "<:robux:1504292492932022415>",
    primogem: "<:primogem:1503936906541400154>",
    pain: "<:whatAPain:1541806168748597348>",
    hellmage: "<a:hellmage:1534611091471208529>",
    excited: "<a:excited:1533721647549382867>",
    ayakaCelebration: "<:Ayaka_Celebration:673015566201651230>",
    paimonLove: "<a:paimonLove:1534611100924903626>",
};

function permanentTriviaEmbed({ rewardMin = 20, rewardMax = 50, theme = "normal" } = {}) {
    const christmas = theme === "christmas";
    return new EmbedBuilder()
        .setTitle(
            christmas ? `${EMOJI.hellmage} Pierro — Christmas Trivia` : `${EMOJI.nitro} Pierro — Permanent Trivia`
        )
        .setDescription(
            (christmas
                ? "Celebrate the season with trivia across **Genshin Impact**, **Honkai: Star Rail**, **Wuthering Waves**, **Zenless Zone Zero**, and **Pokémon**.\n\n"
                : "Test your knowledge across **Genshin Impact**, **Honkai: Star Rail**, **Wuthering Waves**, **Zenless Zone Zero**, and **Pokémon**.\n\n") +
            `${EMOJI.primogem} **Reward:** ${rewardMin}–${rewardMax} ${EMOJI.mora} Mora for a correct answer\n\n` +
            `${EMOJI.pain} Incorrect answers receive no Mora.`
        )
        .setFooter({
            text:
                "Permanent Trivia • One attempt every 24 hours.",
        });
}

function permanentTriviaRow() {
    return new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId(
                    "pierro:trivia:start"
                )
                .setLabel(
                    "What's My Trivia Today?"
                )
                .setEmoji({ name: "excited", id: "1533721647549382867", animated: true })
                .setStyle(
                    ButtonStyle.Primary
                )
        );
}

function questionEmbed(
    question
) {
    return new EmbedBuilder()
        .setTitle(
            `${EMOJI.loading} ${question.game} Trivia`
        )
        .setDescription(
            `### ${question.question}\n\n` +
            `${EMOJI.robux} Choose an answer below.\n` +
            "Your 24h cooldown starts when you answer."
        );
}

function resultEmbed(
    question,
    {
        correct,
        reward = 0,
    }
) {
    const embed =
        questionEmbed(
            question
        );

    if (correct) {
        embed
            .setColor(
                0x57F287
            )
            .setTitle(
                `${EMOJI.ayakaCelebration} ${question.game} Trivia — Correct!`
            )
            .setDescription(
                `${question.question}\n\n` +
                `${EMOJI.paimonLove} **Correct!** You earned **${reward} ${EMOJI.mora} Mora**.`
            )
            .addFields({
                name:
                    "Explanation",
                value:
                    question.explanation,
            }).setFooter({
                text: `🏧 Payment staff have been notified. Please wait for your payment!`,
            });;
    } else {
        embed
            .setColor(
                0xED4245
            )
            .setTitle(
                `${EMOJI.pain} ${question.game} Trivia — Incorrect`
            )
            .setDescription(
                `${question.question}\n\n` +
                `${EMOJI.pain} **Incorrect.** No Mora reward this time.`
            )
            .addFields(
                {
                    name:
                        "Correct Answer",
                    value:
                        question.options[
                        question.correctAnswer
                        ],
                },
                {
                    name:
                        "Explanation",
                    value:
                        question.explanation,
                }
            );
    }

    return embed;
}

function answerRow(
    question
) {
    const buttons =
        question.options.map(
            (option, index) =>
                new ButtonBuilder()
                    .setCustomId(
                        `pierro:answer:${question.id}:${index}`
                    )
                    .setLabel(
                        option
                    )
                    .setStyle(
                        ButtonStyle.Secondary
                    )
        );

    return new ActionRowBuilder()
        .addComponents(
            buttons
        );
}

module.exports = {
    permanentTriviaEmbed,
    permanentTriviaRow,
    questionEmbed,
    resultEmbed,
    answerRow,
};
