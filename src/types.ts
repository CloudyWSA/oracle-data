
export interface ParticipantData {
    gameid: string | number;
    participantid: number;
    playername?: string;
    teamname?: string;
    champion: string;
    position?: string;
    side: 'Blue' | 'Red' | string;
    result?: 0 | 1;
    kills?: number;
    deaths?: number;
    assists?: number;
    totalDamageDealtToChampions?: number;
    goldEarned?: number;
    league?: string;
    patch?: string;
    [key: string]: any;
  }
  
  export interface ChampionStat {
    name: string;
    picks: number;
    wins: number;
    losses?: number;
    bans?: number;
    winRate: number;
    winRateFormatted?: string;
    pickRate: number;
    pickRateFormatted?: string;
    banRate?: number;
    banRateFormatted?: string;
    presence?: number;
    kills?: number;
    deaths?: number;
    assists?: number;
    kda: number | 'Perfect';
    kdaFormatted?: string;
    avgKills: number;
    avgKillsFormatted?: string;
    avgDeaths: number;
    avgDeathsFormatted?: string;
    avgAssists: number;
    avgAssistsFormatted?: string;
    totalGamesPlayed?: number;
    positions: Record<string, number>;
    mainPosition: string;
    damageShare?: number;
    avgDamageShare: number;
    avgDamageShareFormatted: string;
    goldShare: number;
    avgGoldShare: number;
    avgGoldShareFormatted: string;
    totalLaneMatchups: number;
    blindPickMatchups: number;
    blindPickRate: number;
    blindPickRateFormatted: string;
    counterPickMatchups: number;
    counterPickRate: number;
    counterPickRateFormatted: string;
    pairings: Record<string, number>;
  }
  
  
  export interface ChampionData {
    name: string;
    mainPosition?: string;
    winRate?: number;
    pickRate?: number;
    banRate?: number;
    patch?: string;
    league?: string;
  }
  
  
  export interface SynergyPairData {
    winRate: number;
    pickRate: number;
    gamesPlayed?: number;
  }
  
  export interface SynergyDataMap {
    [championName: string]: {
      [partnerChampionName: string]: SynergyPairData;
    };
  }
  
  export interface MatchupPairData {
      winRateVs: number;
      pickRateVs: number;
      gamesPlayedVs?: number;
  }
  export interface MatchupDataMap {
      [championName: string]: {
          [opponentChampionName: string]: MatchupPairData;
      };
  }
  
  export interface DraftPositionPickData {
      championPickCounts: {
          [championName: string]: { [draftLabel: string]: number };
      };
      totalPicksPerSlot: {
          [draftLabel: string]: number;
      };
  }
