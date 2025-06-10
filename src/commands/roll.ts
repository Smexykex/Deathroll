import { 
    CommandInteraction, 
    SlashCommandBuilder, 
    SlashCommandIntegerOption 
} from "discord.js";

import fs from 'fs';

type User = {
    username: string;
    count: number;
};

type LossCount = {
    users: Array<User>;
};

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
    if (interaction.isChatInputCommand()) {
        const upperRange: number = interaction.options.getInteger("upper") as number;
        const result: number = Math.floor(Math.random() * upperRange + 1);

        if (result == 1) {
            let importedUsers: LossCount = require('../../losses.json');

            const interactionUser = interaction.user.displayName;
            const newUser: User = {
                username: interactionUser,
                count: 0
            };

            const indexOfUser = importedUsers
            .users
            .findIndex((currentUser) => currentUser.username == interactionUser);

            if (indexOfUser != -1) {
                console.log(importedUsers.users[indexOfUser]);
                importedUsers.users[indexOfUser].count++;
                console.log(importedUsers.users[indexOfUser]);
            } else {
                importedUsers.users[importedUsers.users.length] = newUser;
            }

            const newUsers = JSON.stringify(importedUsers);
            fs.writeFile('./losses.json', newUsers, (err) => {
                if (err) {
                    console.log('Error writing file:', err);
                } else {
                    console.log('Successfully wrote file');
                }
            });
        }

        return interaction.reply(result.toString());
    }
}