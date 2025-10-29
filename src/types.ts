export type GameUser = {
    username: string;
    wins: number;
    losses: number;
    totalMoney: number; 
};

export type GameData = Array<GameUser>;

export type CurrentGame = {
    players: Array<string>;
    bet: number;
    lastRoll: string;
}