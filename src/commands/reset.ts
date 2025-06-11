// import {
//     Client,
//     CommandInteraction,
//     SlashCommandBuilder,
// } from "discord.js";

// import fs from 'fs';

// import { GameData } from "../types";

// export const data = new SlashCommandBuilder()
//     .setName("reset")
//     .setDescription("Resets the current game");

// export async function execute(client: Client, interaction:CommandInteraction, currentGame: GameData) {

//     if (!interaction.isChatInputCommand()) {
//         return;
//     }

//     let importedData: GameData = require('../../gameData.json');

//     importedData.currentGame = [];
    
//     const newData = JSON.stringify(importedData);
//     fs.writeFile('./gameData.json', newData, (err) => {
//         if (err) {
//             console.log('Error writing file:', err);
//         } else {
//             console.log('Successfully wrote file');
//         }
//     });

//     return interaction.reply("Game reset");
// }