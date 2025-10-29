import {
    ActionRowBuilder,
    ActionRowData,
    AnyComponentBuilder,
    ButtonBuilder,
    ButtonStyle,
    Client,
    Collection,
    CommandInteraction,
    MessageCreateOptions,
    MessagePayload,
    SlashCommandBuilder,
    SlashCommandIntegerOption,
    TextBasedChannel,
    TextChannel,
} from "discord.js";

import fs from 'fs';

import { GameUser, CurrentGame, GameData } from "../types";
import { stringify } from "querystring";

const option = new SlashCommandIntegerOption()
    .setName("upper")
    .setDescription("What number to start from. This is also the amount you bet")
    .setMinValue(2)
    .setRequired(true);

export const data = new SlashCommandBuilder()
    .setName("start")
    .setDescription("Creates a game of deathroll with a given bet")
    .addIntegerOption(option);
    
export async function execute(client: Client<boolean>, interaction: CommandInteraction, currentGame: CurrentGame) {
        
    if (!interaction.isChatInputCommand()) {
        return;
    }
    
    if (currentGame.players.length > 0) {
        return interaction.reply("A game is already in progress!");
    }
    
    const importedData = require('../../gameData.json');
    let users: GameData = importedData.users as GameData;

    const interactionUser = interaction.user.username;
    const bet = interaction.options.getInteger("upper") as number;
    
    var interactionUserIndex = users
    .findIndex((currentUser) => currentUser.username == interactionUser);
    
    if (interactionUserIndex == -1) {
        const newUser: GameUser = {
            username: interactionUser,
            wins: 0,
            losses: 0,
            totalMoney: 1000
        };
        
        users.push(newUser);
        interactionUserIndex = users.length - 1;

        const newData = JSON.stringify(importedData);
        fs.writeFile('./gameData.json', newData, (err) => {
            if (err) {
                console.log('Error writing file:', err);
            } else {
                console.log('Successfully wrote file');
            }
        });
    }
    
    if (users[interactionUserIndex].totalMoney < bet) {
        return interaction.reply("You dont have that much money!");
    }
    
    const row = new ActionRowBuilder<ButtonBuilder>();
    row.addComponents(
        new ButtonBuilder()
        .setCustomId("button-join")
        .setLabel("Join")
        .setStyle(ButtonStyle.Success)
    );
    
    // const messageObject: MessageCreateOptions = {
    //     content: `${interactionUser} started a game with bet: ${bet}`,
    //     components: [row],
    // }

    // const channel = client.channels.cache.get("1315297608930955264") as TextChannel;
    // if (!channel) {
    //     console.log("Channel not found!");
    //     return;
    // }

    // await channel.send(messageObject);
    
    currentGame.players.push(interactionUser);
    currentGame.bet = bet;
    interaction.reply({
        content: `${interactionUser} started a game with bet: ${bet}`, 
        components: [row] 
    });
}