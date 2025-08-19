"use client"

import { useMemo } from "react"
import { Dialog, DialogContent, DialogHeader } from "../components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts"
import { Badge } from "../components/ui/badge"
import ChampionImage from "./champion-image"
import {
  Shield,
  Sword,
  Target,
  Award,
  Activity,
  Users,
  Percent,
  Gamepad2,
  TrendingUp,
  TrendingDown,
  BarChart2,
  Zap,
  Coins,
} from "lucide-react"
import type { ChampionStat, SynergyDataMap, MatchupDataMap, MatchupData, SynergyData } from "../types"

const getWinRateColor = (winRate: number | undefined): string => {
  if (winRate === undefined || isNaN(winRate)) return "text-gray-400"
  if (winRate > 52) return "text-green-400"
  if (winRate < 48) return "text-red-400"
  return "text-yellow-400"
}

interface MatchupTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string | number
  selectedChampionName: string
  tooltipType: "counteredBy" | "thisCounters"
  matchupDetails?: MatchupData | null
}

const MatchupTooltip = ({ active, payload, label, selectedChampionName, tooltipType, matchupDetails }: MatchupTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    const barValue = payload[0].value


    const opponentGeneralWinRate = data.generalWinRate || 0
    const opponentGeneralGames = data.generalGamesPlayed || 0
    const rateShownInBar = barValue


    const specificWinRate = matchupDetails?.winRateVs
    const specificGames = matchupDetails?.gamesPlayedVs

    let title = ""
    let explanation = ""
    let rateLabel = ""
    let rateValue = rateShownInBar?.toFixed(1) + "%"
    let specificWinRateLabel = ""
    let specificWinRateIcon = Activity

    if (tooltipType === "counteredBy") {
      title = `${data.name} vs ${selectedChampionName}`
      rateLabel = `Opponent Counter Rate:`
      explanation = `${data.name} is picked after ${selectedChampionName} in ${rateValue} of their games.`
      specificWinRateLabel = `${data.name}'s WR vs ${selectedChampionName}:`
    } else {
      title = `${selectedChampionName} vs ${data.name}`
      rateLabel = `Target's Blind Rate:`
      explanation = `${selectedChampionName} often picked vs ${data.name}. Target is blind picked ${rateValue}.`
      specificWinRateLabel = `${selectedChampionName}'s WR vs ${data.name}:`
    }


    if (specificWinRate !== undefined) {
        if (specificWinRate < 48) specificWinRateIcon = TrendingDown;
        else if (specificWinRate > 52) specificWinRateIcon = TrendingUp;
    }

    return (
      <div className="bg-gradient-to-br from-gray-900 to-black p-3 rounded-lg border border-red-800/50 shadow-xl text-xs font-sans max-w-xs z-50">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2 border-b border-red-700/30 pb-1.5">
          <ChampionImage championName={data.name} size={32} />
          <div>
            <div className="text-sm font-semibold text-white">{data.name}</div>
            <div className="text-xs text-gray-400">{title}</div>
          </div>
        </div>
        {/* Body */}
        <div className="space-y-1.5 text-white/95">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 flex items-center gap-1"><TrendingUp size={13} className="text-blue-400" />{rateLabel}</span>
            <span className="font-bold text-blue-300">{rateValue}</span>
          </div>
          {/* --- Specific Matchup Win Rate --- */}
          {specificWinRate !== undefined && specificGames !== undefined && specificGames > 0 ? (
             <div className="flex justify-between items-center">
                 <span className="text-gray-300 flex items-center gap-1">
                     <specificWinRateIcon size={13} className={getWinRateColor(specificWinRate)} /> {specificWinRateLabel}
                 </span>
                 <span className={`font-bold ${getWinRateColor(specificWinRate)}`}>
                     {specificWinRate.toFixed(1)}% <span className="text-gray-500 text-[10px]">({specificGames} G)</span>
                 </span>
             </div>
          ) : (
              <div className="flex justify-between items-center text-gray-500 italic text-xs">
                  <span>Specific Matchup WR:</span>
                  <span>N/A</span>
              </div>
          )}
          <div className="flex justify-between items-center">
            <span className="text-gray-300 flex items-center gap-1"><BarChart2 size={13} className={getWinRateColor(opponentGeneralWinRate)} /> Opponent General WR:</span>
            <span className={`font-bold ${getWinRateColor(opponentGeneralWinRate)}`}>{opponentGeneralWinRate.toFixed(1)}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-300 flex items-center gap-1"><Gamepad2 size={13} className="text-gray-400" /> Opponent General Games:</span>
            <span className="font-bold">{opponentGeneralGames.toLocaleString()}</span>
          </div>
          <div className="pt-1.5 mt-1.5 border-t border-red-700/30 text-xs text-gray-400">
            {explanation}
          </div>
        </div>
      </div>
    );
  }
  return null;
};


interface PairingTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string | number
  selectedChampionName: string
  synergyDetails?: SynergyData | null
}

const PairingTooltip = ({ active, payload, label, selectedChampionName, synergyDetails }: PairingTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    const barValueGames = payload[0].value


    const gamesTogether = synergyDetails?.gamesPlayed ?? barValueGames ?? 0
    const winRateTogether = synergyDetails?.winRate
    const pickRateTogether = synergyDetails?.pickRate

    let winRateIcon = Activity;
    if (winRateTogether !== undefined) {
        if (winRateTogether < 48) winRateIcon = TrendingDown;
        else if (winRateTogether > 52) winRateIcon = TrendingUp;
    }

    return (
       <div className="bg-gradient-to-br from-gray-900 to-black p-3 rounded-lg border border-green-800/50 shadow-xl text-xs font-sans max-w-xs z-50">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2 border-b border-green-700/30 pb-1.5">
          <ChampionImage championName={data.name} size={32} />
          <div>
            <div className="text-sm font-semibold text-white">{data.name}</div>
            <div className="text-xs text-gray-400">Synergy with {selectedChampionName}</div>
          </div>
        </div>
        {/* Body */}
        <div className="space-y-1.5 text-white/95">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 flex items-center gap-1"><Users size={13} className="text-purple-400" />Games Together:</span>
            <span className="font-bold text-purple-300">{gamesTogether.toLocaleString()}</span>
          </div>
          {/* --- Win Rate Together --- */}
          {winRateTogether !== undefined ? (
            <div className="flex justify-between items-center">
              <span className="text-gray-300 flex items-center gap-1">
                 <winRateIcon size={13} className={getWinRateColor(winRateTogether)} />Win Rate Together:
              </span>
              <span className={`font-bold ${getWinRateColor(winRateTogether)}`}>{winRateTogether.toFixed(1)}%</span>
            </div>
          ) : (
             <div className="flex justify-between items-center text-gray-500 italic text-xs">
                 <span>Win Rate Together:</span><span>N/A</span>
             </div>
          )}
          {/* Pick Rate Together */}
           {pickRateTogether !== undefined ? (
            <div className="flex justify-between items-center">
              <span className="text-gray-300 flex items-center gap-1"><Percent size={13} className="text-yellow-400" />Pick Rate Together:</span>
              <span className="font-bold text-yellow-300">{pickRateTogether.toFixed(1)}%</span>
            </div>
          ) : (
               <div className="flex justify-between items-center text-gray-500 italic text-xs">
                   <span>Pick Rate Together:</span><span>N/A</span>
               </div>
           )}
          <div className="pt-1.5 mt-1.5 border-t border-green-700/30 text-xs text-gray-400">
            Stats for when {selectedChampionName} and {data.name} are on the same team.
            {pickRateTogether !== undefined ? " Pick Rate is % of total filtered games." : ""}
          </div>
        </div>
      </div>
    );
  }
  return null;
};

interface ChampionDashboardProps {
  champion: ChampionStat
  isOpen: boolean
  onClose: () => void
  allChampions: ChampionStat[]
  allSynergyData: SynergyDataMap
  matchupData: MatchupDataMap
  filterPatch?: string
  filterLeague?: string
  showTopLeagues?: boolean
}


const STANDARD_POSITIONS = ["top", "jng", "mid", "bot", "sup"];

export default function ChampionDashboard({
  champion,
  isOpen,
  onClose,
  allChampions,
  allSynergyData,
  matchupData,
  filterPatch = "all",
  filterLeague = "all",
  showTopLeagues = false,
}: ChampionDashboardProps) {

  if (!champion) return null

  const championName = champion.name
  const mainPosition = champion.mainPosition || "unknown"


  const getMatchupDetails = (opponentName: string): MatchupData | null => {
      return matchupData?.[championName]?.[opponentName] || null;
  }
  const getOpponentMatchupDetails = (opponentName: string): MatchupData | null => {

       return matchupData?.[opponentName]?.[championName] || null;
  }
  const getSynergyDetails = (allyName: string): SynergyData | null => {
      return allSynergyData?.[championName]?.[allyName] || null;
  }




  const countersToThisChampion = useMemo(() => {
    if (!allChampions || mainPosition === 'unknown') return [];


    return allChampions
      .filter(c =>
          c.name !== championName &&
          (c.mainPosition === mainPosition || (c.positions && Object.keys(c.positions).includes(mainPosition))) &&
          c.picks >= 1 && 
          (c.counterPickRate ?? 0) > 0
      )
      .sort((a, b) => (b.counterPickRate ?? 0) - (a.counterPickRate ?? 0))
      .slice(0, 5)
      .map(c => ({
        name: c.name,
        value: c.counterPickRate || 0,

        generalWinRate: c.winRate || 0,
        generalGamesPlayed: c.picks || 0,
        opponentName: c.name,
      }));
  }, [allChampions, championName, mainPosition]);


  const championsThisCounters = useMemo(() => {
     if (!allChampions || mainPosition === 'unknown') return [];


    return allChampions
      .filter(c =>
          c.name !== championName &&
          (c.mainPosition === mainPosition || (c.positions && Object.keys(c.positions).includes(mainPosition))) &&
          c.picks >= 1 &&
          (c.blindPickRate ?? 0) > 0 
      )
      .sort((a, b) => (b.blindPickRate ?? 0) - (a.blindPickRate ?? 0))
      .slice(0, 5)
      .map(c => ({
        name: c.name,
        value: c.blindPickRate || 0,

        generalWinRate: c.winRate || 0,
        generalGamesPlayed: c.picks || 0,
        opponentName: c.name,
      }));
  }, [allChampions, championName, mainPosition]);


  const pairingData = useMemo(() => {

     if (!champion || !Array.isArray(champion.pairings)) {
       return [];
     }

     return champion.pairings
       .slice(0, 5)
       .map(pairing => ({
         name: pairing.name,
         count: pairing.count || 0,
         allyName: pairing.name
       }));
   }, [champion]);


  const positionData = useMemo(() => {
    if (!champion || !champion.positions) return [];
    return Object.entries(champion.positions)
      .map(([name, value]) => ({ name: name.toLowerCase(), value: value as number }))
      .filter((p) => STANDARD_POSITIONS.includes(p.name))
      .sort((a, b) => b.value - a.value); 
  }, [champion]);


  const performanceData = useMemo(() => {
    if (!champion) return [];


    const safeParse = (val: any): number => {
        const num = Number.parseFloat(val);
        return isNaN(num) ? 0 : num;
    };


    let kdaScore: number;
    if (champion.kda === 'Perfect') {
        kdaScore = 100;
    } else {
        const numericKda = typeof champion.kda === 'number' ? champion.kda : 0;

        kdaScore = Math.min(Math.max(numericKda * 10, 0), 100);
    }


    const getStat = (key: keyof ChampionStat): number => {
        const val = champion[key];
        if (typeof val === 'number' && !isNaN(val)) {
            return val;
        }
        if (typeof val === 'string') {
            const num = parseFloat(val);
            return isNaN(num) ? 0 : num;
        }
        return 0;
    };


    return [
      { subject: "Win Rate", A: getStat('winRate'), fullMark: 100 },
      { subject: "KDA Score", A: kdaScore, fullMark: 100 },
      { subject: "Pick Rate", A: getStat('pickRate'), fullMark: 100 },

      { subject: "Dmg Share", A: getStat('avgDamageShare'), fullMark: 100 },
      { subject: "Gold Share", A: getStat('avgGoldShare'), fullMark: 100 },
    ].map(item => ({
      ...item,

      A: Math.min(Math.max(item.A || 0, 0), item.fullMark)
    }));

  }, [champion]);


  const draftData = useMemo(() => {
    if (!champion) return [];
    const blind = champion.blindPickRate || 0;
    const counter = champion.counterPickRate || 0;
    const total = blind + counter;

    if (total < 0.1) return [];
     return [
       { name: "Blind Pick", value: blind },
       { name: "Counter Pick", value: counter },
     ].filter(d => d.value > 0.1);
  }, [champion]);


  const PIE_COLORS = ["#0088FE", "#FF8042"];
  const PAIRING_COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#8dd1e1"];
  const COUNTERED_BY_COLOR = "#FF8042";
  const THIS_COUNTERS_COLOR = "#00C49F";

  const filterDescription = useMemo(() => {
    const parts = [];
    if (filterPatch && filterPatch !== "all") parts.push(`Patch ${filterPatch}`);
    if (showTopLeagues) parts.push("Top Leagues");
    else if (filterLeague && filterLeague !== "all") parts.push(filterLeague);
    return parts.length > 0 ? `Filtered by: ${parts.join(", ")}` : "Global Data";
  }, [filterPatch, filterLeague, showTopLeagues]);


  const formatKdaString = (): string => {
      const kills = champion.avgKills?.toFixed(1) ?? 'N/A';
      const deaths = champion.avgDeaths?.toFixed(1) ?? 'N/A';
      const assists = champion.avgAssists?.toFixed(1) ?? 'N/A';
      return `${kills} / ${deaths} / ${assists}`;
  }
  const formatStatPercent = (value: number | undefined | null): string => {
      return (typeof value === 'number' && !isNaN(value)) ? `${value.toFixed(1)}%` : 'N/A';
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-6xl bg-gradient-to-b from-gray-950 to-black text-white border border-red-900/30 overflow-y-auto max-h-[95vh] p-0 scrollbar-thin scrollbar-thumb-red-800 scrollbar-track-black/50">
        <DialogHeader className="p-6 bg-black/30 border-b border-red-800/40 sticky top-0 z-10">
          <div className="flex items-start sm:items-center gap-4 flex-col sm:flex-row">
            <div className="flex-shrink-0 rounded-md overflow-hidden border-2 border-red-700/50">
              <ChampionImage championName={championName} size={64} />
            </div>
            <div className="flex-grow">
              <h2 className="text-3xl font-bold text-red-500 tracking-tight">{championName}</h2>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <Badge variant="destructive" className="bg-red-700/80 text-white border border-red-500/50 shadow-sm">{mainPosition.toUpperCase()}</Badge>
                <Badge variant="outline" className={`border-opacity-60 text-white shadow-sm ${getWinRateColor(champion.winRate).includes('green') ? "bg-green-800/50 border-green-500" : getWinRateColor(champion.winRate).includes('red') ? "bg-red-800/50 border-red-500" : "bg-gray-700/50 border-gray-500"}`}>
                    {formatStatPercent(champion.winRate)} WR
                </Badge>
                <Badge variant="outline" className="bg-blue-800/50 text-white border-blue-500/60 shadow-sm">{formatStatPercent(champion.blindPickRate)} Blind</Badge>
                <Badge variant="outline" className="bg-orange-800/50 text-white border-orange-500/60 shadow-sm">{formatStatPercent(champion.counterPickRate)} Counter</Badge>
                <Badge variant="outline" className="bg-purple-800/50 text-white border-purple-500/60 shadow-sm">{(champion.picks || 0).toLocaleString()} Picks</Badge>
              </div>
              <div className="text-sm text-gray-400 mt-2">{filterDescription}</div>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">

          <Card className="bg-black/20 border border-red-800/30 shadow-lg text-white">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-red-400"><Activity className="h-5 w-5" /> Performance Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={performanceData}>
                    <PolarGrid stroke="#555" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "#e0e0e0", fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tickCount={6} tick={{ fill: "#aaa", fontSize: 10 }} />
                    <Radar name={championName} dataKey="A" stroke="#CC0000" fill="#CC0000" fillOpacity={0.6} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "rgba(10,0,0,0.9)", border: "1px solid #660000", color: "white", fontSize: "12px", borderRadius: '6px' }}
                      itemStyle={{ color: "#eee" }}
                      labelStyle={{ color: "white", fontWeight: "bold" }}
                      formatter={(value, name, props) => {
                          const subject = props.payload.subject;
                          const formattedValue = Number(value).toFixed(1);
                          const unit = subject.includes('Rate') || subject.includes('Share') ? '%' : '';
                          const label = subject === "KDA Score" ? `${subject} (Scaled KDA)` : subject;
                          return [`${formattedValue}${unit}`, label];
                      }}
                      position={{ y: 10 }}
                      isAnimationActive={false}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="flex flex-col items-center justify-center p-3 bg-red-950/30 rounded-lg border border-red-800/50">
                  <span className="text-sm text-gray-300 flex items-center gap-1"><Target size={14} /> Avg KDA</span>
                  <span className="text-xl font-bold text-white">{champion.kda === 'Perfect' ? 'Perfect' : champion.kda?.toFixed(2) ?? 'N/A'}</span>
                  <span className="text-xs text-gray-400">{formatKdaString()}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-3 bg-red-950/30 rounded-lg border border-red-800/50">
                  <span className="text-sm text-gray-300 flex items-center gap-1"><Zap size={14} className="text-yellow-400"/> Avg Dmg Share</span>
                  <span className={`text-xl font-bold text-white`}>{formatStatPercent(champion.avgDamageShare)}</span>
                     <span className="text-xs text-gray-400">(% of team damage)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-black/20 border border-red-800/30 shadow-lg text-white">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-red-400"><Target className="h-5 w-5" /> Draft Strategy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {draftData.length > 0 ? (
                    <PieChart>
                      <Pie
                        data={draftData}
                        cx="50%" cy="50%"
                        labelLine={false}
                        outerRadius={90} innerRadius={45}
                        fill="#8884d8" dataKey="value"
                        label={({ name, percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
                        stroke="#333" paddingAngle={2}
                      >
                        {draftData.map((entry, index) => (<Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [`${Number(value).toFixed(1)}%`, name]}
                        contentStyle={{ backgroundColor: "rgba(10,0,0,0.9)", border: "1px solid #660000", fontSize: "12px", borderRadius: '6px' }}
                        itemStyle={{ color: "#eee" }}
                        labelStyle={{ color: "white" }}
                        cursor={{ fill: "rgba(255, 255, 255, 0.1)" }}
                         position={{ y: 10 }}
                         isAnimationActive={false}
                      />
                      <Legend wrapperStyle={{ color: "#e0e0e0", paddingTop: "15px", fontSize: '13px' }} />
                    </PieChart>
                  ) : (<div className="flex items-center justify-center h-full text-gray-500 italic">No significant draft data</div>)}
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="flex flex-col items-center justify-center p-3 bg-blue-950/30 rounded-lg border border-blue-800/50">
                  <span className="text-sm text-gray-300">Blind Pick Rate</span>
                  <span className="text-xl font-bold text-white">{formatStatPercent(champion.blindPickRate)}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-3 bg-orange-950/30 rounded-lg border border-orange-800/50">
                  <span className="text-sm text-gray-300">Counter Pick Rate</span>
                  <span className="text-xl font-bold text-white">{formatStatPercent(champion.counterPickRate)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-black/20 border border-red-800/30 shadow-lg text-white">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-red-400"><Shield className="h-5 w-5" /> Countered By <span className="text-xs text-gray-400">({mainPosition.toUpperCase()})</span></CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {countersToThisChampion.length > 0 ? (
                    <BarChart data={countersToThisChampion} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                      <XAxis type="number" domain={[0, "auto"]} tick={{ fill: "#ccc", fontSize: 11 }} tickFormatter={(tick) => `${tick}%`} />
                      <YAxis dataKey="name" type="category" tick={{ fill: "#e0e0e0", fontSize: 12 }} width={80} interval={0} tickFormatter={(value) => (value.length > 10 ? `${value.substring(0, 9)}…` : value)} />
                      <Tooltip
                        allowEscapeViewBox={{ x: true, y: true }}
                        content={({ active, payload, label }) => (
                            <MatchupTooltip
                                active={active}
                                payload={payload}
                                label={label}
                                selectedChampionName={championName}
                                tooltipType="counteredBy"

                                matchupDetails={getOpponentMatchupDetails(payload?.[0]?.payload?.opponentName)}
                            />
                        )}
                        cursor={{ fill: "rgba(255, 128, 66, 0.1)" }}
                        position={{ y: 0 }}
                        isAnimationActive={false}
                      />
                      <Bar dataKey="value" fill={COUNTERED_BY_COLOR} name="Opponent Counter Rate" barSize={20} radius={[0, 4, 4, 0]} />
                    </BarChart>
                  ) : (<div className="flex items-center justify-center h-full text-gray-500 italic text-center px-4">No significant counters found...</div>)}
                </ResponsiveContainer>
              </div>
               <div className="text-xs text-gray-400 mt-2 text-center px-2 italic">Champs often picked <span className="text-orange-400">after</span> {championName}. Bar = Opponent's Counter Pick %. Tooltip shows specific matchup WR.</div>
            </CardContent>
          </Card>

          <Card className="bg-black/20 border border-red-800/30 shadow-lg text-white">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-red-400"><Sword className="h-5 w-5" /> Strong Against <span className="text-xs text-gray-400">({mainPosition.toUpperCase()})</span></CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {championsThisCounters.length > 0 ? (
                    <BarChart data={championsThisCounters} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                      <XAxis type="number" domain={[0, "auto"]} tick={{ fill: "#ccc", fontSize: 11 }} tickFormatter={(tick) => `${tick}%`} />
                      <YAxis dataKey="name" type="category" tick={{ fill: "#e0e0e0", fontSize: 12 }} width={80} interval={0} tickFormatter={(value) => (value.length > 10 ? `${value.substring(0, 9)}…` : value)} />
                      <Tooltip
                         allowEscapeViewBox={{ x: true, y: true }}
                         content={({ active, payload, label }) => (
                            <MatchupTooltip
                                active={active}
                                payload={payload}
                                label={label}
                                selectedChampionName={championName}
                                tooltipType="thisCounters"

                                matchupDetails={getMatchupDetails(payload?.[0]?.payload?.opponentName)}
                            />
                        )}
                        cursor={{ fill: "rgba(0, 196, 159, 0.1)" }}
                        position={{ y: 0 }}
                        isAnimationActive={false}
                      />
                      <Bar dataKey="value" fill={THIS_COUNTERS_COLOR} name="Target Blind Rate" barSize={20} radius={[0, 4, 4, 0]} />
                    </BarChart>
                  ) : (<div className="flex items-center justify-center h-full text-gray-500 italic text-center px-4">No common blind pick targets found...</div>)}
                </ResponsiveContainer>
              </div>
              <div className="text-xs text-gray-400 mt-2 text-center px-2 italic">Champs often picked <span className="text-teal-400">before</span> {championName}. Bar = Target's Blind Pick %. Tooltip shows specific matchup WR.</div>
            </CardContent>
          </Card>

          {positionData.length > 0 && (
            <Card className="bg-black/20 border border-red-800/30 shadow-lg text-white">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-red-400"><Award className="h-5 w-5" /> Position Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[230px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={positionData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                      <XAxis dataKey="name" tick={{ fill: "#e0e0e0", fontSize: 12 }} tickFormatter={(label) => label.toUpperCase()} />
                      <YAxis tick={{ fill: "#ccc", fontSize: 11 }} />
                      <Tooltip
                        formatter={(value, name) => [`${Number(value).toLocaleString()} games`, name]}
                        labelFormatter={(label) => `Position: ${label.toUpperCase()}`}
                        contentStyle={{ backgroundColor: "rgba(10,0,0,0.9)", border: "1px solid #660000", fontSize: "12px", borderRadius: '6px' }}
                        itemStyle={{ color: "#eee" }}
                        labelStyle={{ color: "white" }}
                        cursor={{ fill: "rgba(255, 255, 255, 0.1)" }}
                         position={{ y: 0 }}
                         isAnimationActive={false}
                      />
                      <Bar dataKey="value" fill="#0088FE" name="Games Played" barSize={35} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

           {pairingData.length > 0 && (
            <Card className="bg-black/20 border border-red-800/30 shadow-lg text-white">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-red-400"><Users className="h-5 w-5" /> Common Pairings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[230px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={pairingData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                      <XAxis type="number" domain={[0, "auto"]} tick={{ fill: "#ccc", fontSize: 11 }} tickFormatter={(tick) => tick.toLocaleString()} />
                      <YAxis dataKey="name" type="category" tick={{ fill: "#e0e0e0", fontSize: 12 }} width={80} interval={0} tickFormatter={(value) => (value.length > 10 ? `${value.substring(0, 9)}…` : value)} />
                      <Tooltip
                         allowEscapeViewBox={{ x: true, y: true }}
                        content={({ active, payload, label }) => (
                            <PairingTooltip
                                active={active}
                                payload={payload}
                                label={label}
                                selectedChampionName={championName}

                                synergyDetails={getSynergyDetails(payload?.[0]?.payload?.allyName)}
                             />
                         )}
                        cursor={{ fill: "rgba(136, 132, 216, 0.1)" }}
                        position={{ y: 0 }}
                        isAnimationActive={false}
                      />
                      <Bar dataKey="count" name="Games Together" barSize={18} radius={[0, 4, 4, 0]}>
                        {pairingData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PAIRING_COLORS[index % PAIRING_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                 <div className="text-xs text-gray-400 mt-2 text-center px-2 italic">Top allies by games played. Tooltip shows specific synergy WR & Pick %.</div>
              </CardContent>
            </Card>
          )}

          { positionData.length === 0 && pairingData.length > 0 && <div className="hidden lg:block"></div> }
          { pairingData.length === 0 && positionData.length > 0 && <div className="hidden lg:block"></div> }


        </div>
      </DialogContent>
    </Dialog>
  )
}
