// import {
//     CommandInteraction,
//     SlashCommandBuilder,
// } from "discord.js";

// import fs from 'fs';

// import { GameData } from "../types";

// export const data = new SlashCommandBuilder()
//     .setName("join")
//     .setDescription("Creates a game with the last person who rolled");

// export async function execute(interaction: CommandInteraction) {

//     if (!interaction.isChatInputCommand()) {
//         return;
//     }

//     const interactionUser = interaction.user.displayName;
//     let importedData: GameData = require('../../gameData.json');

//     if (importedData.currentGame.length == 2) {
//         return interaction.reply("Game full!");
//     }

//     if (interactionUser == importedData.lastRoll || importedData.lastRoll == "") {
//         return interaction.reply("No game to join!")
//     }

//     importedData.currentGame.push(interactionUser);
//     importedData.currentGame.push(importedData.lastRoll);

//     const newData = JSON.stringify(importedData);
//     fs.writeFile('./gameData.json', newData, (err) => {
//         if (err) {
//             console.log('Error writing file:', err);
//         } else {
//             console.log('Successfully wrote file');
//         }
//     });

//     return interaction.reply(
//         "Started game against "
//         + interactionUser
//         + " and "
//         + importedData.lastRoll);
// }