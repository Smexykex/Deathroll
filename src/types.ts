export type User = {
    username: string;
    wins: number;
    losses: number;
    totalMoney: number; 
};

export type GameData = Array<User>;

export type CurrentGame = {
    players: Array<string>;
    bet: number;
    lastRoll: string;
}