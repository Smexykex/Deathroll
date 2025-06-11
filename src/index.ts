import { Client, GatewayIntentBits } from "discord.js";
import fs from "fs"; 

import { config } from "./config";
import { commands } from "./commands";
import { deployCommands } from "./deploy-commands";
import { CurrentGame, GameData, User } from "./types";

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
});

const currentGame: CurrentGame = {
    players: new Array<string>,
    bet: 0,
};

client.once("ready", async () => {
    console.log("Bot is ready!");
    const guilds = client.guilds.cache.map((guild) => guild.id);
    for (const guildId of guilds) {
        await deployCommands({ guildId });
    }
});

client.on("guildCreate", async (guild) => {
    await deployCommands({ guildId: guild.id });
});

client.on("interactionCreate", async (interaction) => {
    if (interaction.isCommand()) {
        
        const { commandName } = interaction;
        if (commands[commandName as keyof typeof commands]) {
            commands[commandName as keyof typeof commands]
                .execute(client, interaction, currentGame);
        }
    } else if (interaction.isButton() && interaction.customId === "button-join") {

        let importedData: GameData = require('../../gameData.json');

        const interactionUser = interaction.user.username;
        var interactionUserIndex = importedData
            .findIndex((currentUser) => currentUser.username == interactionUser);
    
        if (interactionUserIndex == -1) {
            const newUser: User = {
                username: interactionUser,
                wins: 0,
                losses: 0,
                totalMoney: 1000
            };
            
            importedData.push(newUser);
            interactionUserIndex = importedData.length - 1;

            const newData = JSON.stringify(importedData);
            fs.writeFile('./gameData.json', newData, (err) => {
                if (err) {
                    console.log('Error writing file:', err);
                } else {
                    console.log('Successfully wrote file');
                }
            });
        }
        
        if (importedData[interactionUserIndex].totalMoney < currentGame.bet) {
            return interaction.reply("You dont have that much money!");
        }
        
        currentGame.players.push(interaction.user.username)

        interaction.message.edit("Start game!");
        interaction.reply(`${interaction.user.username} joined the game`);
    }

});

client.login(config.DISCORD_TOKEN);
