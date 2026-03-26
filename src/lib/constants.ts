export interface DiseaseInfo {
  name: string;
  confidence: number;
  treatment: string;
  swahiliName: string;
  swahiliTreatment: string;
}

export interface PlantingAdvice {
  crop: string;
  region: string;
  bestTime: string;
  tips: string[];
  swahiliCrop: string;
  swahiliTips: string[];
}

export const OFFLINE_KNOWLEDGE_BASE = {
  diseases: [
    {
      id: "maize_lethal_necrosis",
      name: "Maize Lethal Necrosis (MLN)",
      swahiliName: "Mnyauko wa Mahindi (MLN)",
      symptoms: "Yellowing of leaves, drying from the edges, stunted growth.",
      treatment: "Rotate crops, use certified seeds, remove infected plants immediately.",
      swahiliTreatment: "Badilisha mazao, tumia mbegu zilizoidhinishwa, ondoa mimea iliyoambukizwa mara moja."
    },
    {
      id: "cassava_mosaic",
      name: "Cassava Mosaic Disease",
      swahiliName: "Ugonjwa wa Batobato wa Muhogo",
      symptoms: "Distorted leaves, yellow patches, reduced tuber size.",
      treatment: "Plant resistant varieties, use clean cuttings, control whiteflies.",
      swahiliTreatment: "Panda aina zinazostahimili, tumia vipandikizi safi, dhibiti nzi weupe."
    },
    {
      id: "tea_blight",
      name: "Tea Blister Blight",
      swahiliName: "Ugonjwa wa Malengelenge ya Chai",
      symptoms: "Small, pale green spots on leaves, turning into blisters.",
      treatment: "Prune affected leaves, ensure proper spacing, apply copper fungicides.",
      swahiliTreatment: "Punguza majani yaliyoathirika, hakikisha nafasi sahihi, weka dawa za shaba."
    },
    {
      id: "coffee_rust",
      name: "Coffee Leaf Rust",
      swahiliName: "Kutu ya Majani ya Kahawa",
      symptoms: "Yellow-orange powdery spots on the underside of leaves.",
      treatment: "Use resistant varieties, prune for ventilation, apply fungicides.",
      swahiliTreatment: "Tumia aina zinazostahimili, punguza matawi kwa hewa, weka dawa za kuvu."
    },
    {
      id: "sorghum_smut",
      name: "Sorghum Smut",
      swahiliName: "Kuvu ya Mtama",
      symptoms: "Grains replaced by black powdery masses (spores).",
      treatment: "Treat seeds before planting, rotate crops, remove infected heads.",
      swahiliTreatment: "Tibu mbegu kabla ya kupanda, badilisha mazao, ondoa vichwa vilivyoambukizwa."
    }
  ],
  planting: [
    {
      region: "Central Kenya",
      crop: "Maize",
      swahiliCrop: "Mahindi",
      bestTime: "March - April (Long rains)",
      tips: ["Apply DAP fertilizer at planting", "Space 75cm x 25cm"],
      swahiliTips: ["Weka mbolea ya DAP wakati wa kupanda", "Nafasi ya 75cm x 25cm"]
    },
    {
      region: "Central Highlands (Kericho/Nandi)",
      crop: "Tea",
      swahiliCrop: "Chai",
      bestTime: "April - June",
      tips: ["Maintain soil acidity (pH 4.5-5.5)", "Prune every 3-4 years", "Pluck two leaves and a bud"],
      swahiliTips: ["Dumisha asidi ya udongo (pH 4.5-5.5)", "Punguza matawi kila baada ya miaka 3-4", "Chuma majani mawili na chipukizi"]
    },
    {
      region: "Mt. Kenya Region",
      crop: "Coffee",
      swahiliCrop: "Kahawa",
      bestTime: "October - November",
      tips: ["Mulch to conserve moisture", "Prune to remove old wood", "Control coffee berry borer"],
      swahiliTips: ["Weka matandazo ili kuhifadhi unyevu", "Punguza matawi ya zamani", "Dhibiti mdudu wa beri ya kahawa"]
    },
    {
      region: "Rift Valley",
      crop: "Wheat",
      swahiliCrop: "Ngano",
      bestTime: "May - June",
      tips: ["Use certified rust-resistant seeds", "Ensure proper drainage", "Control weeds early"],
      swahiliTips: ["Tumia mbegu zilizoidhinishwa zinazostahimili kutu", "Hakikisha mifereji ya maji sahihi", "Dhibiti magugu mapema"]
    },
    {
      region: "Eastern Kenya (Drylands)",
      crop: "Sorghum",
      swahiliCrop: "Mtama",
      bestTime: "October - November (Short rains)",
      tips: ["Use drought-tolerant varieties", "Thin plants to avoid competition", "Protect from birds"],
      swahiliTips: ["Tumia aina zinazostahimili ukame", "Punguza mimea ili kuepuka ushindani", "Linda dhidi ya ndege"]
    },
    {
      region: "Lake Victoria Basin",
      crop: "Rice",
      swahiliCrop: "Mpunga",
      bestTime: "August - September",
      tips: ["Ensure proper flooding", "Control weeds early"],
      swahiliTips: ["Hakikisha mafuriko sahihi", "Dhibiti magugu mapema"]
    }
  ]
};
