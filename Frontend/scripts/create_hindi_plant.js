const fs = require("fs");
const path = require("path");

const inputPath = path.join(__dirname, "..", "public", "plant.json");
const outputPath = path.join(__dirname, "..", "public", "hindi_plant.json");

// Hindi translations for common plant names
const hindiNames = {
  "Holy Basil": "पवित्र तुलसी",
  Tulsi: "तुलसी",
  "Sacred Basil": "पवित्र तुलसी",
  Ginger: "अदरक",
  Adrak: "अदरक",
  Ashwagandha: "अश्वगंधा",
  "Indian Ginseng": "भारतीय जिनसेंग",
  "Winter Cherry": "विंटर चेरी",
  Aloe: "एलोवेरा",
  Ghritkumari: "घृतकुमारी",
  "Indian Gooseberry": "आंवला",
  Amla: "आंवला",
  "Gotu Kola": "गोटू कोला",
  "Asiatic Pennywort": "एशियाई पेनीवॉर्ट",
  "Indian Pennywort": "भारतीय पेनीवॉर्ट",
  Bibhitaki: "बहेड़ा",
  Baheda: "बहेड़ा",
  "Beleric Myrobalan": "बहेड़ा",
  "Bastard Myrobalan": "बहेड़ा",
  "Wild Turmeric": "जंगली हल्दी",
  "Jangli Haldi": "जंगली हल्दी",
  Neem: "नीम",
  "Indian Lilac": "भारतीय बकायन",
  Peppermint: "पुदीना",
  Mint: "पुदीना",
  Lavender: "लैवेंडर",
  "English Lavender": "अंग्रेजी लैवेंडर",
  Rosemary: "रोज़मेरी",
  Sage: "सेज",
  "Common Sage": "सामान्य सेज",
  Thyme: "अजवायन के फूल",
  "Common Thyme": "सामान्य अजवायन",
  Garlic: "लहसुन",
  Echinacea: "एकिनेसिया",
  "Purple Coneflower": "बैंगनी कोनफ्लावर",
  Calendula: "गेंदा",
  Marigold: "गेंदा",
  "St. John's Wort": "सेंट जॉन वॉर्ट",
  Dandelion: "सिंहपर्णी",
  Chamomile: "कैमोमाइल",
  "German Chamomile": "जर्मन कैमोमाइल",
  Spearmint: "पहाड़ी पुदीना",
  "Common Mint": "सामान्य पुदीना",
  Lemongrass: "नींबू घास",
  "Bitter Aloe": "कड़वा एलोवेरा",
  "Cape Aloe": "केप एलो",
  "Shampoo Ginger": "शैम्पू अदरक",
  "Bitter Ginger": "कड़वा अदरक",
  "Castor Bean": "अरंडी",
  "Castor Oil Plant": "अरंडी का पौधा",
  "Castor-oil-plant": "अरंडी का पौधा",
  Marshmallow: "खतमी",
  Valerian: "तगर",
  "Lemon Balm": "नींबू बाम",
  Ginkgo: "जिन्कगो",
  "Maidenhair Tree": "मेडनहेयर वृक्ष",
  Brahmi: "ब्राह्मी",
  "Water Hyssop": "जल ब्राह्मी",
  Shatavari: "शतावरी",
  "Wild Asparagus": "जंगली शतावरी",
  Giloy: "गिलोय",
  Guduchi: "गुडूची",
  Tinospora: "टिनोस्पोरा",
  Methi: "मेथी",
  Fenugreek: "मेथी",
  Haritaki: "हरड़",
  "Chebulic Myrobalan": "हरीतकी",
  Arjuna: "अर्जुन",
  "Arjun Tree": "अर्जुन वृक्ष",
  Ajwain: "अजवाइन",
  "Carom Seeds": "अजवाइन",
  Kalonji: "कलौंजी",
  "Black Cumin": "काला जीरा",
  Nigella: "कलौंजी",
  Manjistha: "मंजिष्ठा",
  "Indian Madder": "भारतीय मजीठ",
  Shankhapushpi: "शंखपुष्पी",
  Punarnava: "पुनर्नवा",
  "Spreading Hogweed": "पुनर्नवा",
  "Safed Musli": "सफेद मूसली",
  "White Musli": "सफेद मूसली",
  Chirata: "चिरायता",
  Chiretta: "चिरायता",
  Kutki: "कुटकी",
  Katuki: "कुटकी",
  Chitrak: "चित्रक",
  "Ceylon Leadwort": "चित्रक",
  Bhringraj: "भृंगराज",
  "False Daisy": "भृंगराज",
  Moringa: "सहजन",
  "Drumstick Tree": "सहजन",
  Nagkesar: "नागकेसर",
  Bael: "बेल",
  "Wood Apple": "बेल",
  Karela: "करेला",
  "Bitter Gourd": "करेला",
  Bala: "बला",
  "Country Mallow": "खरैटी",
  Guggul: "गुग्गुल",
  "Indian Bdellium": "गुग्गुल",
  Cinnamon: "दालचीनी",
  "True Cinnamon": "असली दालचीनी",
  Kapur: "कपूर",
  Camphor: "कपूर",
  Ardusi: "अडूसा",
  "Malabar Nut": "वासा",
  Vijaysar: "विजयसार",
  "Indian Kino": "विजयसार",
};

// Therapeutic properties in Hindi
const therapeuticHindi = {
  Adaptogenic: "अनुकूलनकारी",
  Antioxidant: "एंटीऑक्सीडेंट",
  "Anti-inflammatory": "सूजनरोधी",
  Immunomodulatory: "प्रतिरक्षा नियामक",
  "Anti-nausea": "मतली रोधी",
  "Digestive aid": "पाचन सहायक",
  "Anti-stress": "तनाव रोधी",
  "Immune booster": "प्रतिरक्षा वर्धक",
  Soothing: "शांतिदायक",
  Healing: "उपचारक",
  Moisturizing: "नमी प्रदान करने वाला",
  Expectorant: "कफ निस्सारक",
  Laxative: "रेचक",
  Astringent: "कसैला",
  Antimicrobial: "रोगाणुरोधी",
  "Cognitive enhancer": "संज्ञान वर्धक",
  "Wound healing": "घाव भरने वाला",
  "Anti-anxiety": "चिंता रोधी",
  Relaxant: "आरामदायक",
  Anxiolytic: "चिंतानाशक",
  Antiviral: "एंटीवायरल",
  Cardioprotective: "हृदय रक्षक",
  Antifungal: "ऐंटिफंगल",
  Detoxifying: "विषहरण",
  Cooling: "शीतल",
  Sedative: "शामक",
  "Sleep aid": "नींद सहायक",
  Antispasmodic: "ऐंठन रोधी",
  Calming: "शांत करने वाला",
  Antiseptic: "एंटीसेप्टिक",
  Rejuvenative: "कायाकल्प",
  Diuretic: "मूत्रवर्धक",
  "Skin soothing": "त्वचा शांतिदायक",
  "Hair care": "बालों की देखभाल",
  "Skin care": "त्वचा की देखभाल",
  "Circulatory stimulant": "रक्त संचार उत्तेजक",
  "Blood purifier": "रक्त शोधक",
  Hepatoprotective: "यकृत रक्षक",
  Neuroprotective: "तंत्रिका रक्षक",
  Analgesic: "दर्द निवारक",
  Antipyretic: "ज्वरनाशक",
  Antibacterial: "जीवाणुरोधी",
  "Anti-diabetic": "मधुमेह रोधी",
  "Anti-arthritic": "गठिया रोधी",
  "Anti-asthmatic": "दमा रोधी",
  Tonic: "टॉनिक",
  Aphrodisiac: "कामोत्तेजक",
  "Memory enhancer": "स्मृति वर्धक",
  "Nervine tonic": "स्नायु टॉनिक",
};

// Part used translations
const partUsedHindi = {
  Leaves: "पत्तियाँ",
  Rhizome: "प्रकंद",
  Roots: "जड़ें",
  "Leaves (Gel)": "पत्तियाँ (जेल)",
  Fruits: "फल",
  "Fruit (pericarp/pulp) and seed oil.": "फल (छिलका/गूदा) और बीज का तेल",
  "Leaves, Bark, Seeds": "पत्तियाँ, छाल, बीज",
  Flowers: "फूल",
  "Flowers, Leaves": "फूल, पत्तियाँ",
  "Leaves, Roots": "पत्तियाँ, जड़ें",
  Bulb: "कंद",
  "Roots, Flowers": "जड़ें, फूल",
  "Leaves(Gel Latex)": "पत्तियाँ (जेल लेटेक्स)",
  "Rhizome, Inflorescence": "प्रकंद, पुष्पक्रम",
  "Seeds (Oil)": "बीज (तेल)",
  "Roots, Leaves, Flowers": "जड़ें, पत्तियाँ, फूल",
  "Leaves, Seeds": "पत्तियाँ, बीज",
  Stem: "तना",
  Bark: "छाल",
  "Whole plant": "पूरा पौधा",
  Seeds: "बीज",
  "Aerial parts": "ऊपरी भाग",
  "Root bark": "जड़ की छाल",
  Heartwood: "अंतःकाष्ठ",
  "Gum resin": "गोंद राल",
  Fruit: "फल",
  Root: "जड़",
  Leaf: "पत्ती",
};

// Dosage forms in Hindi
const dosageFormsHindi = {
  Tea: "चाय",
  Capsules: "कैप्सूल",
  Tinctures: "टिंचर",
  "Essential oils": "आवश्यक तेल",
  Powder: "पाउडर",
  Extracts: "अर्क",
  Decoctions: "काढ़ा",
  Gel: "जेल",
  Juice: "रस",
  Creams: "क्रीम",
  Oil: "तेल",
  Tablets: "गोलियाँ",
  Infusions: "आसव",
  Paste: "लेप",
  Ointments: "मलहम",
  Latex: "लेटेक्स",
  Greens: "साग",
  Cloves: "लौंग",
  Decoction: "काढ़ा",
};

// Active compounds in Hindi (transliteration)
const compoundsHindi = {
  Eugenol: "यूजेनॉल",
  "Rosmarinic acid": "रोसमारिनिक एसिड",
  Luteolin: "ल्यूटोलिन",
  "Ursolic acid": "अर्सोलिक एसिड",
  Gingerol: "जिंजरोल",
  Shogaol: "शोगाओल",
  Zingiberene: "जिंजीबेरीन",
  Bisabolene: "बिसाबोलीन",
  Withanolides: "विथेनोलाइड्स",
  Alkaloids: "एल्कलॉइड्स",
  Saponins: "सैपोनिन",
  "Steroidal lactones": "स्टेरॉयडल लैक्टोन",
  Aloin: "एलोइन",
  "Aloe-emodin": "एलो-इमोडिन",
  Polysaccharides: "पॉलीसेकेराइड्स",
  "Vitamins A, C, E": "विटामिन A, C, E",
  "Vitamin C": "विटामिन सी",
  "Gallic acid": "गैलिक एसिड",
  "Ellagic acid": "एलाजिक एसिड",
  Flavonoids: "फ्लेवोनोइड्स",
  Asiaticoside: "एशियाटिकोसाइड",
  Madecassoside: "मेडेकासोसाइड",
  "Asiatic acid": "एशियाटिक एसिड",
  "Madecassic acid": "मेडेकासिक एसिड",
  Tannins: "टैनिन",
  "Beta-sitosterol": "बीटा-सिटोस्टेरॉल",
  "Ethyl gallate": "एथिल गैलेट",
  Curcuminoids: "करक्यूमिनोइड्स",
  Turmerones: "टर्मेरोन्स",
  Camphor: "कपूर",
  Cineole: "सिनेओल",
  Azadirachtin: "अजाडिरेक्टिन",
  Nimbin: "निंबिन",
  Nimbidin: "निंबिडिन",
  Quercetin: "क्वेरसेटिन",
  Menthol: "मेन्थॉल",
  Menthone: "मेन्थोन",
  Menthofuran: "मेन्थोफ्यूरान",
  Limonene: "लिमोनीन",
  Linalool: "लिनालूल",
  "Linalyl acetate": "लिनेलिल एसीटेट",
  "Carnosic acid": "कार्नोसिक एसिड",
  Thujone: "थुजोन",
  Thymol: "थाइमोल",
  Carvacrol: "कार्वाक्रोल",
  Allicin: "एलिसिन",
  "S-allyl cysteine": "एस-एलिल सिस्टीन",
  "Diallyl disulfide": "डाइएलिल डाइसल्फाइड",
  Alkamides: "अल्कामाइड्स",
  "Chicoric acid": "चिकोरिक एसिड",
  Carotenoids: "कैरोटीनॉयड्स",
  Triterpenes: "ट्राइटरपीन्स",
  Hypericin: "हाइपेरिसिन",
  Hyperforin: "हाइपरफोरिन",
  Taraxacin: "टैराक्सासिन",
  Inulin: "इनुलिन",
  "Sesquiterpene lactones": "सेस्क्विटर्पीन लैक्टोन",
  Apigenin: "एपिजेनिन",
  Bisabolol: "बिसाबोलोल",
  Chamazulene: "कैमाजुलीन",
  Carvone: "कार्वोन",
  Citral: "सिट्रल",
  Myrcene: "मायर्सीन",
  Geraniol: "जेरानियोल",
  Anthraquinones: "एंथ्राक्विनोन्स",
  Zerumbone: "जेरम्बोन",
  Terpenes: "टेरपेन्स",
  "Ricinoleic acid": "रिसिनोलेइक एसिड",
  Ricin: "रिसिन",
  "Linoleic acid": "लिनोलेइक एसिड",
  "Oleic acid": "ओलिक एसिड",
  Mucilage: "म्यूसिलेज",
  Pectin: "पेक्टिन",
  "Valerenic acid": "वेलेरेनिक एसिड",
  Valerenol: "वेलेरेनोल",
  "Isovaleric acid": "आइसोवेलेरिक एसिड",
  Terpenoids: "टेरपेनोइड्स",
  Ginkgolides: "गिंकगोलाइड्स",
  Bilobalide: "बिलोबालाइड",
  Bacosides: "बैकोसाइड्स",
  Brahmine: "ब्राह्मीन",
  Herpestine: "हर्पेस्टिन",
  "Shatavarin I-IV": "शतावरिन I-IV",
  Berberine: "बर्बेरिन",
  Tinosporin: "टिनोस्पोरिन",
  Trigonelline: "ट्रिगोनेलिन",
  Diosgenin: "डायोस्जेनिन",
  "Chebulic acid": "चेबुलिक एसिड",
  "Chebulagic acid": "चेबुलागिक एसिड",
  "Arjunolic acid": "अर्जुनोलिक एसिड",
  Thymoquinone: "थायमोक्विनोन",
  Alizarin: "एलिज़ारिन",
  Purpurin: "पर्पुरिन",
  Convolvine: "कन्वोल्वीन",
  Curculigoside: "कुर्कुलिगोसाइड",
  Amarogentin: "अमरोजेंटिन",
  Swertiamarin: "स्वर्टियामरिन",
  Picroside: "पिक्रोसाइड",
  Kutkoside: "कुटकोसाइड",
  Plumbagin: "प्लम्बैगिन",
  Wedelolactone: "वेडेलोलैक्टोन",
  Isoflavones: "आइसोफ्लेवोन्स",
  Pterostilbene: "टेरोस्टिलबीन",
  Vasicine: "वासिसिन",
  Vasicinone: "वासिसिनोन",
  Cinnamaldehyde: "सिनामाल्डिहाइड",
  Guggulsterones: "गुग्गुलस्टेरोन",
  Mesuaferrone: "मेसुआफेरोन",
  Marmelosin: "मार्मेलोसिन",
  Charantin: "चरैंटिन",
  Momordicin: "मोमोर्डिसिन",
  Ephedrine: "इफेड्रिन",
};

// Region translations
const regionHindi = {
  "Indian subcontinent": "भारतीय उपमहाद्वीप",
  "Southeast Asia": "दक्षिण पूर्व एशिया",
  "India, Middle East, and parts of Africa":
    "भारत, मध्य पूर्व और अफ्रीका के कुछ भाग",
  "Arabian Peninsula, but widely cultivated worldwide.":
    "अरब प्रायद्वीप, लेकिन विश्वव्यापी रूप से खेती की जाती है।",
  "India and Southeast Asia": "भारत और दक्षिण पूर्व एशिया",
  "Asia, particularly India, China, and Southeast Asia":
    "एशिया, विशेष रूप से भारत, चीन और दक्षिण पूर्व एशिया",
  "Indian subcontinent and Southeast Asia (India, Nepal, Sri Lanka, Malaysia, Indonesia).":
    "भारतीय उपमहाद्वीप और दक्षिण पूर्व एशिया (भारत, नेपाल, श्रीलंका, मलेशिया, इंडोनेशिया)।",
  "South Asia, particularly India and Southeast Asia":
    "दक्षिण एशिया, विशेष रूप से भारत और दक्षिण पूर्व एशिया",
  "Europe and the Middle East, now widely cultivated worldwide.":
    "यूरोप और मध्य पूर्व, अब विश्वव्यापी रूप से खेती की जाती है।",
  "Mediterranean region, now widely cultivated in temperate climates.":
    "भूमध्यसागरीय क्षेत्र, अब शीतोष्ण जलवायु में व्यापक रूप से खेती की जाती है।",
  "Central Asia, now widely cultivated worldwide.":
    "मध्य एशिया, अब विश्वव्यापी रूप से खेती की जाती है।",
  "North America, now widely cultivated worldwide.":
    "उत्तरी अमेरिका, अब विश्वव्यापी रूप से खेती की जाती है।",
  "Southern Europe, now widely cultivated worldwide.":
    "दक्षिणी यूरोप, अब विश्वव्यापी रूप से खेती की जाती है।",
  "Europe, now widely naturalized in temperate regions worldwide.":
    "यूरोप, अब विश्वव्यापी शीतोष्ण क्षेत्रों में प्राकृतिक।",
  "Europe and Asia, now widely naturalized in temperate regions worldwide.":
    "यूरोप और एशिया, अब विश्वव्यापी शीतोष्ण क्षेत्रों में प्राकृतिक।",
  "Europe and Western Asia, now widely naturalized in temperate regions worldwide.":
    "यूरोप और पश्चिमी एशिया, अब विश्वव्यापी शीतोष्ण क्षेत्रों में प्राकृतिक।",
  "South Asia, now widely cultivated in tropical and subtropical regions worldwide.":
    "दक्षिण एशिया, अब विश्वव्यापी उष्णकटिबंधीय और उपोष्णकटिबंधीय क्षेत्रों में खेती की जाती है।",
  "South Africa, particularly the Cape region.":
    "दक्षिण अफ्रीका, विशेष रूप से केप क्षेत्र।",
  "Southeast Asia, now widely naturalized in tropical regions worldwide.":
    "दक्षिण पूर्व एशिया, अब विश्वव्यापी उष्णकटिबंधीय क्षेत्रों में प्राकृतिक।",
  "Africa, now widely naturalized in tropical and subtropical regions worldwide.":
    "अफ्रीका, अब विश्वव्यापी उष्णकटिबंधीय और उपोष्णकटिबंधीय क्षेत्रों में प्राकृतिक।",
  "Europe, Western Asia, and North Africa, now widely cultivated in temperate regions worldwide.":
    "यूरोप, पश्चिमी एशिया और उत्तरी अफ्रीका, अब विश्वव्यापी शीतोष्ण क्षेत्रों में खेती की जाती है।",
  "Europe and Asia, now widely cultivated in temperate regions worldwide.":
    "यूरोप और एशिया, अब विश्वव्यापी शीतोष्ण क्षेत्रों में खेती की जाती है।",
  "China, now widely cultivated worldwide.":
    "चीन, अब विश्वव्यापी रूप से खेती की जाती है।",
  "India, Southeast Asia, and Australia, now cultivated worldwide.":
    "भारत, दक्षिण पूर्व एशिया और ऑस्ट्रेलिया, अब विश्वव्यापी रूप से खेती की जाती है।",
  "India, Sri Lanka, and Nepal, now cultivated in other tropical and subtropical regions.":
    "भारत, श्रीलंका और नेपाल, अब अन्य उष्णकटिबंधीय और उपोष्णकटिबंधीय क्षेत्रों में खेती की जाती है।",
  India: "भारत",
  Himalayas: "हिमालय",
  "Tropical Africa and Asia": "उष्णकटिबंधीय अफ्रीका और एशिया",
  "Sri Lanka": "श्रीलंका",
  "Western Ghats of India": "भारत के पश्चिमी घाट",
};

// Climate translations
function translateClimate(text) {
  if (!text) return "";
  return text
    .replace(/Warm/gi, "गर्म")
    .replace(/tropical/gi, "उष्णकटिबंधीय")
    .replace(/subtropical/gi, "उपोष्णकटिबंधीय")
    .replace(/climates/gi, "जलवायु")
    .replace(/climate/gi, "जलवायु")
    .replace(/Temperate/gi, "शीतोष्ण")
    .replace(/arid/gi, "शुष्क")
    .replace(/semi-arid/gi, "अर्ध-शुष्क")
    .replace(/humid/gi, "नम")
    .replace(/humidity/gi, "आर्द्रता")
    .replace(/moist/gi, "नम")
    .replace(/dry/gi, "शुष्क")
    .replace(/with high/gi, "उच्च के साथ")
    .replace(/with well-drained soil/gi, "अच्छी जल निकासी वाली मिट्टी के साथ")
    .replace(/and/gi, "और");
}

// Soil translations
function translateSoil(text) {
  if (!text) return "";
  return text
    .replace(/Well-drained/gi, "अच्छी जल निकासी वाली")
    .replace(/well-drained/gi, "अच्छी जल निकासी वाली")
    .replace(/fertile soil/gi, "उपजाऊ मिट्टी")
    .replace(/organic matter/gi, "जैविक पदार्थ")
    .replace(/sandy/gi, "रेतीली")
    .replace(/loamy/gi, "दोमट")
    .replace(/Loamy/gi, "दोमट")
    .replace(/soil/gi, "मिट्टी")
    .replace(/rich in/gi, "से भरपूर")
    .replace(/gravelly/gi, "बजरी वाली")
    .replace(/rocky/gi, "पथरीली")
    .replace(/deep/gi, "गहरी")
    .replace(/Does not tolerate waterlogging/gi, "जलभराव सहन नहीं करती");
}

// Sunlight translations
function translateSunlight(text) {
  if (!text) return "";
  return text
    .replace(/Full sun/gi, "पूर्ण धूप")
    .replace(/partial shade/gi, "आंशिक छाया")
    .replace(/full shade/gi, "पूर्ण छाया")
    .replace(/Partial/gi, "आंशिक")
    .replace(/to/gi, "से");
}

// Size translations
function translateSize(text) {
  if (!text) return "";
  return text
    .replace(/Typically grows up to/gi, "आमतौर पर")
    .replace(/Grows up to/gi, "")
    .replace(/in height/gi, "ऊंचाई तक बढ़ता है")
    .replace(/A large tree, typically reaching/gi, "एक बड़ा वृक्ष, आमतौर पर")
    .replace(/meters/gi, "मीटर")
    .replace(/meter/gi, "मीटर")
    .replace(/feet/gi, "फीट")
    .replace(/cm/gi, "सेमी");
}

// AYUSH application translations
function translateAyush(text) {
  if (!text) return "";
  return text
    .replace(/Used for/gi, "के लिए प्रयोग किया जाता है")
    .replace(/Used to treat/gi, "के उपचार के लिए प्रयोग किया जाता है")
    .replace(/respiratory disorders/gi, "श्वसन विकार")
    .replace(/respiratory issues/gi, "श्वसन समस्याएं")
    .replace(/respiratory problems/gi, "श्वसन समस्याएं")
    .replace(/respiratory health/gi, "श्वसन स्वास्थ्य")
    .replace(/stress/gi, "तनाव")
    .replace(/boosting immunity/gi, "प्रतिरक्षा बढ़ाना")
    .replace(/immunity/gi, "प्रतिरक्षा")
    .replace(/digestive issues/gi, "पाचन समस्याएं")
    .replace(/digestive disorders/gi, "पाचन विकार")
    .replace(/digestive problems/gi, "पाचन समस्याएं")
    .replace(/digestive health/gi, "पाचन स्वास्थ्य")
    .replace(/nausea/gi, "मतली")
    .replace(/colds/gi, "सर्दी-जुकाम")
    .replace(/fever/gi, "बुखार")
    .replace(/coughs/gi, "खांसी")
    .replace(/cough/gi, "खांसी")
    .replace(/skin conditions/gi, "त्वचा की स्थिति")
    .replace(/skin disorders/gi, "त्वचा विकार")
    .replace(/skin health/gi, "त्वचा स्वास्थ्य")
    .replace(/skin care/gi, "त्वचा की देखभाल")
    .replace(/wound healing/gi, "घाव भरना")
    .replace(/burns/gi, "जलन")
    .replace(/constipation/gi, "कब्ज")
    .replace(/memory/gi, "स्मृति")
    .replace(/anxiety/gi, "चिंता")
    .replace(/brain function/gi, "मस्तिष्क कार्य")
    .replace(/cognitive function/gi, "संज्ञानात्मक कार्य")
    .replace(/circulation/gi, "रक्त संचार")
    .replace(/eye disorders/gi, "नेत्र विकार")
    .replace(/liver health/gi, "यकृत स्वास्थ्य")
    .replace(/liver conditions/gi, "यकृत की स्थिति")
    .replace(/detoxification/gi, "विषहरण")
    .replace(/insomnia/gi, "अनिद्रा")
    .replace(/headaches/gi, "सिरदर्द")
    .replace(/indigestion/gi, "अपच")
    .replace(/pain/gi, "दर्द")
    .replace(/infections/gi, "संक्रमण")
    .replace(/blood purifier/gi, "रक्त शोधक")
    .replace(/inflammation/gi, "सूजन")
    .replace(/asthma/gi, "दमा")
    .replace(/cardiovascular health/gi, "हृदय स्वास्थ्य")
    .replace(/heart health/gi, "हृदय स्वास्थ्य")
    .replace(/female reproductive health/gi, "महिला प्रजनन स्वास्थ्य")
    .replace(/reproductive health/gi, "प्रजनन स्वास्थ्य")
    .replace(/hormonal balance/gi, "हार्मोनल संतुलन")
    .replace(/diabetes/gi, "मधुमेह")
    .replace(/blood sugar/gi, "रक्त शर्करा")
    .replace(/hair growth/gi, "बालों का विकास")
    .replace(/hair health/gi, "बालों का स्वास्थ्य")
    .replace(/joint pain/gi, "जोड़ों का दर्द")
    .replace(/fatigue/gi, "थकान")
    .replace(/improving/gi, "में सुधार")
    .replace(/treating/gi, "का उपचार")
    .replace(/reducing/gi, "कम करना")
    .replace(/promoting/gi, "बढ़ावा देना")
    .replace(/enhancing/gi, "बढ़ाना")
    .replace(/and/gi, "और")
    .replace(/as a/gi, "के रूप में")
    .replace(/rejuvenative tonic/gi, "कायाकल्प टॉनिक")
    .replace(/general tonic/gi, "सामान्य टॉनिक")
    .replace(/overall health/gi, "समग्र स्वास्थ्य")
    .replace(/vitality/gi, "जीवन शक्ति")
    .replace(/energy/gi, "ऊर्जा")
    .replace(/strength/gi, "शक्ति");
}

// Health benefits translations
function translateHealthBenefit(text) {
  if (!text) return "";
  return text
    .replace(/Helps in/gi, "में मदद करता है")
    .replace(/Promotes/gi, "बढ़ावा देता है")
    .replace(/Supports/gi, "समर्थन करता है")
    .replace(/Acts as/gi, "के रूप में कार्य करता है")
    .replace(/Reduces/gi, "कम करता है")
    .replace(/Boosts/gi, "बढ़ाता है")
    .replace(/Enhances/gi, "बढ़ाता है")
    .replace(/Provides/gi, "प्रदान करता है")
    .replace(/stress relief/gi, "तनाव से राहत")
    .replace(/immune function/gi, "प्रतिरक्षा कार्य")
    .replace(/respiratory health/gi, "श्वसन स्वास्थ्य")
    .replace(/digestive health/gi, "पाचन स्वास्थ्य")
    .replace(/skin health/gi, "त्वचा स्वास्थ्य")
    .replace(/wound healing/gi, "घाव भरना")
    .replace(/inflammation/gi, "सूजन")
    .replace(/cognitive function/gi, "संज्ञानात्मक कार्य")
    .replace(/memory/gi, "स्मृति")
    .replace(/anxiety/gi, "चिंता")
    .replace(/sleep/gi, "नींद")
    .replace(/circulation/gi, "रक्त संचार")
    .replace(/detoxification/gi, "विषहरण")
    .replace(/liver health/gi, "यकृत स्वास्थ्य")
    .replace(/nausea/gi, "मतली")
    .replace(/vomiting/gi, "उल्टी")
    .replace(/infections/gi, "संक्रमण")
    .replace(/antioxidant/gi, "एंटीऑक्सीडेंट")
    .replace(/anti-inflammatory/gi, "सूजनरोधी")
    .replace(/antimicrobial/gi, "रोगाणुरोधी")
    .replace(/antiviral/gi, "एंटीवायरल")
    .replace(/natural/gi, "प्राकृतिक")
    .replace(/and/gi, "और")
    .replace(/combats/gi, "से लड़ता है")
    .replace(/fights/gi, "से लड़ता है")
    .replace(/relieves/gi, "से राहत देता है")
    .replace(/soothes/gi, "शांत करता है")
    .replace(/soothing/gi, "शांतिदायक")
    .replace(/healing/gi, "उपचार")
    .replace(/benefits/gi, "लाभ");
}

function translatePlant(plant) {
  const hp = { ...plant };

  // Translate common names
  if (hp.common_names && Array.isArray(hp.common_names)) {
    hp.common_names = hp.common_names.map((name) => hindiNames[name] || name);
  }

  // Keep scientific name, family, genus as is (scientific terms)

  // Translate description.size
  if (hp.description?.size) {
    hp.description.size = translateSize(hp.description.size);
  }

  // Translate habitat_distribution
  if (hp.habitat_distribution) {
    hp.habitat_distribution.native_region =
      regionHindi[hp.habitat_distribution.native_region] ||
      hp.habitat_distribution.native_region;
    hp.habitat_distribution.preferred_climate = translateClimate(
      hp.habitat_distribution.preferred_climate
    );
    hp.habitat_distribution.soil_requirements = translateSoil(
      hp.habitat_distribution.soil_requirements
    );
    hp.habitat_distribution.sunlight_needs = translateSunlight(
      hp.habitat_distribution.sunlight_needs
    );
  }

  // Translate medicinal_uses
  if (hp.medicinal_uses) {
    // Therapeutic properties
    if (hp.medicinal_uses.therapeutic_properties) {
      hp.medicinal_uses.therapeutic_properties =
        hp.medicinal_uses.therapeutic_properties.map(
          (prop) => therapeuticHindi[prop] || prop
        );
    }

    // Part used
    if (hp.medicinal_uses.part_used) {
      hp.medicinal_uses.part_used =
        partUsedHindi[hp.medicinal_uses.part_used] ||
        hp.medicinal_uses.part_used;
    }

    // AYUSH applications
    if (hp.medicinal_uses.applications_in_ayush) {
      hp.medicinal_uses.applications_in_ayush.ayurveda = translateAyush(
        hp.medicinal_uses.applications_in_ayush.ayurveda
      );
      hp.medicinal_uses.applications_in_ayush.unani = translateAyush(
        hp.medicinal_uses.applications_in_ayush.unani
      );
      hp.medicinal_uses.applications_in_ayush.siddha = translateAyush(
        hp.medicinal_uses.applications_in_ayush.siddha
      );
    }
  }

  // Translate phytochemistry
  if (hp.phytochemistry) {
    // Active compounds
    if (hp.phytochemistry.active_compounds) {
      hp.phytochemistry.active_compounds =
        hp.phytochemistry.active_compounds.map(
          (compound) => compoundsHindi[compound] || compound
        );
    }

    // Health benefits
    if (hp.phytochemistry.health_benefits) {
      hp.phytochemistry.health_benefits = hp.phytochemistry.health_benefits.map(
        (benefit) => translateHealthBenefit(benefit)
      );
    }

    // Dosage forms
    if (hp.phytochemistry.dosage_forms) {
      hp.phytochemistry.dosage_forms = hp.phytochemistry.dosage_forms.map(
        (form) => dosageFormsHindi[form] || form
      );
    }
  }

  return hp;
}

try {
  const raw = fs.readFileSync(inputPath, "utf8");
  const data = JSON.parse(raw);

  if (!Array.isArray(data.plants)) {
    console.error("Unexpected format: plants is not an array");
    process.exit(1);
  }

  const hindiData = {
    plants: data.plants.map(translatePlant),
  };

  fs.writeFileSync(
    outputPath,
    JSON.stringify(hindiData, null, 2) + "\n",
    "utf8"
  );
  console.log("hindi_plant.json created successfully.");
  console.log(`Translated ${hindiData.plants.length} plants.`);
} catch (err) {
  console.error("Error creating hindi_plant.json:", err);
  process.exit(1);
}
