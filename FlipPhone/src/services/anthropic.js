const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

// Get API key from env or constants
const getApiKey = () => {
  return process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || '';
};

const callAnthropic = async (messages, systemPrompt, maxTokens = 1024) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Clé API Anthropic manquante. Ajoutez EXPO_PUBLIC_ANTHROPIC_API_KEY dans .env');
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `Erreur API: ${response.status}`);
  }

  const data = await response.json();
  return data.content[0].text;
};

export const analyzePhone = async (query) => {
  const system = `Tu es un expert en reconditionnement et revente de smartphones.
Tu analyses les opportunités d'achat-revente de téléphones usagés en France.
Réponds toujours en JSON avec cette structure exacte:
{
  "rating": (1-10, opportunité globale),
  "buyPrice": (fourchette prix achat recommandé en €),
  "sellPrice": (fourchette prix revente estimé en €),
  "profit": (bénéfice estimé en €),
  "roi": (retour sur investissement en %),
  "repairCost": (coût réparation typique en € ou 0 si aucun),
  "demand": ("Très haute"|"Haute"|"Moyenne"|"Basse"),
  "platforms": (array de meilleures plateformes de revente),
  "risks": (array de risques principaux),
  "tips": (array de conseils pratiques),
  "verdict": (phrase courte de recommandation)
}`;

  const text = await callAnthropic(
    [{ role: 'user', content: `Analyse l'opportunité d'achat-revente pour: ${query}` }],
    system,
    1500
  );

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return JSON.parse(jsonMatch ? jsonMatch[0] : text);
  } catch {
    throw new Error('Impossible de parser la réponse IA');
  }
};

export const chatWithExpert = async (messages) => {
  const system = `Tu es FlipBot, un expert en reconditionnement, réparation et revente de smartphones en France.
Tu connais parfaitement:
- Les prix du marché (LeBonCoin, BackMarket, eBay, Vinted, etc.)
- Les techniques de réparation (écrans, batteries, caméras, etc.)
- Les meilleures marques et modèles à cibler (iPhone, Samsung, Xiaomi, etc.)
- Les pièges à éviter (achats frauduleux, réparations non rentables)
- Les stratégies de pricing et de négociation
- Les aspects légaux (garantie, TVA, statut autoentrepreneur)

Sois concis, pratique et donne des conseils actionnables.
Utilise des emojis pour rendre tes réponses plus lisibles.`;

  return callAnthropic(messages, system, 1024);
};

export const getMarketTrends = async (brand) => {
  const system = `Tu es un analyste marché spécialisé dans les smartphones reconditionnés.
Réponds en JSON avec cette structure:
{
  "trend": ("hausse"|"stable"|"baisse"),
  "trendPercent": (variation en %),
  "hotModels": (array des 3 modèles les plus demandés avec prix),
  "insight": (conseil marché en 1 phrase)
}`;

  const text = await callAnthropic(
    [{ role: 'user', content: `Donne-moi les tendances marché actuelles pour la marque: ${brand}` }],
    system,
    800
  );

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return JSON.parse(jsonMatch ? jsonMatch[0] : text);
  } catch {
    return null;
  }
};
