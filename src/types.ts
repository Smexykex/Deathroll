export type User = {
    username: string;
    wins: number;
    losses: number;
};

export type GameData = {
    users: Array<User>;
    lastRoll: string;
    currentGame: Array<string>;
};