import {
    Client,
    CommandInteraction,
    SlashCommandBuilder,
    SlashCommandIntegerOption
} from "discord.js";

import fs from 'fs';

import { GameUser, GameData, CurrentGame } from "../types";

const option = new SlashCommandIntegerOption()
    .setName("upper")
    .setDescription("What number start from or the number the last preson rolled")
    .setMinValue(1)
    .setRequired(true);

export const data = new SlashCommandBuilder()
    .setName("roll")
    .setDescription("Rolls a number between 1 - n")
    .addIntegerOption(option);

export async function execute(client: Client, interaction: CommandInteraction, currentGame: CurrentGame) {

    if (!interaction.isChatInputCommand()) {
        return;
    }

    const interactionUser = interaction.user;

    if (currentGame.players.includes(interactionUser.username)) {
        currentGame.lastRoll = interactionUser.username;        
    }

    const upperRange: number = interaction.options.getInteger("upper") as number;
    const result: number = Math.floor(Math.random() * upperRange + 1);
    
    // TODO: Check if interactionUser is in the current game
    // TODO: Have support for more games
    if (result == 1 &&
        currentGame.players.length == 2 &&
        currentGame.players.includes(interactionUser.username)) {
        
        const importedData = require('../../gameData.json');
        let users: GameData = importedData.users as GameData;

        const nameOfWinner = currentGame.players[0] == interactionUser.username
            ? currentGame.players[1]
            : currentGame.players[0];

        const indexOfWinner = users
            .findIndex((currentUser) => currentUser.username == nameOfWinner);

        console.log(users[indexOfWinner]);
        users[indexOfWinner].wins++;
        users[indexOfWinner].totalMoney += currentGame.bet;
        console.log(users[indexOfWinner]);

        const indexOfLosser = users
            .findIndex((currentUser) => currentUser.username == interactionUser.username);

        console.log(users[indexOfLosser]);
        users[indexOfLosser].losses++;
        users[indexOfLosser].totalMoney -= currentGame.bet;
        console.log(users[indexOfLosser]);

        currentGame.players = new Array<string>;
        currentGame.bet = 0;
        currentGame.lastRoll = "";

        const newData = JSON.stringify(importedData);
        fs.writeFile('./gameData.json', newData, (err) => {
            if (err) {
                console.log('Error writing file:', err);
            } else {
                console.log('Successfully wrote file');
            }
        });
    }

    return interaction.reply(result.toString());
}