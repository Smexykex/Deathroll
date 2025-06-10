import { 
    CommandInteraction, 
    SlashCommandBuilder, 
    SlashCommandStringOption 
} from "discord.js";

type User = {
    username: string;
    count: number;
};

type LossCount = {
    users: Array<User>;
};

const option = new SlashCommandStringOption()
    .setName("user")
    .setDescription("Discord user in this server")
    .setRequired(true);

export const data = new SlashCommandBuilder()
    .setName("losses")
    .setDescription("Shows how many times a player as lost")
    .addStringOption(option);

export async function execute(interaction: CommandInteraction) {
    if (!interaction.isChatInputCommand()) {
        return;
    }
    
    const importedUsers: LossCount = require('../../losses.json');

    const argumentUser: string = interaction.options.getString("user") as string;
    const indexOfUser = importedUsers
    .users
    .findIndex((currentUser) => currentUser.username == argumentUser);

    return indexOfUser != -1
           ? interaction.reply(
                argumentUser 
                + " has lost " 
                + importedUsers.users[indexOfUser].count.toString() 
                + " times")
           : interaction.reply(
                argumentUser 
                + " is not a vaild username or they have not lost a game of Deathroll!");
}