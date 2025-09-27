import { 
    Client,
    TextChannel, 
    CommandInteraction, 
    GatewayIntentBits } from "discord.js";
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
    lastRoll: "",
};

let idleTimeout: ReturnType<typeof setTimeout> | null = null;
let idleResolver: (() => void) | null = null;

function onEdit(interaction: CommandInteraction) {
    if (currentGame.players.length == 0) {
        return;
    }

    if (idleTimeout != null) {
        clearTimeout(idleTimeout);
    }

    // if we don’t have a pending promise, create one
    if (!idleResolver) {
        const idlePromise = new Promise<void>(res => { idleResolver = res });

        idlePromise.then(() => {
            idleResolver = null;
            
            if (currentGame.lastRoll == "") {
                return;
            }

            let importedData = require('../gameData.json');
            let users: GameData = importedData.users as GameData;
            
            const indexOfWinner = users
                .findIndex((currentUser) => 
                    currentUser.username == currentGame.lastRoll);

            console.log(users[indexOfWinner]);
            users[indexOfWinner].wins++;
            users[indexOfWinner].totalMoney += currentGame.bet;
            console.log(users[indexOfWinner]);

            const nameOfLosser = currentGame.players[0] == currentGame.lastRoll
                ? currentGame.players[1]
                : currentGame.players[0];
            
            const indexOfLosser = users
                .findIndex((currentUser) => 
                    currentUser.username == nameOfLosser);

            console.log(users[indexOfLosser]);
            users[indexOfLosser].losses++;
            users[indexOfLosser].totalMoney -= currentGame.bet;
            console.log(users[indexOfLosser]);

            currentGame.players = new Array<string>;
            currentGame.bet = 0;
            currentGame.lastRoll = "";

            const newData = JSON.stringify(users);
            fs.writeFile('./gameData.json', newData, (err) => {
                if (err) {
                    console.log('Error writing file:', err);
                } else {
                    console.log('Successfully wrote file');
                }
            });

            const channel = client.channels.cache.get("1315297608930955264") as TextChannel;
            if (!channel) {
                console.log("Channel not found!");
                return;
            }

            channel.send(`${currentGame.lastRoll} wins by timeout`);
        });
    }

    // schedule resolution in 30 s
    idleTimeout = setTimeout(() => {
        idleTimeout = null;
        idleResolver?.();
    }, 30_000);
}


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

            if (commands[commandName as keyof typeof commands].data.name == "roll") {
                onEdit(interaction);
            }
        }
    } else if (interaction.isButton() && interaction.customId === "button-join") {

        const interactionUser = interaction.user.username;
        
        if (interactionUser == currentGame.players[0]) {
            return interaction.reply("You can't your own game silly!");
        }

        const importedData = require('../gameData.json');
        let users: GameData = importedData.users as GameData;

        var interactionUserIndex = users
            .findIndex((currentUser) => currentUser.username == interactionUser);
    
        if (interactionUserIndex == -1) {
            const newUser: User = {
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
        
        if (users[interactionUserIndex].totalMoney < currentGame.bet) {
            return interaction.reply("You dont have that much money!");
        }
        
        currentGame.players.push(interaction.user.username)
        console.log(currentGame);

        interaction.message.edit("Start game!");
        interaction.reply(`${interaction.user.displayName} joined the game`);
    }

});

client.login(config.DISCORD_TOKEN);
