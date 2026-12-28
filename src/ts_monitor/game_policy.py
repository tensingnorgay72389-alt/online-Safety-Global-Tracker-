"""High-recall game policy review cues. Never determines gambling liability or enactment."""
import re
import unicodedata

RANDOM = r'ganimet kutu|rastgele ödül|şans kutu|ödül kutu|\b(?:loot ?box(?:es)?|gacha|beutekisten?|caixas? (?:de recompensas?|surpresas?)|coffres? à butin|paid random rewards?|randomi[sz]ed rewards?)\b|ガチャ|確率型アイテム|확률형\s*아이템|صناديق\s*(?:الغنائم|المكافآت|الحظ)|लुट\s*बक्स|लूट\s*बक्स|مكافآت\s*عشوائية'
EXPLICIT = RANDOM + r'|\b(?:battle pass(?:es)?|skin betting|skin gambling)\b|游戏内购|遊戲內購'
GAME = (r'dijital oyun|video oyun|çevrim\s*içi oyun|bilgisayar oyun|mobil oyun|oyun platform|oyun sektör|oyun endüstri|oyun içi|elektronik spor|\be spor\b|\b(?:trò chơi điện tử|game trực tuyến|game online|game g[1-4]|ngành game|chơi một game|tựa game|cung cấp game|giấy phép g[1-4]|thể thao điện tử|vật phẩm ảo trong game|chơi game|larong bidyo|online na laro)\b|'
        r'\b(?:video games?|video gaming|videogames?|digital games?|console games?|online (?:real )?money gam(?:e(?:s)?|ing)|online gaming|gaming and moneti[sz]ation|gaming (?:in schools|businesses|companies|communities|apps|services|startups|creators|hubs|skills|development|innovation|technology|safety|addiction)|games? (?:fund|developers?|programming|studies|tax relief|education|tech|technology|production|innovation)|computer games?|online games?|mobile games?|'
        r'game(?:s)? (?:studios?|publishing|content|playtime|chat|platforms?|publishers?|distributors?|'
        r'develop\w*|licen[cs]\w*|classification|ratings?|moneti[sz]ation|purchases?|accounts?|products?|'
        r'regulation|industry|design|distribution|subscriptions?|sector|like)|in game|'
        r'gaming (?:platforms?|products?|consoles?|sector|industry|studio[s]?|marketplaces?|moneti[sz]ation|'
        r'and messaging|messaging|and marketplaces|and other apps|is excluded)|e ?sports?|electronic sports|'
        r'jogos? eletrônicos?|jogos? digitais?|jeux? vidéo|videospiele?|computerspiele?|permainan video)\b|'
        r'วิดีโอเกม|วิดีโอเกมส์|เกมออนไลน์|เกมดิจิทัล|อุตสาหกรรมเกม|พัฒนาเกม|เกมมือถือ|ซื้อในเกม|สุ่มไอเทม|อีสปอร์ต|'
        r'भिडियो गेम|भिडियोगेम|अनलाइन गेम|मोबाइल गेम|डिजिटल गेम|डिजिटल खेल|गेम\s*खेल|गेमभित्र|गेमिङ प्लेटफर्म|ई स्पोर्ट्स|ईस्पोर्ट्स|गेमिङ उद्योग|गेम विकास|ゲーム|ゲーム産業|게임|游戏|遊戲|电竞|電競|eスポーツ|이스포츠|ألعاب\s*(?:الفيديو|إلكترونية|الكترونية|رقمية|عبر الإنترنت)|الألعاب\s*(?:الإلكترونية|الالكترونية|الرقمية)|الرياضات\s*الإلكترونية')
GAMBLING = r'kumar|bahis|piyango|cá cược|sòng bạc|cờ bạc|sugal|คาสิโน|การพนันออนไลน์|พนันกีฬา|จุดรับพนัน|क्यासिनो|सट्टेबाजी|जुवा|बेटिङ|\b(?:casinos?|wagering|bookmakers?|lotteries|lottery|poker|roulette|sportsbook|horse racing|sports betting|football betting|bingo|jackpot)\b'
POLICY = (r'kanun|yönetmelik|düzenleme|bakan|meclis|mahkeme|yaptırım|koruma|yasak|yükümlülük|tüketici|denetim|teklif|\b(?:consult\w*|law|bill|court|fine[ds]?|regulat\w*|minister|legislat\w*|parliament|orders?|ban\w*|propos\w*|enforc\w*|authorit\w*|protect\w*|complaint|settlement|rules?|act|disclos\w*|prohibit\w*|require\w*|investigat\w*|duties|guid\w*|decreto|lei|projeto|fiscaliza\w*|interdit\w*|gesetz|verbot\w*)\b|กฎหมาย|ร่างพระราชบัญญัติ|มาตรการ|รัฐมนตรี|รับฟังความคิดเห็น|นโยบาย|กำกับดูแล|विधेयक|नियमन|नीति|मन्त्री|सूचना|सुरक्षा|सुरक्षित|अभिभावक|बालबालिका|उपभोक्ता|義務|規制|表示|禁止|공개|규제|법률|监管|规定|未成年|نظام|لائحة|تنظيم|مشروع|مجلس الشورى|وزارة|حماية|ترخيص|التشريعات')
TOPICS = {
    'real-money games':r'\bonline (?:real )?money gam(?:e(?:s)?|ing)\b',
    'industry and development':r'oyun sektör|oyun endüstri|oyun geliştir|oyun ihracat|อุตสาหกรรมเกม|พัฒนาเกม|गेमिङ उद्योग|गेम विकास|games? (?:studios?|development|developers?|industry|sector|adaptations?)|gaming industr|creative industr|tax relief|production fund|economic growth|game exports?|ゲーム産業|游戏产业',
    'esports':r'elektronik spor|\be spor\b|thể thao điện tử|อีสปอร์ต|ई स्पोर्ट्स|ईस्पोर्ट्स|\be ?sports?\b|electronic sports|电竞|電競|eスポーツ|이스포츠',
    'paid random rewards':RANDOM+r'|vật phẩm ngẫu nhiên|hộp quà ngẫu nhiên|กล่องสุ่ม|สุ่มไอเทม|กาชา|लुट बक्स|抽卡|盲盒',
    'probability disclosure':r'olasılık|kazanma ihtimal|çıkma ihtimal|सम्भाव्यता|सम्भावना खुलासा|xác suất|อัตราการสุ่ม|ความน่าจะเป็น|odds|probabilit|احتمالات|drop rates?|chance of (?:winning|obtaining)|確率|확률|概率|机率',
    'virtual currencies':r'sanal para|oyun içi para|गेमभित्रको मुद्रा|आभासी मुद्रा|vật phẩm ảo|đơn vị ảo|tiền ảo trong game|สกุลเงินในเกม|virtual currenc|in game (?:currenc|coins?|tokens?)|moedas? virtuais?|monnaies? virtuelles?',
    'pricing and transparency':r'pric(?:e|ing)|real (?:money|cost)|transparen|preço|prix|価格|가격',
    'microtransactions and monetisation':r'oyun içi satın al|mikro ödeme|mikro işlem|oyun içi harcama|nạp tiền|mua trong game|pagbili sa loob ng|ซื้อในเกม|เติมเงินในเกม|गेमभित्र खरिद|microtrans|moneti[sz]|in (?:game|app) purchases?|مشتريات\s*(?:داخل|في)\s*(?:اللعبة|الألعاب)|الشراء داخل اللعبة|paid random|spending|内购|內購|課金|결제',
    'battle passes':r'battle pass|passe de batalha|バトルパス',
    'subscriptions':r'subscription|auto renew|assinatura|abonnement',
    'currency bundles':r'bundl|currency packs?|pacotes? de moedas',
    'refunds':r'iade hakk|ücret iade|refund|withdrawal right|right of withdrawal|reembolso|remboursement|返金|환불',
    'spending limits':r'harcama sınır|harcama limit|(?:spend\w*|purchas\w*) (?:caps?|limit|ceiling)|limites? de gastos|課金上限',
    'parental approval':r'ebeveyn onay|ebeveyn kontrol|veli onay|अभिभावक|आमाबाबु|parental (?:permission|consent|control|approv)|consent\w* (?:of |from )?(?:a |the )?parent|guardian consent|consentimento (?:parental|dos pais)',
    'purchase safeguards':r'satın alma kontrol|ödeme onay|अभिभावकको सहमति|खरिद नियन्त्रण|purchase (?:controls?|safeguards?|protections?)|payment authori|unauthori[sz]ed (?:charges?|purchases?)|parental consent',
    'simulated gambling':r'simulated gambling|gambling like|simulated casino|simula.{0,12}apostas',
    'skins and cash out':r'skin (?:betting|gambling|trading)|trade skins|cash out|convertible items',
    'licensing':r'cấp phép|giấy phép|cấp giấy phép|lisensya|ใบอนุญาต|इजाजतपत्र|\blicen[cs]\w*|\bpermits?\b|registration of (?:an )?(?:online )?game|版号',
    'ratings and classification':r'yaş derecelendir|yaş sınıflandır|derecelendirme|จัดระดับ|वर्गीकरण|ratings?|تصنيف الألعاب|classific|classificaç|pegi|altersfreigabe|등급',
    'distribution':r'distribut|app stores?|marketplace|storefront|plataformas? de distribui',
    'age assurance':r'yaş doğrula|yaş sınır|yaş teyit|उमेरगत प्रतिबन्ध|उमेर पहिचान|उमेर पुष्टि|xác thực độ tuổi|xác minh độ tuổi|ยืนยันอายุ|उमेर प्रमाणीकरण|age (?:assurance|verif|check|gate|restriction)|verificaç.{0,10}idade|aferição de idade|التحقق من العمر|التحقق من أعمار|年齢確認|年龄验证',
    'playtime and curfews':r'oyun süresi|oynama süre|thời gian chơi|phút/ngày|play ?time|time limits?|curfews?|hours of play|防沉迷|限时|夜間|셧다운',
    'account restrictions':r'account (?:limits?|block|restrict|suspens)|blocking of .{0,20}account|账号限制',
    'manipulative design':r'karanlık tasarım|bağımlılık yapıcı|dark patterns?|manipulat|addictive|deceptive design|deceptive practices?|design viciante',
    'advertising to children':r'çocuklara yönelik reklam|(?:advertis|marketing|exhortations?).{0,60}(?:minors?|children|child|youth)|(?:child|minor|youth).{0,45}(?:ads\b|advertis|marketing)',
    'consumer protection':r'tüketici koruma|คุ้มครองผู้บริโภค|उपभोक्ता संरक्षण|consumer|consumidor|consommateur|verbraucher|消費者|消费者',
    'communications and moderation':r'oyun içi sohbet|içerik moderasyon|अनलाइन दुर्व्यवहार|अनलाइन शोषण|सामग्री नियमन|voice chat|in game chat|communication|moderation|chat safety|messaging|チャット',
    'enforcement review':r'yaptırım|idari para ceza|erişim engel|xử phạt|vi phạm|show cause|\bfine[ds]?\b|penalt|investigat|injunction|complaint|enforcement|settlement|coordinated action|fiscaliza|sanç|sanction',
}
# Microtransactions are ambiguous outside game products. They require game context.
STRONG = re.compile(EXPLICIT)
PRODUCT = re.compile(GAME)
CUES = {name:re.compile(pattern) for name,pattern in TOPICS.items()}


def classify(value, *, official_action=False):
    value=unicodedata.normalize('NFKC',value).casefold().replace('i\u0307','i')
    value=re.sub(r'gaming (?:the )?(?:system|rules|metrics)|gaming machines?', ' ', value)
    value=re.sub(r'[\s‐‑–—-]+',' ',value)
    if re.search(r'\b(?:games? like|game content|game industry|gaming industry)\b',value) and re.search(
            r'\b(?:cricket|football|basketball|baseball|soccer|hunting|wildlife|wild game|gun sports|gamebirds?)\b',value) and not re.search(r'video games?|esports?',value):
        return []
    if re.search(r'\b(?:box score|game results|final score|lottery results|sports results)\b',value) and not STRONG.search(value):
        return []
    value=value.replace('gaming, messaging','gaming messaging')
    strong=STRONG.search(value)
    if not (strong or PRODUCT.search(value) or re.search(r'\bonline gaming (?:act|rules|regulation|licensing)',value)):
        return []
    if re.search(GAMBLING,value) and not (strong or re.search(
            r'giấy phép g[1-4]|trò chơi điện tử g[1-4]|game g[1-4]|วิดีโอเกม|พัฒนาเกม|อุตสาหกรรมเกม|กล่องสุ่ม|ซื้อในเกม|भिडियो गेम|लुट बक्स|video games?|computer games?|e ?sports?|in game|simulated (?:gambling|casino)|dijital oyun|video oyun|çevrim\s*içi oyun|oyun içi|elektronik spor|ゲーム|게임|游戏',value)):
        return []
    if re.search(r'\b(?:tournament results?|match results?|leaderboard|final scores?)\b',value) and not re.search(POLICY,value):
        return []
    topics=[key for key,pattern in CUES.items() if pattern.search(value)]
    if not (official_action or re.search(POLICY,value) or re.search(r'funding|tax relief|subsid|grants?|government|budget|protection|scrutiny|policy|regra|obrigat|proibi|규정|施策',value) or
            (topics and re.search(r'\b(?:safeguards?|restrictions?|spending caps?|refund rights?|price transparency)\b',value))):
        return []
    return topics or ['game regulation']
