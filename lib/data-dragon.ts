let latestVersionCache: string | null = null

export async function getLatestVersion(): Promise<string> {
  if (latestVersionCache) return latestVersionCache

  try {
    const response = await fetch("https://ddragon.leagueoflegends.com/api/versions.json")
    if (!response.ok) throw new Error("Failed to fetch versions")

    const versions = await response.json()
    latestVersionCache = versions[0]
    return latestVersionCache
  } catch (error) {
    console.error("Error fetching Data Dragon version:", error)
    return "13.10.1"
  }
}

export async function getChampionImageUrl(championName: string): Promise<string> {
  const version = await getLatestVersion()
  const formattedName = formatChampionName(championName)

  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${formattedName}.png`
}

function formatChampionName(name: string): string {
  const specialCases: Record<string, string> = {
    Wukong: "MonkeyKing",
    "Nunu & Willump": "Nunu",
    "Renata Glasc": "Renata",
    "Bel'Vath": "Belveth",
    "K'Sante": "KSante",
    "Kai'Sa": "Kaisa",
    "Kha'Zix": "Khazix",
    "Rek'Sai": "RekSai",
    "Vel'Koz": "Velkoz",
    LeBlanc: "Leblanc",
    "Cho'Gath": "Chogath",
    "Kog'Maw": "KogMaw",
  }

  if (specialCases[name]) {
    return specialCases[name]
  }
  return name.replace(/[^a-zA-Z0-9]/g, "")
}

export async function getAllChampions(): Promise<any> {
  const version = await getLatestVersion()

  try {
    const response = await fetch(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion.json`)
    if (!response.ok) throw new Error("Failed to fetch champion data")

    const data = await response.json()
    return data.data
  } catch (error) {
    console.error("Error fetching champion data:", error)
    return {}
  }
}
