import {
    Client,
    CommandInteraction,
    SlashCommandBuilder,
} from "discord.js";

import fs from 'fs';

import { GameData, CurrentGame } from "../types";

export const data = new SlashCommandBuilder()
    .setName("daily")
    .setDescription("Gives the user 500 gold");

export async function execute(client: Client, interaction: CommandInteraction, currentGame: CurrentGame) {

    if (!interaction.isChatInputCommand()) {
        return;
    }

    const importedData = require('../../gameData.json');
    let users: GameData = importedData.users as GameData;

    const interactionUser = interaction.user;
    
    const indexOfUser = users.findIndex((currentUser) => currentUser.username == interactionUser.username);
    
    users[indexOfUser].totalMoney += 500;
    
    const newData = JSON.stringify(importedData);
    fs.writeFile('./gameData.json', newData, (err) => {
        if (err) {
            console.log('Error writing file:', err);
        } else {
            console.log('Successfully wrote file');
        }
    });

    return interaction.reply(
        `${interactionUser.displayName} now has ${users[indexOfUser].totalMoney} coins`
    );
}