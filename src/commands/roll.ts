import { 
    CommandInteraction, 
    SlashCommandBuilder, 
    SlashCommandIntegerOption 
} from "discord.js";

import fs from 'fs';

import { User, GameData } from "../types";

const option = new SlashCommandIntegerOption()
    .setName("upper")
    .setDescription("What number start from or the number the last preson rolled")
    .setMinValue(1)
    .setRequired(true);

export const data = new SlashCommandBuilder()
    .setName("roll")
    .setDescription("Rolls a number between 1 - n")
    .addIntegerOption(option);

export async function execute(interaction:CommandInteraction) {

    if (!interaction.isChatInputCommand()) {
        return;
    }

    const interactionUser = interaction.user.displayName;
    let importedData: GameData = require('../../gameData.json');

    importedData.lastRoll = interactionUser;

    const upperRange: number = interaction.options.getInteger("upper") as number;
    const result: number = Math.floor(Math.random() * upperRange + 1);

    // TODO: Check if interactionUser is in the current game
    // TODO: Have support for more games
    if (result == 1 && importedData.currentGame.length == 2) {

        const nameOfWinner = importedData.currentGame[0] == interactionUser 
        ? importedData.currentGame[1] 
        : importedData.currentGame[0];

        const indexOfWinner = importedData
        .users
        .findIndex((currentUser) => currentUser.username == nameOfWinner);

        if (indexOfWinner != -1) {
            console.log(importedData.users[indexOfWinner]);
            importedData.users[indexOfWinner].wins++;
            console.log(importedData.users[indexOfWinner]);
        } else {
            const newUser: User = {
                username: interactionUser,
                wins: 1,
                losses: 0
            };

            importedData.users[importedData.users.length] = newUser;
        }

        const indexOfLosser = importedData
        .users
        .findIndex((currentUser) => currentUser.username == interactionUser);

        if (indexOfLosser != -1) {
            console.log(importedData.users[indexOfLosser]);
            importedData.users[indexOfLosser].losses++;
            console.log(importedData.users[indexOfLosser]);
        } else {
            const newUser: User = {
                username: interactionUser,
                wins: 0,
                losses: 1
            };

            importedData.users[importedData.users.length] = newUser;
        }

        importedData.currentGame = []
    }

    const newData = JSON.stringify(importedData);
    fs.writeFile('./gameData.json', newData, (err) => {
        if (err) {
            console.log('Error writing file:', err);
        } else {
            console.log('Successfully wrote file');
        }
    });

    return interaction.reply(result.toString());
}