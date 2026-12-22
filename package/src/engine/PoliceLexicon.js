/**
 * PoliceLexicon.js
 * Domain-specific law enforcement lexicon and phonetic normalizer for CCTNS / CRA 2.0.
 * Implements:
 * 1. BNS (Bharatiya Nyaya Sanhita) & IPC Section number phonetic normalization
 * 2. CCTNS Legal & Administrative Vocabulary phonetic corrections (साकिन, मजरूब, जप्ती पत्रक, चालान, etc.)
 * 3. Complete Chhattisgarh 33 Districts & Police Ranges Phonetic Mapper
 * 4. Deterministic Levenshtein Distance & Fuzzy Phonetic Matcher
 */

// -------------------------------------------------------------------
// 1. Chhattisgarh 33 Districts & Police Ranges
// -------------------------------------------------------------------
export const CG_DISTRICTS = [
  {
    canonical: 'रायपुर',
    english: 'Raipur',
    aliases: [
      'raipur', 'raypur', 'raepur', 'taypur', 'taipur', 'tai pur', 'tay pur',
      'raepoor', 'raypoor', 'raipoor', 'reypur', 'ryepur', 'raapur', 'rae pur',
      'ray pur', 'rai pur', 'rypur', 'raipur city', 'raipur dist', 'रायपुर', 'राय पुर'
    ]
  },
  {
    canonical: 'बिलासपुर',
    english: 'Bilaspur',
    aliases: [
      'bilaspur', 'bilaaspur', 'vilaspur', 'bilas pur', 'bilaas pur', 'blaspur',
      'bilaspore', 'बिलासपुर', 'बिलास पुर'
    ]
  },
  {
    canonical: 'दुर्ग',
    english: 'Durg',
    aliases: [
      'durg', 'doorg', 'dhurg', 'durga', 'darg', 'dark', 'bhilai', 'durg bhilai',
      'दुर्ग', 'दूर्ग', 'भिलाई'
    ]
  },
  {
    canonical: 'राजनांदगांव',
    english: 'Rajnandgaon',
    aliases: [
      'rajnandgaon', 'rajnandgao', 'raj nand gaon', 'rajnand gao', 'raj nangaon',
      'rajnand town', 'राजनांदगांव', 'राजनांदगाँव'
    ]
  },
  {
    canonical: 'कबीरधाम',
    english: 'Kabirdham',
    aliases: [
      'kabirdham', 'kabeerdham', 'kabeerdam', 'kabirdam', 'kawardha', 'kavardha',
      'kwardha', 'कबीरधाम', 'कवर्धा'
    ]
  },
  {
    canonical: 'बेमेतरा',
    english: 'Bemetara',
    aliases: ['bemetara', 'bemetra', 'bemetaraa', 'vemetara', 'vemetra', 'बेमेतरा']
  },
  {
    canonical: 'बालोद',
    english: 'Balod',
    aliases: ['balod', 'baalod', 'balodh', 'ballod', 'बालोद']
  },
  {
    canonical: 'बलौदाबाजार',
    english: 'Balodabazar-Bhatapara',
    aliases: [
      'balodabazar', 'baloda bazar', 'baloda bzr', 'balodabazaar', 'bhatapara',
      'bhata para', 'बलौदाबाजार', 'भाटापारा'
    ]
  },
  {
    canonical: 'धमतरी',
    english: 'Dhamtari',
    aliases: ['dhamtari', 'dhamtri', 'dhamtary', 'dham tari', 'धमतरी']
  },
  {
    canonical: 'महासमुंद',
    english: 'Mahasamund',
    aliases: ['mahasamund', 'maha samund', 'mahasamundh', 'mahasamand', 'महासमुंद']
  },
  {
    canonical: 'गरियाबंद',
    english: 'Gariaband',
    aliases: ['gariaband', 'gariyaband', 'gariya band', 'गरियाबंद']
  },
  {
    canonical: 'जांजगीर-चांपा',
    english: 'Janjgir-Champa',
    aliases: [
      'janjgir', 'janjgeer', 'zanzgir', 'champa', 'chaampa', 'janjgir champa',
      'जांजगीर', 'चांपा', 'जांजगीर-चांपा'
    ]
  },
  {
    canonical: 'सक्ती',
    english: 'Sakti',
    aliases: ['sakti', 'shakti', 'shakthi', 'suckti', 'सक्ती', 'शक्ति']
  },
  {
    canonical: 'कोरबा',
    english: 'Korba',
    aliases: ['korba', 'kobra', 'gorba', 'korva', 'kor ba', 'कोरबा']
  },
  {
    canonical: 'रायगढ़',
    english: 'Raigarh',
    aliases: ['raigarh', 'raygarh', 'raigadh', 'rygarh', 'raigar', 'रायगढ़']
  },
  {
    canonical: 'मुंगेली',
    english: 'Mungeli',
    aliases: ['mungeli', 'mungli', 'munglee', 'मुंगेली']
  },
  {
    canonical: 'गौरेला-पेंड्रा-मरवाही',
    english: 'Gaurela-Pendra-Marwahi',
    aliases: [
      'gpm', 'gaurela', 'gorela', 'pendra', 'marwahi', 'gaurela pendra',
      'pendra marwahi', 'गौरेला', 'पेंड्रा', 'मरवाही', 'गौरेला-पेंड्रा-मरवाही'
    ]
  },
  {
    canonical: 'सरगुजा',
    english: 'Surguja',
    aliases: ['surguja', 'sarguja', 'sirguja', 'ambikapur', 'ambika pur', 'ambikapoor', 'सरगुजा', 'अंबिकापुर']
  },
  {
    canonical: 'सूरजपुर',
    english: 'Surajpur',
    aliases: ['surajpur', 'soorajpur', 'suraj pur', 'सूरजपुर']
  },
  {
    canonical: 'बलरामपुर',
    english: 'Balrampur',
    aliases: ['balrampur', 'balram pur', 'balrampoor', 'ramanujganj', 'बलरामपुर', 'रामानुजगंज']
  },
  {
    canonical: 'कोरिया',
    english: 'Korea',
    aliases: ['korea', 'koriya', 'baikunthpur', 'ko riya', 'कोरिया', 'बैकुंठपुर']
  },
  {
    canonical: 'मनेंद्रगढ़-चिरमिरी-भरतपुर',
    english: 'Manendragarh-Chirmiri-Bharatpur',
    aliases: [
      'mcb', 'manendragarh', 'manendra garh', 'chirmiri', 'bharatpur',
      'मनेंद्रगढ़', 'चिरमिरी', 'भरतपुर', 'मनेंद्रगढ़-चिरमिरी-भरतपुर'
    ]
  },
  {
    canonical: 'जशपुर',
    english: 'Jashpur',
    aliases: ['jashpur', 'jashpurnagar', 'jashpoor', 'जशपुर']
  },
  {
    canonical: 'बस्तर',
    english: 'Bastar',
    aliases: ['bastar', 'baster', 'jagdalpur', 'jagdal pur', 'jugdalpur', 'बस्तर', 'जगदलपुर']
  },
  {
    canonical: 'दंतेवाड़ा',
    english: 'Dantewada',
    aliases: ['dantewada', 'dantewara', 'dantevada', 'south bastar', 'दंतेवाड़ा']
  },
  {
    canonical: 'उत्तर बस्तर कांकेर',
    english: 'Kanker',
    aliases: ['kanker', 'kankar', 'uttar bastar', 'north bastar', 'कांकेर', 'उत्तर बस्तर कांकेर']
  },
  {
    canonical: 'कोंडागांव',
    english: 'Kondagaon',
    aliases: ['kondagaon', 'konda gaon', 'kondagao', 'कोंडागांव']
  },
  {
    canonical: 'नारायणपुर',
    english: 'Narayanpur',
    aliases: ['narayanpur', 'narayan pur', 'narainpur', 'नारायणपुर']
  },
  {
    canonical: 'सुकमा',
    english: 'Sukma',
    aliases: ['sukma', 'shukma', 'sukhmna', 'सुकमा']
  },
  {
    canonical: 'बीजापुर',
    english: 'Bijapur',
    aliases: ['bijapur', 'bija pur', 'veejapur', 'beejapur', 'बीजापुर']
  },
  {
    canonical: 'मोहला-मानपुर-अंबागढ़ चौकी',
    english: 'Mohla-Manpur-Ambagarh Chowki',
    aliases: [
      'mohla', 'manpur', 'ambagarh chowki', 'mma', 'mohola',
      'मोहला-मानपुर', 'अंबागढ़ चौकी', 'मोहला-मानपुर-अंबागढ़ चौकी'
    ]
  },
  {
    canonical: 'खैरागढ़-छुईखदान-गंडई',
    english: 'Khairagarh-Chhuikhadan-Gandai',
    aliases: [
      'khairagarh', 'chhuikhadan', 'gandai', 'kcg', 'khaira garh',
      'खैरागढ़', 'छुईखदान', 'गंडई', 'खैरागढ़-छुईखदान-गंडई'
    ]
  },
  {
    canonical: 'सारंगढ़-बिलाईगढ़',
    english: 'Sarangarh-Bilaigarh',
    aliases: ['sarangarh', 'bilaigarh', 'sarangadh', 'bilaigadh', 'सारंगढ़', 'बिलाईगढ़', 'सारंगढ़-बिलाईगढ़']
  }
];

// -------------------------------------------------------------------
// 1.1 Police Ranks & Designations
// -------------------------------------------------------------------
export const POLICE_RANKS = [
  { canonical: 'DGP', english: 'DGP', hindi: 'पुलिस महानिदेशक (DGP)', aliases: ['dgp', 'dg police', 'director general of police', 'डीजीपी'] },
  { canonical: 'ADGP', english: 'ADGP', hindi: 'अतिरिक्त पुलिस महानिदेशक (ADGP)', aliases: ['adgp', 'adg', 'additional dg', 'एडीजीपी'] },
  { canonical: 'IG', english: 'IG', hindi: 'पुलिस महानिरीक्षक (IG)', aliases: ['ig', 'igp', 'inspector general', 'range ig', 'आईजी'] },
  { canonical: 'DIG', english: 'DIG', hindi: 'पुलिस उप महानिरीक्षक (DIG)', aliases: ['dig', 'deputy ig', 'डीआईजी'] },
  { canonical: 'SSP', english: 'SSP', hindi: 'वरिष्ठ पुलिस अधीक्षक (SSP)', aliases: ['ssp', 'senior sp', 'एसएसपी'] },
  { canonical: 'SP', english: 'SP', hindi: 'पुलिस अधीक्षक (SP)', aliases: ['sp', 'superintendent of police', 'kaptan', 'कप्तान', 'एसपी'] },
  { canonical: 'ASP', english: 'ASP', hindi: 'अतिरिक्त पुलिस अधीक्षक (ASP)', aliases: ['asp', 'additional sp', 'addl sp', 'एएसपी'] },
  { canonical: 'DSP', english: 'DSP', hindi: 'उप पुलिस अधीक्षक (DSP)', aliases: ['dsp', 'sdop', 'sdpo', 'deputy sp', 'डीएसपी', 'एसडीओपी'] },
  { canonical: 'TI / SHO', english: 'TI / SHO', hindi: 'थाना प्रभारी (TI)', aliases: ['ti', 'sho', 'thana incharge', 'thana prabhari', 'थाना प्रभारी', 'थाना इंचार्ज', 'टीआई'] },
  { canonical: 'Sub Inspector', english: 'Sub Inspector', hindi: 'उपनिरीक्षक (SI)', aliases: ['si', 'sub inspector', 'daroga', 'दरोगा', 'उपनिरीक्षक', 'एसआई'] },
  { canonical: 'ASI', english: 'ASI', hindi: 'सहायक उपनिरीक्षक (ASI)', aliases: ['asi', 'assistant sub inspector', 'sahayak upnirikshak', 'एएसआई'] },
  { canonical: 'Head Constable', english: 'Head Constable', hindi: 'प्रधान आरक्षक (HC)', aliases: ['head constable', 'hc', 'pradhan aarakshak', 'प्रधान आरक्षक', 'हवलदार', 'havaldar'] },
  { canonical: 'Constable', english: 'Constable', hindi: 'आरक्षक (Constable)', aliases: ['constable', 'ct', 'aarakshak', 'आरक्षक', 'सिपाही', 'sipahi'] },
  { canonical: 'IO', english: 'IO', hindi: 'विवेचक / जांच अधिकारी (IO)', aliases: ['io', 'investigating officer', 'vivechak', 'vibecheak', 'जांच अधिकारी', 'विवेचक', 'आईओ'] }
];

// -------------------------------------------------------------------
// 2. Police Legal & CCTNS Vocabulary Normalization
// -------------------------------------------------------------------
export const POLICE_VOCABULARY = [
  {
    canonical: 'साकिन',
    aliases: ['sakin', 'saakin', 'sa kin', 'sa keem', 'saakeen', 'साकीन']
  },
  {
    canonical: 'मजरूब',
    aliases: ['majroob', 'majrub', 'mazroob', 'mazrub', 'मजरुब']
  },
  {
    canonical: 'जप्ती पत्रक',
    aliases: ['zapti patrak', 'jabti patrak', 'zapti', 'jabti', 'जब्ती पत्रक', 'जप्ती']
  },
  {
    canonical: 'चालान',
    aliases: ['chalan', 'challan', 'chalaan']
  },
  {
    canonical: 'रोजनामचा',
    aliases: ['rojnamcha', 'roznamcha', 'roj namcha', 'roz namcha', 'रोज़नामचा']
  },
  {
    canonical: 'कायमी',
    aliases: ['kayami', 'kaymi', 'kaaymi']
  },
  {
    canonical: 'मर्ग',
    aliases: ['marg', 'murg intimation', 'murg']
  },
  {
    canonical: 'सुपुर्दनामा',
    aliases: ['supurdnama', 'supurd nama', 'supurd naama']
  },
  {
    canonical: 'दस्ती',
    aliases: ['dasti', 'dastee']
  },
  {
    canonical: 'घटनास्थल',
    aliases: ['ghatnasthal', 'ghatna sthal', 'ghatnashthal', 'mauka-e-wardat']
  },
  {
    canonical: 'आरोपी',
    aliases: ['aaropi', 'aropi', 'aaropee', 'अभियुक्त']
  },
  {
    canonical: 'प्रार्थी',
    aliases: ['prarthi', 'praarthi', 'fariyadi', 'fariyaadi', 'फरियादी']
  },
  {
    canonical: 'गिरफ्तारी पंचनामा',
    aliases: ['giraftari panchnama', 'arrest panchanama', 'giraftaari panchnama']
  },
  {
    canonical: 'सुराग रसी',
    aliases: ['surag rasani', 'surag rasi', 'suraag rasee']
  },
  {
    canonical: 'केस डायरी',
    aliases: ['case diary', 'case dairy', 'cd parcha', 'केस डायरी पर्चा']
  }
];

// Spoken numbers in Hindi for BNS / IPC section conversion
const SPOKEN_HINDI_SECTIONS = {
  'teen sau do': '302',
  'teen sau teen': '303',
  'teen sau char': '304',
  'teen sau saat': '307',
  'teen sau chhah': '306',
  'teen sau chauranve': '394',
  'teen sau baayanve': '392',
  'teen sau pachyaanve': '395',
  'teen sau chhiyattar': '376',
  'char sau bees': '420',
  'char sau atharah': '418',
  'char sau unnees': '419',
  'chautis': '34',
  'chautees': '34',
  'ek sau teen': '103',
  'ek sau char': '104',
  'ek sau gyarah': '111',
  'teen sau gyarah': '311'
};

export class PoliceLexicon {
  /**
   * Calculates Levenshtein edit distance between two strings.
   * @param {string} a
   * @param {string} b
   * @returns {number}
   */
  static levenshteinDistance(a = '', b = '') {
    const s1 = a.toLowerCase();
    const s2 = b.toLowerCase();
    const m = s1.length;
    const n = s2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (s1[i - 1] === s2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }

    return dp[m][n];
  }

  /**
   * Calculates normalized string similarity ratio (0.0 to 1.0).
   * @param {string} a
   * @param {string} b
   * @returns {number}
   */
  static similarity(a = '', b = '') {
    if (!a && !b) return 1.0;
    if (!a || !b) return 0.0;
    const distance = PoliceLexicon.levenshteinDistance(a, b);
    const maxLen = Math.max(a.length, b.length);
    if (maxLen === 0) return 1.0;
    return 1 - distance / maxLen;
  }

  /**
   * Normalizes BNS / IPC section phrases in speech.
   * Converts:
   * - "the far 302" -> "धारा 302"
   * - "dafa 302" -> "धारा 302"
   * - "section 302" -> "धारा 302"
   * - "dafa teen sau do" -> "धारा 302"
   * - "section 103 bns" -> "धारा 103 (BNS)"
   * @param {string} text
   * @returns {string}
   */
  static normalizeSections(text = '') {
    if (!text || typeof text !== 'string') return '';
    let result = text;

    // Convert spoken Hindi section numbers first
    for (const [spoken, digits] of Object.entries(SPOKEN_HINDI_SECTIONS)) {
      const reg = new RegExp(`\\b(?:dafa|dhara|section|the far|दफा|धारा)\\s+${spoken}\\b`, 'gi');
      result = result.replace(reg, `धारा ${digits}`);
    }

    // Convert BNS explicit sections: "dhara 103 bns" -> "धारा 103 (BNS)"
    result = result.replace(
      /\b(?:dafa|dhara|section|the far|दफा|धारा)\s+(\d{1,4}[a-z]?)\s+(?:bns|बीएनएस)\b/gi,
      'धारा $1 (BNS)'
    );

    // Convert general section references: "dafa 302", "the far 302", "dara 302" -> "धारा 302"
    result = result.replace(
      /\b(?:dafa|the far|dara|dhara|section|दफा|दफ़ा|दफा नंबर)\s+(\d{1,4}[a-z]?)\b/gi,
      'धारा $1'
    );

    // Convert BNS standalone: "bns 103" -> "धारा 103 (BNS)"
    result = result.replace(/\b(?:bns|बीएनएस)\s+(\d{1,4}[a-z]?)\b/gi, 'धारा $1 (BNS)');

    // Convert compound section references with "by": ONLY when explicit section keyword is spoken
    // Never match generic numbers (e.g. "45 by 2025" or "120 by 24" must stay "45/2025", NEVER "धारा 45/2025")
    result = result.replace(
      /(?:^|\s)(?:dafa|the far|dara|dhara|section|दफा|दफ़ा|दफा नंबर|धारा)\s+(\d{1,4}[a-z]?)\s*(?:by|बाय|बाई|ki|की|ke|के|बटे|bata|\/)\s*(\d{1,4}[a-z]?)(?=$|\s|[.,])/gi,
      (match, p1, p2) => ' धारा ' + p1 + '/' + p2
    );

    // Auto-capitalize law codes and acts (IPC, BNS, BNSS, BSA, CRPC, CCTNS)
    result = result.replace(/\b(ipc|bns|bnss|bsa|crpc|cctns)\b/gi, (m) => m.toUpperCase());

    return result;
  }

  /**
   * Normalizes police ranks and abbreviations (DGP, SP, DSP, SHO, IO, etc.)
   * @param {string} text
   * @returns {string}
   */
  static normalizeRanks(text = '') {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/\b(fir|bns|ipc|bnss|bsa|crpc|cctns|cra|sho|dsp|sp|ssp|dgp|io|asi|hc|si)\b/gi, (m) => m.toUpperCase());
  }

  /**
   * Corrects police legal and administrative vocabulary.
   * @param {string} text
   * @returns {string}
   */
  static normalizePoliceVocabulary(text = '') {
    if (!text || typeof text !== 'string') return '';
    let result = PoliceLexicon.normalizeRanks(text);

    for (const item of POLICE_VOCABULARY) {
      for (const alias of item.aliases) {
        const regex = new RegExp(`\\b${alias}\\b`, 'gi');
        result = result.replace(regex, item.canonical);
      }
    }

    return result;
  }

  /**
   * Matches spoken district name against Chhattisgarh 33 Districts.
   * Supports exact alias matching, acoustic confusion matching, and fuzzy phonetic Levenshtein matching.
   * @param {string} text
   * @param {string} [language=''] Optional target language ('en', 'hi')
   * @returns {string} Normalized canonical district name or original text
   */
  static normalizeDistrict(text = '', language = '') {
    if (!text || typeof text !== 'string') return '';
    const clean = text.toLowerCase().trim().replace(/[.,!?;:]/g, '');

    // Default to Hindi canonical for backward compatibility with existing tests unless 'en' is requested
    const preferEnglish = language === 'en';
    const getOutput = (dist) => preferEnglish ? dist.english : dist.canonical;

    // 1. Exact alias match
    for (const dist of CG_DISTRICTS) {
      if (dist.canonical === clean || dist.english.toLowerCase() === clean) {
        return getOutput(dist);
      }
      for (const alias of dist.aliases) {
        if (clean === alias.toLowerCase()) {
          return getOutput(dist);
        }
      }
    }

    // 2. Substring match (when input text contains full district alias)
    for (const dist of CG_DISTRICTS) {
      for (const alias of dist.aliases) {
        if (alias.length >= 4 && clean.includes(alias.toLowerCase())) {
          return getOutput(dist);
        }
      }
    }

    // 3. Acoustic Distance & Levenshtein matching
    let bestMatch = null;
    let highestSim = 0;

    for (const dist of CG_DISTRICTS) {
      for (const alias of dist.aliases) {
        const aliasLower = alias.toLowerCase();
        const distVal = PoliceLexicon.levenshteinDistance(clean, aliasLower);
        const maxLen = Math.max(clean.length, aliasLower.length);
        const sim = 1 - distVal / maxLen;

        // Acoustic match rule:
        // - Single character edit distance (distance <= 1) on words of length >= 4 (e.g. taypur vs raipur, length 6, dist 1)
        // - Suffix match on -pur, -garh, -gaon, -bazar with distance <= 2
        const isAcousticClose =
          (distVal <= 1 && maxLen >= 4) ||
          (/(?:pur|garh|gaon|bazar|nagar|wada)$/i.test(clean) && /(?:pur|garh|gaon|bazar|nagar|wada)$/i.test(aliasLower) && distVal <= 2);

        if ((isAcousticClose || sim >= 0.80) && sim > highestSim) {
          highestSim = sim;
          bestMatch = dist;
        }
      }
    }

    if (bestMatch) {
      return getOutput(bestMatch);
    }

    return text.trim();
  }

  /**
   * Replaces acoustic slips and district distortions within freeform sentences.
   * e.g. "near taypur thana" -> "near Raipur thana"
   * @param {string} text
   * @param {string} [language='']
   * @returns {string}
   */
  static normalizeInSentence(text = '', language = '') {
    if (!text || typeof text !== 'string') return '';
    let result = text;

    for (const dist of CG_DISTRICTS) {
      const output = language === 'en' ? dist.english : dist.canonical;
      for (const alias of dist.aliases) {
        if (alias.toLowerCase() === dist.english.toLowerCase() || alias === dist.canonical) continue;
        if (alias.toLowerCase().includes('city') || alias.toLowerCase().includes('district') || alias.toLowerCase().includes('dist')) continue;
        if (alias.length >= 4) {
          const regex = new RegExp(`\\b${alias}\\b`, 'gi');
          result = result.replace(regex, output);
        }
      }
    }

    return result;
  }

  /**
   * Unified police domain normalizer facade.
   * @param {string} text
   * @param {string} [semanticType]
   * @param {object} [field]
   * @returns {string}
   */
  static normalize(text = '', semanticType = '', field = {}) {
    if (!text || typeof text !== 'string') return '';

    let processed = text;

    const activeLang = field?._engineLang || field?.language || '';

    // Check if field is district or jurisdiction
    const fieldIdentifier = `${field?.id || ''} ${field?.name || ''} ${field?.rawLabel || ''}`.toLowerCase();
    const isDistrictField =
      fieldIdentifier.includes('district') ||
      fieldIdentifier.includes('zila') ||
      fieldIdentifier.includes('zilla') ||
      fieldIdentifier.includes('ज़िला') ||
      fieldIdentifier.includes('जिला');

    if (isDistrictField) {
      processed = PoliceLexicon.normalizeDistrict(processed, activeLang);
      return processed;
    }

    // Preserve user's spoken words faithfully on freeform text, name, reason, court, IO, remarks, notes
    const isFreeformOrNameField =
      semanticType === 'PERSON_NAME' ||
      semanticType === 'FULL_NAME' ||
      semanticType === 'FIRST_NAME' ||
      semanticType === 'LAST_NAME' ||
      semanticType === 'ORGANIZATION' ||
      /(?:name|accused|court|judge|io|investigator|reason|remark|action|comment|desc|detail|notes|address|place|thana|ps)/i.test(fieldIdentifier);

    if (isFreeformOrNameField) {
      // Fix acoustic distortions in sentences (e.g. taypur -> Raipur) even in freeform/address
      processed = PoliceLexicon.normalizeInSentence(processed, activeLang);
      return processed;
    }

    // General police section and vocabulary normalization for legal / act / section fields
    processed = PoliceLexicon.normalizeSections(processed);
    processed = PoliceLexicon.normalizePoliceVocabulary(processed);
    processed = PoliceLexicon.normalizeInSentence(processed, activeLang);

    return processed;
  }
}

