import {
    Client, 
    CommandInteraction, 
    SlashCommandBuilder, 
    SlashCommandStringOption 
} from "discord.js";

import { GameData, CurrentGame } from "../types";

const option = new SlashCommandStringOption()
    .setName("user")
    .setDescription("Discord user in this server")
    .setRequired(true);

export const data = new SlashCommandBuilder()
    .setName("info")
    .setDescription("Shows a users stats in Deathroll")
    .addStringOption(option);

export async function execute(client: Client, interaction:CommandInteraction, currentGame: CurrentGame) {
    if (!interaction.isChatInputCommand()) {
        return;
    }
    
    const importedData = require('../../gameData.json');
    let users: GameData = importedData.users as GameData;


    const argumentUser: string = interaction.options.getString("user") as string;
    const indexOfUser = users
    .findIndex((currentUser) => currentUser.username == argumentUser);

    return indexOfUser != -1
           ? interaction.reply(
             argumentUser + "'s stats:\n" +
             "Wins: " + users[indexOfUser].wins + "\n" + 
             "Losses: " + users[indexOfUser].losses + "\n" +
             "Coins: " + users[indexOfUser].totalMoney + "\n")
           : interaction.reply(
                `${argumentUser} is not a vaild username or they have not played a game of Deathroll!`
             );
}