export const CATEGORY_COLORS: { [key: string]: string } = {
  "fogo": "#FF4500", // Orangered
  "gelo": "#00BFFF", // DeepSkyBlue
  "gravidade": "#483D8B", // DarkSlateBlue
  "sangue": "#8B0000", // DarkRed
  "som": "#FFD700", // Gold
  "sombra": "#2F4F4F", // DarkSlateGray
  "luz": "#FFFACD", // LemonChiffon
  "carne": "#E9967A", // DarkSalmon
  "vento": "#87CEEB", // SkyBlue
  "metal": "#B0C4DE", // LightSteelBlue
  "tempo": "#708090", // SlateGray
  "mente": "#DA70D6", // Orchid
  "relâmpago": "#FFFF00", // Yellow
  "areia": "#F4A460", // SandyBrown
  "energia": "#00FFFF", // Aqua
  "terra": "#8B4513", // SaddleBrown
  "vácuo": "#111111", // Near Black
  "alma": "#E6E6FA", // Lavender
  "cristal": "#AFEEEE", // PaleTurquoise
  "caos": "#FF00FF", // Magenta (fuchsia)
  "podridão": "#556B2F", // DarkOliveGreen
  "morte": "#696969", // DimGray
  "espaço": "#191970", // MidnightBlue
  "dimensão": "#9400D3", // DarkViolet
  "sorte": "#32CD32", // LimeGreen
  "entidades": "#FF1493", // DeepPink
  "radioativo": "#ADFF2F", // GreenYellow
  "demoniaco": "#DC143C", // Crimson
  "reflexo": "#C0C0C0", // Silver
  "inversão": "#FFFFFF", // White
  "tecnológico": "#00CED1", // DarkTurquoise
  "aleatório": "#FFA500", // Orange
};

export const hexToRgb = (hex: string): string | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
        ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
        : null;
};
