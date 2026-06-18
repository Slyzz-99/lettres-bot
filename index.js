require("dotenv").config();

const {
Client,
GatewayIntentBits,
ActionRowBuilder,
ButtonBuilder,
ButtonStyle,
EmbedBuilder,
ModalBuilder,
TextInputBuilder,
TextInputStyle,
Events
} = require("discord.js");

const client = new Client({
intents: [GatewayIntentBits.Guilds]
});

const LETTER_CHANNEL_NAME = "boite-aux-lettres";
const LOG_CHANNEL_NAME = "logs-lettres";

client.once("ready", () => {
console.log(`${client.user.tag} connecté`);
});

client.on(Events.InteractionCreate, async interaction => {

if (interaction.isChatInputCommand()) {

if (interaction.commandName === "courrier-panel") {

if (interaction.user.id !== process.env.OWNER_ID) {
return interaction.reply({
content: "Commande réservée au propriétaire.",
ephemeral: true
});
}

const embed = new EmbedBuilder()
.setTitle("📮 Envoie nous ton courrier")
.setDescription(
"Vous avez des remarques à nous transmettre, des remerciements, vous souhaitez nous partager vos pensées ou même vos secrets ? Alors n'hésitez pas à nous laisser une lettre anonyme ou non, elle sera ensuite automatiquement envoyée dans la boîte aux lettres du serveur !"
)
.setColor("Blue");

const row = new ActionRowBuilder().addComponents(
new ButtonBuilder()
.setCustomId("anonymous")
.setLabel("Lettre anonyme")
.setEmoji("🔒")
.setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
.setCustomId("public")
.setLabel("Lettre non anonyme")
.setEmoji("👤")
.setStyle(ButtonStyle.Primary)
);

return interaction.reply({
embeds: [embed],
components: [row]
});
}
}

if (interaction.isButton()) {

const modal = new ModalBuilder()
.setCustomId(`letter_${interaction.customId}`)
.setTitle("Rédiger une lettre");

const input = new TextInputBuilder()
.setCustomId("letter_content")
.setLabel("Votre lettre")
.setStyle(TextInputStyle.Paragraph)
.setRequired(true)
.setMaxLength(2000);

modal.addComponents(new ActionRowBuilder().addComponents(input));

return interaction.showModal(modal);
}

if (interaction.isModalSubmit()) {

if (!interaction.customId.startsWith("letter_")) return;

const letter = interaction.fields.getTextInputValue("letter_content");
const anonymous = interaction.customId === "letter_anonymous";

const lettersChannel = interaction.guild.channels.cache.find(c => c.name === LETTER_CHANNEL_NAME);
const logsChannel = interaction.guild.channels.cache.find(c => c.name === LOG_CHANNEL_NAME);

if (!lettersChannel || !logsChannel) {
return interaction.reply({
content: "Salons introuvables.",
ephemeral: true
});
}

const embed = new EmbedBuilder()
.setTitle("📩 Nouvelle lettre")
.setDescription(letter)
.setColor("Green")
.setTimestamp()
.setFooter({
text: anonymous
? "Lettre anonyme"
: `Par ${interaction.user.username}`
});

await lettersChannel.send({ embeds: [embed] });

await logsChannel.send({
embeds: [
new EmbedBuilder()
.setTitle("📝 Log courrier")
.addFields(
{ name: "Auteur", value: interaction.user.tag },
{ name: "Type", value: anonymous ? "Anonyme" : "Non anonyme" },
{ name: "Contenu", value: letter }
)
.setColor("Red")
.setTimestamp()
]
});

await interaction.reply({
content: "Votre lettre a bien été envoyée.",
ephemeral: true
});
}
});

client.login(process.env.TOKEN);
