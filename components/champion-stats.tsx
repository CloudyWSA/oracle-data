

"use client"

import React, { useState, useEffect, useMemo, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import ChampionImage from "./champion-image"
import ChampionDashboard from "./champion-dashboard"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { Filter } from "lucide-react"
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../components/ui/tooltip"

import type { ChampionStat, SynergyDataMap, MatchupDataMap } from "../types"

interface ChampionStatsProps {
  data: {
    uniqueValues: {
      champions: string[]
      patches: string[]
      leagues: string[]
    }

    playerData: any[]
  }


  allCalculatedStats: ChampionStat[]
  searchQuery?: string


  filterPatch?: string
  filterLeague?: string
  showTopLeagues?: boolean
  onPatchChange?: (value: string) => void
  onLeagueChange?: (value: string) => void
  onTopLeaguesToggle?: () => void
}

export default function ChampionStats({
  data,
  allCalculatedStats,
  searchQuery,
  filterPatch = "all",
  filterLeague = "all",
  showTopLeagues = false,
  onPatchChange,
  onLeagueChange,
  onTopLeaguesToggle,
}: ChampionStatsProps) {
  const [searchTerm, setSearchTerm] = useState(searchQuery || "")

  const [selectedPatch, setSelectedPatch] = useState<string>(filterPatch)
  const [selectedLeague, setSelectedLeague] = useState<string>(filterLeague)
  const [isTopLeaguesActive, setIsTopLeaguesActive] = useState(showTopLeagues)
  const [activeTab, setActiveTab] = useState("presence")
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "ascending" | "descending" }>({
    key: "presence",
    direction: "descending",
  })
  const [selectedChampion, setSelectedChampion] = useState<ChampionStat | null>(null)
  const [isDashboardOpen, setIsDashboardOpen] = useState(false)


  const [calculatedData, setCalculatedData] = useState<{
    stats: ChampionStat[],
    synergy: SynergyDataMap,
    matchups: MatchupDataMap
  } | null>(null);


  const topLeagues = useMemo(() => ["LPL", "LCK", "LEC"], []);


  useEffect(() => {
    setSelectedPatch(filterPatch)
    setSelectedLeague(filterLeague)
    setIsTopLeaguesActive(showTopLeagues)
    setSearchTerm(searchQuery || "")
  }, [filterPatch, filterLeague, showTopLeagues, searchQuery])



  const filteredPlayerData = useMemo(() => {

     if (!data?.playerData || !Array.isArray(data.playerData)) {
        console.warn("ChampionStats received invalid playerData:", data?.playerData);
        return [];
     }


     return data.playerData;
  }, [data?.playerData]);



  const uniqueGameIds = useMemo(() => {

    return new Set(filteredPlayerData.filter(p => p.gameid).map((player) => player.gameid))
  }, [filteredPlayerData])



  const totalFilteredGames = useMemo(() => {
    return uniqueGameIds.size
  }, [uniqueGameIds])




  useEffect(() => {

    if (totalFilteredGames === 0) {

        if (filteredPlayerData.length === 0) {
            setCalculatedData({ stats: [], synergy: {}, matchups: {} });
            return;
        }

        console.warn("Warning: filteredPlayerData has rows, but totalFilteredGames is 0. Check gameid consistency.");
        setCalculatedData({ stats: [], synergy: {}, matchups: {} });
        return;
    };

    console.log(`Recalculating champion stats for ${totalFilteredGames} games based on received filtered data...`);


    const gameData: Record<string, { Blue: any[], Red: any[], blueWin: boolean }> = {}
    const gameTotals: Record<string, { Blue: { damage: number, gold: number, kills: number }, Red: { damage: number, gold: number, kills: number } }> = {}
    const gameTeams: Record<string, { Blue: string[], Red: string[] }> = {}



    const banCounts: Record<string, number> = {}


    filteredPlayerData.forEach((player) => {
        const gameId = player.gameid;
        const side = player.side;
        const championName = player.champion;
        const participantId = Number(player.participantid);


        if (!gameId || !side ) {

             return;
        }



        if (participantId === 100 || participantId === 200) {

            for (let i = 1; i <= 5; i++) {
                const bannedChampion = player[`ban${i}`];
                if (bannedChampion && typeof bannedChampion === 'string' && bannedChampion.trim() !== '') {
                    banCounts[bannedChampion] = (banCounts[bannedChampion] || 0) + 1;
                }
            }


            return;

        }


        if (participantId >= 1 && participantId <= 10 && championName) {

            if (!gameData[gameId]) {
                gameData[gameId] = { Blue: [], Red: [], blueWin: false };
                gameTotals[gameId] = { Blue: { damage: 0, gold: 0, kills: 0 }, Red: { damage: 0, gold: 0, kills: 0 } };
                gameTeams[gameId] = { Blue: [], Red: [] };
            }


            gameData[gameId][side].push(player);


            gameTotals[gameId][side].damage += Number(player.damagetochampions) || 0;
            gameTotals[gameId][side].gold += Number(player.totalgold) || Number(player.earnedgold) || 0;
            gameTotals[gameId][side].kills += Number(player.kills) || 0;


            if (championName && !gameTeams[gameId][side].includes(championName)) {
                gameTeams[gameId][side].push(championName);
            }


            if (side === 'Blue' && Number(player.result) === 1) {
                gameData[gameId].blueWin = true;
            }

        }

    });





    const champStatsAgg: Record<string, any> = {}




    filteredPlayerData.forEach((player) => {
        const participantId = Number(player.participantid);

        if (participantId < 1 || participantId > 10) {
             return;
        }


        const championName = player.champion
        const gameId = player.gameid
        const side = player.side
        const position = player.position?.toLowerCase() || "unknown"


        if (!championName || !gameId || !side ) {
            return;
        }


        if (!champStatsAgg[championName]) {
            champStatsAgg[championName] = {
              name: championName, picks: 0, wins: 0, kills: 0, deaths: 0, assists: 0,
              cs: 0, gold: 0, damage: 0, _totalDamageShare: 0, _totalGoldShare: 0,
              _totalKillParticipation: 0, _totalGameLengthMinutes: 0, positions: {},
              pairingsMap: {},

            }
        }
        const champ = champStatsAgg[championName]


        champ.picks += 1
        if (Number(player.result) === 1) champ.wins += 1
        champ.kills += Number(player.kills) || 0
        champ.deaths += Number(player.deaths) || 0
        champ.assists += Number(player.assists) || 0
        champ.cs += (Number(player.minionkills) || 0) + (Number(player.monsterkills) || 0)
        champ.gold += Number(player.totalgold) || Number(player.earnedgold) || 0
        champ.damage += Number(player.damagetochampions) || 0
        champ.positions[position] = (champ.positions[position] || 0) + 1



        const gameLengthMinutes = (Number(player.gamelength) || 0) / 60;
        if (gameLengthMinutes > 0) champ._totalGameLengthMinutes += gameLengthMinutes;
        else {


        }


        const teamTotals = gameTotals[gameId]?.[side];
        if (teamTotals) {
            if (teamTotals.damage > 0) champ._totalDamageShare += ((Number(player.damagetochampions) || 0) / teamTotals.damage) * 100;
            else if (Number(player.damagetochampions) > 0) { /* Handle case where player has damage but team total is 0 (unlikely) */ }

            if (teamTotals.gold > 0) champ._totalGoldShare += ((Number(player.totalgold) || Number(player.earnedgold) || 0) / teamTotals.gold) * 100;
            else if ((Number(player.totalgold) || Number(player.earnedgold) || 0) > 0) { /* Handle case */ }

            if (teamTotals.kills > 0) champ._totalKillParticipation += (((Number(player.kills) || 0) + (Number(player.assists) || 0)) / teamTotals.kills) * 100;
            else if ((Number(player.kills) || 0) + (Number(player.assists) || 0) > 0) { /* Handle case where player has KP but team kills are 0 */ champ._totalKillParticipation += 100; }
        } else {

        }
    });


    const synergyAgg: Record<string, Record<string, { gamesPlayed: number, wins: number }>> = {}
    const matchupAgg: Record<string, Record<string, { gamesPlayedVs: number, winsVs: number }>> = {}

    Object.entries(gameTeams).forEach(([gameId, teams]) => {

        if (!gameData[gameId]) {

            return;
        }
        const blueTeam = teams.Blue;
        const redTeam = teams.Red;
        const blueWon = gameData[gameId].blueWin;


        for (let i = 0; i < blueTeam.length; i++) {
            const champA = blueTeam[i];

             if(champStatsAgg[champA]) {
                for (let j = i + 1; j < blueTeam.length; j++) {
                    const champB = blueTeam[j];

                    if(champStatsAgg[champB]){

                        champStatsAgg[champA].pairingsMap[champB] = (champStatsAgg[champA].pairingsMap[champB] || 0) + 1;
                        champStatsAgg[champB].pairingsMap[champA] = (champStatsAgg[champB].pairingsMap[champA] || 0) + 1;


                        if (!synergyAgg[champA]) synergyAgg[champA] = {};
                        if (!synergyAgg[champB]) synergyAgg[champB] = {};
                        if (!synergyAgg[champA][champB]) synergyAgg[champA][champB] = { gamesPlayed: 0, wins: 0 };
                        if (!synergyAgg[champB][champA]) synergyAgg[champB][champA] = { gamesPlayed: 0, wins: 0 };
                        synergyAgg[champA][champB].gamesPlayed++;
                        synergyAgg[champB][champA].gamesPlayed++;
                        if (blueWon) {
                            synergyAgg[champA][champB].wins++;
                            synergyAgg[champB][champA].wins++;
                        }
                    }
                }
            }
        }

        for (let i = 0; i < redTeam.length; i++) {
            const champA = redTeam[i];
            if(champStatsAgg[champA]) {
                 for (let j = i + 1; j < redTeam.length; j++) {
                     const champB = redTeam[j];
                      if(champStatsAgg[champB]) {

                         champStatsAgg[champA].pairingsMap[champB] = (champStatsAgg[champA].pairingsMap[champB] || 0) + 1;
                         champStatsAgg[champB].pairingsMap[champA] = (champStatsAgg[champB].pairingsMap[champA] || 0) + 1;


                        if (!synergyAgg[champA]) synergyAgg[champA] = {};
                        if (!synergyAgg[champB]) synergyAgg[champB] = {};
                        if (!synergyAgg[champA][champB]) synergyAgg[champA][champB] = { gamesPlayed: 0, wins: 0 };
                        if (!synergyAgg[champB][champA]) synergyAgg[champB][champA] = { gamesPlayed: 0, wins: 0 };
                        synergyAgg[champA][champB].gamesPlayed++;
                        synergyAgg[champB][champA].gamesPlayed++;
                        if (!blueWon) {
                            synergyAgg[champA][champB].wins++;
                            synergyAgg[champB][champA].wins++;
                        }
                     }
                 }
            }
        }

        blueTeam.forEach(blueChamp => {

             if (!champStatsAgg[blueChamp]) return;
            redTeam.forEach(redChamp => {

                 if (!champStatsAgg[redChamp]) return;


                if (!matchupAgg[blueChamp]) matchupAgg[blueChamp] = {};
                if (!matchupAgg[blueChamp][redChamp]) matchupAgg[blueChamp][redChamp] = { gamesPlayedVs: 0, winsVs: 0 };
                matchupAgg[blueChamp][redChamp].gamesPlayedVs++;
                if (blueWon) { matchupAgg[blueChamp][redChamp].winsVs++; }


                if (!matchupAgg[redChamp]) matchupAgg[redChamp] = {};
                if (!matchupAgg[redChamp][blueChamp]) matchupAgg[redChamp][blueChamp] = { gamesPlayedVs: 0, winsVs: 0 };
                matchupAgg[redChamp][blueChamp].gamesPlayedVs++;
                if (!blueWon) { matchupAgg[redChamp][blueChamp].winsVs++; }
            });
        });
    });



    const finalChampionStats: ChampionStat[] = Object.values(champStatsAgg).map((champ: any): ChampionStat => {
      const games = champ.picks;

      if (games === 0) {

          console.warn(`Champion ${champ.name} in champStatsAgg but has 0 picks.`);


           const currentBans = banCounts[champ.name] || 0;
           const banRate = totalFilteredGames > 0 ? (currentBans / totalFilteredGames) * 100 : 0;
           return {
                name: champ.name, picks: 0, wins: 0, bans: currentBans, winRate: 0, pickRate: 0, banRate: banRate,
                presence: banRate, blindPickRate: 0, counterPickRate: 0, mainPosition: 'unknown', positions: {}, kda: 0,
                avgKills: 0, avgDeaths: 0, avgAssists: 0, avgDamageShare: 0, avgGoldShare: 0, avgKillParticipation: 0,
                cspm: 0, gpm: 0, dpm: 0, pairings: []
           } as ChampionStat;
      }

      const deaths = champ.deaths;
      const kills = champ.kills;
      const assists = champ.assists;





      const totalGameLengthMinutes = champ._totalGameLengthMinutes;
      const avgGameLengthForChamp = games > 0 ? totalGameLengthMinutes / games : 0;



      const avgKills = kills / games;
      const avgDeaths = deaths / games;
      const avgAssists = assists / games;

      const avgDamageShare = champ._totalDamageShare / games;
      const avgGoldShare = champ._totalGoldShare / games;
      const avgKillParticipation = champ._totalKillParticipation / games;


      const cspm = totalGameLengthMinutes > 0 ? champ.cs / totalGameLengthMinutes : 0;
      const gpm = totalGameLengthMinutes > 0 ? champ.gold / totalGameLengthMinutes : 0;
      const dpm = totalGameLengthMinutes > 0 ? champ.damage / totalGameLengthMinutes : 0;


      let kda: number | 'Perfect' = 0;
      if (deaths === 0) kda = (kills > 0 || assists > 0) ? 'Perfect' : 0;
      else kda = (kills + assists) / deaths;


      const winRate = (champ.wins / games) * 100;
      const pickRate = totalFilteredGames > 0 ? (games / totalFilteredGames) * 100 : 0;



      const currentBans = banCounts[champ.name] || 0;

      const banRate = totalFilteredGames > 0 ? (currentBans / totalFilteredGames) * 100 : 0;


      const calculatedPresence = pickRate + banRate;
      const presence = Math.min(calculatedPresence, 100);



      let mainPosition = "unknown";
      if (Object.keys(champ.positions).length > 0) {

        mainPosition = Object.entries(champ.positions)
                        .reduce((a: [string, number], b: [string, any]): [string, number] => (b[1] > a[1] ? b : a), ["unknown", 0])[0];
      }


      const globalStats = allCalculatedStats?.find(stat => stat.name === champ.name);


      const pairingsArray = Object.entries(champ.pairingsMap)
           .map(([name, count]) => ({ name, count: count as number }))
           .sort((a, b) => b.count - a.count);


      return {
          name: champ.name,
          picks: games,
          wins: champ.wins,
          bans: currentBans,
          winRate: winRate,
          pickRate: pickRate,
          banRate: banRate,
          presence: presence,

          blindPickRate: globalStats?.blindPickRate ?? 0,
          counterPickRate: globalStats?.counterPickRate ?? 0,

          mainPosition: mainPosition !== 'unknown' ? mainPosition : (globalStats?.mainPosition ?? 'unknown'),
          positions: champ.positions,
          kda: kda,
          avgKills: avgKills,
          avgDeaths: avgDeaths,
          avgAssists: avgAssists,
          avgDamageShare: avgDamageShare,
          avgGoldShare: avgGoldShare,
          avgKillParticipation: avgKillParticipation,
          cspm: cspm,
          gpm: gpm,
          dpm: dpm,
          pairings: pairingsArray,
      };
    });


    Object.keys(banCounts).forEach(bannedChampName => {

        if (!finalChampionStats.some(stat => stat.name === bannedChampName)) {
            const globalStats = allCalculatedStats?.find(stat => stat.name === bannedChampName);

            const currentBans = banCounts[bannedChampName];
            const banRate = totalFilteredGames > 0 ? (currentBans / totalFilteredGames) * 100 : 0;
            const presence = banRate;

            finalChampionStats.push({
                name: bannedChampName,
                picks: 0, wins: 0,
                bans: currentBans,
                winRate: 0, pickRate: 0,
                banRate: banRate,
                presence: Math.min(presence, 100),
                blindPickRate: globalStats?.blindPickRate ?? 0,
                counterPickRate: globalStats?.counterPickRate ?? 0,
                mainPosition: globalStats?.mainPosition ?? 'unknown',
                positions: {}, kda: 0, avgKills: 0, avgDeaths: 0, avgAssists: 0,
                avgDamageShare: 0, avgGoldShare: 0, avgKillParticipation: 0,
                cspm: 0, gpm: 0, dpm: 0, pairings: []
            } as ChampionStat);
        }
     });


    const finalSynergyData: SynergyDataMap = {};
    Object.entries(synergyAgg).forEach(([champA, allies]) => {
        if (!finalSynergyData[champA]) finalSynergyData[champA] = {};
        Object.entries(allies).forEach(([champB, data]) => {

             const pickRate = totalFilteredGames > 0 ? (data.gamesPlayed / totalFilteredGames) * 100 : 0;
             finalSynergyData[champA][champB] = {
                 allyChampionName: champB,
                 gamesPlayed: data.gamesPlayed,
                 winRate: data.gamesPlayed > 0 ? (data.wins / data.gamesPlayed) * 100 : 0,
                 pickRate: pickRate
             };
        });
    });

    const finalMatchupData: MatchupDataMap = {};
     Object.entries(matchupAgg).forEach(([champA, opponents]) => {
        if (!finalMatchupData[champA]) finalMatchupData[champA] = {};
        Object.entries(opponents).forEach(([champB, data]) => {

            const pickRateVs = totalFilteredGames > 0 ? (data.gamesPlayedVs / totalFilteredGames) * 100 : 0;
            finalMatchupData[champA][champB] = {
                opponentChampionName: champB,
                gamesPlayedVs: data.gamesPlayedVs,
                winRateVs: data.gamesPlayedVs > 0 ? (data.winsVs / data.gamesPlayedVs) * 100 : 0,


            };
        });
    });


    setCalculatedData({
        stats: finalChampionStats,
        synergy: finalSynergyData,
        matchups: finalMatchupData
    });


  }, [filteredPlayerData, totalFilteredGames, allCalculatedStats]);



  const sortedChampions = useMemo(() => {
    if (!calculatedData?.stats) return [];
    const sortableChampions = [...calculatedData.stats];

    return sortableChampions.sort((a, b) => {

      const key = sortConfig.key as keyof ChampionStat | 'presence';


      let valA = key in a ? a[key as keyof ChampionStat] : (key === 'presence' ? (a.pickRate + a.banRate) : undefined);
      let valB = key in b ? b[key as keyof ChampionStat] : (key === 'presence' ? (b.pickRate + b.banRate) : undefined);


       if (key === 'kda') {
           const kdaA = a.kda;
           const kdaB = b.kda;
           if (kdaA === 'Perfect' && kdaB !== 'Perfect') return sortConfig.direction === 'descending' ? -1 : 1;
           if (kdaA !== 'Perfect' && kdaB === 'Perfect') return sortConfig.direction === 'descending' ? 1 : -1;
           if (kdaA === 'Perfect' && kdaB === 'Perfect') return 0;

           valA = typeof kdaA === 'number' ? kdaA : 0;
           valB = typeof kdaB === 'number' ? kdaB : 0;
       }


      const numA = typeof valA === 'number' ? valA : -Infinity;
      const numB = typeof valB === 'number' ? valB : -Infinity;

      if (numA < numB) return sortConfig.direction === "ascending" ? -1 : 1;
      if (numA > numB) return sortConfig.direction === "ascending" ? 1 : -1;


      return a.name.localeCompare(b.name);
    });
  }, [calculatedData?.stats, sortConfig]);


  const searchedChampions = useMemo(() => {

    if (!sortedChampions) return [];
    if (!searchTerm) return sortedChampions;
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    return sortedChampions.filter((champion) =>
        champion.name.toLowerCase().includes(lowerCaseSearchTerm)
    );
  }, [sortedChampions, searchTerm]);


  const topChampionsForChart = React.useMemo(() => {
     if (!calculatedData?.stats) return [];


      const getSortValue = (champ: ChampionStat): number => {
           switch (activeTab) {
               case "presence": return champ.presence ?? 0;
               case "winrate": return champ.winRate ?? 0;
               case "pickrate": return champ.pickRate ?? 0;
               case "banrate": return champ.banRate ?? 0;

               case "blindpickrate": {
                    const global = allCalculatedStats?.find(s => s.name === champ.name);
                    return global?.blindPickRate ?? champ.blindPickRate ?? 0;
               }
               case "counterpickrate": {
                    const global = allCalculatedStats?.find(s => s.name === champ.name);
                    return global?.counterPickRate ?? champ.counterPickRate ?? 0;
               }
               default: return 0;
           }
       };


       return [...calculatedData.stats]
           .filter(champ => {

                const value = getSortValue(champ);
                if (activeTab === 'banrate') return (champ.bans ?? 0) > 0 && value > 0;
                if (activeTab === 'winrate' || activeTab === 'pickrate') return (champ.picks ?? 0) > 0 && value > 0;
                if (activeTab === 'blindpickrate' || activeTab === 'counterpickrate') return value > 0;
                return value > 0.01;
           })
           .sort((a, b) => getSortValue(b) - getSortValue(a))
           .slice(0, 10);

   }, [calculatedData?.stats, activeTab, allCalculatedStats]);




  const requestSort = (key: string) => {
    let direction: "ascending" | "descending" = "descending";
    if (sortConfig.key === key && sortConfig.direction === "descending") {
      direction = "ascending";
    }
    setSortConfig({ key, direction });
  }

  const getSortDirectionIndicator = (key: string) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === "ascending" ? " ↑" : " ↓";
  }


  const handlePatchChange = (value: string) => {


    if (onPatchChange) onPatchChange(value)
  }

  const handleLeagueChange = (value: string) => {


    if (onLeagueChange) onLeagueChange(value)
  }

  const handleTopLeaguesToggle = () => {

    if (onTopLeaguesToggle) onTopLeaguesToggle()
  }

  const handleChampionClick = (champion: ChampionStat) => {

    setSelectedChampion(champion);
    setIsDashboardOpen(true);
  }

  const handleDashboardClose = () => {
    setIsDashboardOpen(false);
    setSelectedChampion(null);
  }



   const formatCell = (value: number | string | undefined | null, type: 'percent' | 'decimal' | 'integer' | 'kda'): string => {
      if (value === 'Perfect' && type === 'kda') return 'Perfect';

      if (value === 0) {
          switch(type) {
              case 'percent': return '0.0%';
              case 'decimal': return '0.0';
              case 'integer': return '0';
              case 'kda': return '0.00';
              default: return '0';
          }
      }

      if (value === undefined || value === null || (typeof value === 'number' && isNaN(value))) return '-';

      const num = Number(value);

      if (isNaN(num)) return '-';

      try {
        switch(type) {
            case 'percent': return `${num.toFixed(1)}%`;
            case 'decimal': return num.toFixed(1);
            case 'integer': return num.toLocaleString(undefined, { maximumFractionDigits: 0 });
            case 'kda': return num.toFixed(2);
            default: return String(value);
        }
      } catch (e) {
          console.error("Error formatting cell value:", value, type, e);
          return '-';
      }
  }



  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Champion Stats</CardTitle>
        <CardDescription>
          {/* Use totalFilteredGames which reflects the scope of the current calculation */}
          {totalFilteredGames > 0
            ? `Showing stats for ${calculatedData?.stats?.length ?? 0} champions from ${totalFilteredGames.toLocaleString()} ${totalFilteredGames === 1 ? 'game' : 'games'}`
            : `No games match the current filters (${filterPatch !== 'all' ? `Patch: ${filterPatch}` : ''}${filterPatch !== 'all' && (filterLeague !== 'all' || isTopLeaguesActive) ? ', ' : ''}${isTopLeaguesActive ? 'Top Leagues' : (filterLeague !== 'all' ? `League: ${filterLeague}`: '')})`}
        </CardDescription>
        {/* Filters Row */}
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-2 pt-3">
          <div className="flex flex-wrap gap-2"> {/* Use flex-wrap for better responsiveness */}
            <Select value={selectedPatch} onValueChange={handlePatchChange}>
              <SelectTrigger className="w-full sm:w-[120px]"> {/* Full width on small screens */}
                <SelectValue placeholder="Patch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Patches</SelectItem>
                {/* Ensure uniqueValues exist before mapping */}
                {data?.uniqueValues?.patches?.sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).map((patch) => (
                  <SelectItem key={patch} value={patch}>
                    {patch}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedLeague} onValueChange={handleLeagueChange} disabled={isTopLeaguesActive}>
              <SelectTrigger className="w-full sm:w-[120px]" disabled={isTopLeaguesActive}>
                <SelectValue placeholder="League" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Leagues</SelectItem>
                 {/* Ensure uniqueValues exist */}
                {data?.uniqueValues?.leagues?.sort().map((league) => (
                  <SelectItem key={league} value={league}>
                    {league}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <TooltipProvider delayDuration={200}>
              <UITooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isTopLeaguesActive ? "secondary" : "outline"}
                    onClick={handleTopLeaguesToggle}
                    className="whitespace-nowrap"
                    aria-pressed={isTopLeaguesActive}
                  >
                    <Filter className="h-4 w-4 mr-1 sm:mr-2" /> Top Leagues
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Filter by Top Leagues (e.g., LPL, LCK, LEC)</p>
                </TooltipContent>
              </UITooltip>
            </TooltipProvider>
          </div>
          <Input
            placeholder="Search champions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-[200px]"
          />
        </div>
      </CardHeader>
      <CardContent>
        {/* Chart Tabs */}
        <Tabs defaultValue="presence" value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 gap-1 h-auto"> {/* Allow height adjust */}
             {(['presence', 'winrate', 'pickrate', 'banrate', 'blindpickrate', 'counterpickrate'] as const).map(tabValue => (
                <TabsTrigger key={tabValue} value={tabValue} className="text-xs sm:text-sm px-2 whitespace-nowrap"> {/* Adjust text size/padding */}
                    { { presence: 'Presence', winrate: 'Win %', pickrate: 'Pick %', banrate: 'Ban %', blindpickrate: 'Blind %', counterpickrate: 'Counter %' }[tabValue] }
                </TabsTrigger>
            ))}
          </TabsList>
          {/* Chart Content Panes */}
           {(['presence', 'winrate', 'pickrate', 'banrate', 'blindpickrate', 'counterpickrate'] as const).map(tabValue => (
            <TabsContent key={tabValue} value={tabValue} className="mt-4 outline-none ring-0"> {/* Remove focus outline */}
               <div className="h-[300px] w-full">
                 {topChampionsForChart.length > 0 ? (
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart
                        data={topChampionsForChart}
                        layout="vertical"
                        margin={{ top: 5, right: 40, left: 10, bottom: 5 }}
                        barCategoryGap="20%"
                     >
                       <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                       <XAxis
                          type="number"



                          tickFormatter={(value) => {
                              const num = Number(value);
                              if (isNaN(num)) return '';

                              if (['presence', 'winrate', 'pickrate', 'banrate', 'blindpickrate', 'counterpickrate'].includes(tabValue)) {
                                  return `${num.toFixed(0)}%`;
                              }
                              return num.toLocaleString();
                          }}
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                       />
                       <YAxis
                          dataKey="name"
                          type="category"
                          width={80}
                          interval={0}
                          tick={<CustomYAxisTick />}
                          axisLine={false}
                          tickLine={false}
                        />
                       <Tooltip
                            contentStyle={{
                                background: "hsl(var(--background))",
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "var(--radius)",
                                boxShadow: "var(--shadow-md)",
                            }}
                            cursor={{ fill: 'hsla(var(--muted), 0.5)' }}
                            formatter={(value: number, name: string, props: any) => {

                                const labelMap: Record<string, string> = { presence: 'Presence', winrate: 'Win Rate', pickrate: 'Pick Rate', banrate: 'Ban Rate', blindpickrate: 'Blind Pick %', counterpickrate: 'Counter Pick %' };
                                const dataKey = activeTab;
                                const label = labelMap[dataKey] || dataKey;

                                const isPercent = ['presence', 'winrate', 'pickrate', 'banrate', 'blindpickrate', 'counterpickrate'].includes(dataKey);
                                const numericValue = Number(value);
                                let formattedValue = '-';
                                if (!isNaN(numericValue)){
                                    formattedValue = isPercent ? `${numericValue.toFixed(1)}%` : numericValue.toLocaleString();
                                }


                                let secondaryInfo = '';
                                const champData = props.payload;
                                if (champData) {
                                    if (dataKey === 'pickrate' || dataKey === 'winrate' || dataKey === 'presence') {
                                         secondaryInfo = ` (${champData.picks?.toLocaleString() ?? 0} Picks)`;
                                    }
                                    if (dataKey === 'banrate' || dataKey === 'presence') {
                                        secondaryInfo += `${secondaryInfo ? ' / ' : ' ('}${champData.bans?.toLocaleString() ?? 0} Bans)`;
                                        if (secondaryInfo.startsWith(' (')) secondaryInfo += ')';
                                    } else if (secondaryInfo) {
                                         secondaryInfo += ')';
                                    }
                                }




                                return [`${formattedValue}${secondaryInfo}`, label];
                            }}
                       />
                        {/* Bar logic: dataKey should match the activeTab for value, use 'name' for identification */}
                       <Bar dataKey={activeTab} barSize={18} radius={[4, 4, 0, 0]} > {/* Add corner radius */}
                          {topChampionsForChart.map((entry, index) => {


                                const fill = `hsl(${210 + index * 20}, 60%, 60%)`;
                                return <Cell key={`cell-${index}`} fill={fill} />;
                          })}
                       </Bar>
                     </BarChart>
                   </ResponsiveContainer>
                 ) : (
                   <div className="flex items-center justify-center h-full text-muted-foreground italic">
                     No champions meet the criteria for this chart.
                   </div>
                 )}
               </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Champions Table */}
        <div className="mt-6 overflow-x-auto relative"> {/* Added relative for potential absolute positioning inside */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px] sm:w-[180px] sticky left-0 bg-background z-10">Champion</TableHead> {/* Sticky header */}
                {/* Make headers sticky if needed: className="cursor-pointer sticky top-0 bg-background" */}
                <TableHead className="cursor-pointer text-right min-w-[90px]" onClick={() => requestSort("presence")}>Presence{getSortDirectionIndicator("presence")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[80px]" onClick={() => requestSort("picks")}>Games{getSortDirectionIndicator("picks")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[90px]" onClick={() => requestSort("winRate")}>Win %{getSortDirectionIndicator("winRate")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[80px]" onClick={() => requestSort("bans")}>Bans{getSortDirectionIndicator("bans")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[90px]" onClick={() => requestSort("banRate")}>Ban %{getSortDirectionIndicator("banRate")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[90px]" onClick={() => requestSort("pickRate")}>Pick %{getSortDirectionIndicator("pickRate")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[90px]" onClick={() => requestSort("blindPickRate")}>Blind %{getSortDirectionIndicator("blindPickRate")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[95px]" onClick={() => requestSort("counterPickRate")}>Counter %{getSortDirectionIndicator("counterPickRate")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[70px]" onClick={() => requestSort("kda")}>KDA{getSortDirectionIndicator("kda")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[70px]" onClick={() => requestSort("cspm")}>CS/M{getSortDirectionIndicator("cspm")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[80px]" onClick={() => requestSort("gpm")}>Gold/M{getSortDirectionIndicator("gpm")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[80px]" onClick={() => requestSort("dpm")}>Dmg/M{getSortDirectionIndicator("dpm")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[80px]" onClick={() => requestSort("avgDamageShare")}>Dmg%{getSortDirectionIndicator("avgDamageShare")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[80px]" onClick={() => requestSort("avgGoldShare")}>Gold%{getSortDirectionIndicator("avgGoldShare")}</TableHead>
                <TableHead className="cursor-pointer text-right min-w-[70px]" onClick={() => requestSort("avgKillParticipation")}>KP%{getSortDirectionIndicator("avgKillParticipation")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {searchedChampions.length > 0 ? (
                searchedChampions.map((champion) => (
                  <TableRow
                    key={champion.name}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleChampionClick(champion)}
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && handleChampionClick(champion)}
                  >
                    {/* Sticky cell for champion name */}
                    <TableCell className="font-medium sticky left-0 bg-background z-10">
                      <div className="flex items-center space-x-2">
                        <ChampionImage championName={champion.name} size={24} />
                        <span className="truncate">{champion.name}</span> {/* Prevent long names breaking layout */}
                      </div>
                    </TableCell>
                    {/* Right-align numeric data */}
                    <TableCell className="text-right">{formatCell(champion.presence, 'percent')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.picks, 'integer')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.winRate, 'percent')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.bans, 'integer')}</TableCell> {/* Uses champion.bans */}
                    <TableCell className="text-right">{formatCell(champion.banRate, 'percent')}</TableCell> {/* Uses champion.banRate */}
                    <TableCell className="text-right">{formatCell(champion.pickRate, 'percent')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.blindPickRate, 'percent')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.counterPickRate, 'percent')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.kda, 'kda')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.cspm, 'decimal')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.gpm, 'integer')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.dpm, 'integer')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.avgDamageShare, 'percent')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.avgGoldShare, 'percent')}</TableCell>
                    <TableCell className="text-right">{formatCell(champion.avgKillParticipation, 'percent')}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={16} className="text-center h-24 text-muted-foreground"> {/* Use theme color */}
                    No champions found matching the current filters and search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* Champion Dashboard Invocation */}
      {/* Ensure calculatedData is available before rendering dashboard */}
      {selectedChampion && isDashboardOpen && calculatedData && (
        <ChampionDashboard
          champion={selectedChampion}
          isOpen={isDashboardOpen}
          onClose={handleDashboardClose}

          allChampions={calculatedData.stats}
          allSynergyData={calculatedData.synergy}
          matchupData={calculatedData.matchups}

          filterPatch={selectedPatch}
          filterLeague={selectedLeague}
          showTopLeagues={isTopLeaguesActive}
          totalFilteredGames={totalFilteredGames}
        />
      )}
    </Card>
  )
}


const CustomYAxisTick = ({ x, y, payload }: any) => {
    const championName = payload.value;

    return (
        <g transform={`translate(${x - 10},${y})`}>
             <foreignObject x={-75} y={-10} width="90" height="20"> {/* Adjust width/height */}
                 <div style={{ display: 'flex', alignItems: 'center', fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <ChampionImage championName={championName} size={16} />
                    <span style={{ marginLeft: '4px' }} title={championName}>{championName}</span>
                 </div>
             </foreignObject>
        </g>
    );
};
