require("dotenv").config();

const {
REST,
Routes,
SlashCommandBuilder
} = require("discord.js");

const commands = [
new SlashCommandBuilder()
.setName("courrier-panel")
.setDescription(
"Créer le panneau de courrier"
)
].map(command => command.toJSON());

const rest = new REST({
version: "10"
}).setToken(process.env.TOKEN);

(async () => {

await rest.put(
Routes.applicationCommands(
process.env.CLIENT_ID
),
{
body: commands
}
);

console.log("Commande enregistrée.");

})();