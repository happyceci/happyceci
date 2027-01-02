import { extraTranslation } from "./extraGameLanguages";
import { extraNavigation } from "./extraNavigation";
import { helpTranslation } from "./helpLanguages";
import { quizTranslation } from "./quizLanguages";
export const gameLanguages = [
  ["en", "English"], ["zh", "简体中文"], ["zh-Hant", "繁體中文"], ["th", "ไทย"],
  ["es", "Español"], ["fr", "Français"], ["ja", "日本語"], ["ko", "한국어"],
  ["de", "Deutsch"], ["pt", "Português"], ["ar", "العربية"], ["hi", "हिन्दी"],
  ["ru", "Русский"], ["vi", "Tiếng Việt"], ["id", "Bahasa Indonesia"], ["it", "Italiano"],
  ["bn", "বাংলা"], ["bg", "Български"], ["cs", "Čeština"], ["da", "Dansk"],
  ["el", "Ελληνικά"], ["fi", "Suomi"], ["he", "עברית"], ["hr", "Hrvatski"],
  ["hu", "Magyar"], ["kn", "ಕನ್ನಡ"], ["lt", "Lietuvių"], ["mr", "मराठी"],
  ["nl", "Nederlands"], ["no", "Norsk"], ["pl", "Polski"], ["ro", "Română"],
  ["sk", "Slovenčina"], ["sl", "Slovenščina"], ["sv", "Svenska"], ["ta", "தமிழ்"],
  ["te", "తెలుగు"], ["tr", "Türkçe"], ["uk", "Українська"],
] as const;
export const languageCodes = new Set<string>(gameLanguages.map(([code]) => code));
export function englishLanguageName(code: string) {
  try { return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code; }
  catch { return code; }
}
// Instant, built-in translations for the main navigation and common controls.
// The on-device language pack translates the remaining text and dynamic messages.
const columns = ["zh", "zh-Hant", "th", "es", "fr", "ja", "ko", "de", "pt", "ar", "hi", "ru"];
const rows = [
  ["Languages", "语言", "語言", "ภาษา", "Idiomas", "Langues", "言語", "언어", "Sprachen", "Idiomas", "اللغات", "भाषाएँ", "Языки"],
  ["Start", "开始", "開始", "เริ่ม", "Empezar", "Commencer", "スタート", "시작", "Start", "Começar", "ابدأ", "शुरू करें", "Начать"],
  ["Go back", "返回", "返回", "กลับ", "Volver", "Retour", "戻る", "뒤로", "Zurück", "Voltar", "رجوع", "वापस जाएँ", "Назад"],
  ["Help", "帮助", "幫助", "ช่วยเหลือ", "Ayuda", "Aide", "ヘルプ", "도움말", "Hilfe", "Ajuda", "مساعدة", "मदद", "Помощь"],
  ["Animal Games", "动物游戏", "動物遊戲", "เกมสัตว์", "Juegos de animales", "Jeux d’animaux", "動物ゲーム", "동물 게임", "Tierspiele", "Jogos de animais", "ألعاب الحيوانات", "जानवरों के खेल", "Игры с животными"],
  ["Draw a Pet", "画宠物", "畫寵物", "วาดสัตว์เลี้ยง", "Dibuja una mascota", "Dessine un animal", "ペットを描こう", "반려동물 그리기", "Male ein Haustier", "Desenhe um pet", "ارسم حيوانًا أليفًا", "पालतू जानवर बनाएँ", "Нарисуй питомца"],
  ["Plants vs Zombies", "植物大战僵尸", "植物大戰殭屍", "พืชปะทะซอมบี้", "Plantas contra zombis", "Plantes contre zombies", "植物対ゾンビ", "식물 대 좀비", "Pflanzen gegen Zombies", "Plantas contra zumbis", "النباتات ضد الزومبي", "पौधे बनाम ज़ॉम्बी", "Растения против зомби"],
  ["Garden", "花园", "花園", "สวน", "Jardín", "Jardin", "庭", "정원", "Garten", "Jardim", "حديقة", "बगीचा", "Сад"],
  ["My garden", "我的花园", "我的花園", "สวนของฉัน", "Mi jardín", "Mon jardin", "私の庭", "내 정원", "Mein Garten", "Meu jardim", "حديقتي", "मेरा बगीचा", "Мой сад"],
  ["Shop", "商店", "商店", "ร้านค้า", "Tienda", "Boutique", "お店", "상점", "Laden", "Loja", "متجر", "दुकान", "Магазин"],
  ["Duck's Shop", "小鸭商店", "小鴨商店", "ร้านของเป็ด", "Tienda del pato", "Boutique du canard", "アヒルのお店", "오리의 상점", "Entenladen", "Loja do pato", "متجر البطة", "बतख की दुकान", "Магазин утки"],
  ["Create now", "现在创作", "現在創作", "สร้างเลย", "Crear ahora", "Créer maintenant", "今すぐ作る", "지금 만들기", "Jetzt erstellen", "Criar agora", "أنشئ الآن", "अभी बनाएँ", "Создать"],
  ["Draw your pet", "画你的宠物", "畫你的寵物", "วาดสัตว์เลี้ยงของคุณ", "Dibuja tu mascota", "Dessine ton animal", "ペットを描こう", "내 반려동물 그리기", "Male dein Haustier", "Desenhe seu pet", "ارسم حيوانك الأليف", "अपना पालतू जानवर बनाएँ", "Нарисуй питомца"],
  ["Get prize", "领取奖品", "領取獎品", "รับรางวัล", "Recibir premio", "Recevoir le prix", "賞品を受け取る", "상품 받기", "Preis abholen", "Receber prêmio", "احصل على الجائزة", "पुरस्कार पाएँ", "Получить приз"],
  ["Exchange stars", "兑换星星", "兌換星星", "แลกดาว", "Cambiar estrellas", "Échanger les étoiles", "星を交換する", "별 교환", "Sterne tauschen", "Trocar estrelas", "استبدل النجوم", "तारे बदलें", "Обменять звёзды"],
  ["Guess the animal", "猜动物", "猜動物", "ทายสัตว์", "Adivina el animal", "Devine l’animal", "動物当て", "동물 맞히기", "Tier erraten", "Adivinhe o animal", "خمن الحيوان", "जानवर का अनुमान लगाएँ", "Угадай животное"],
  ["Match the animals", "动物配对", "動物配對", "จับคู่สัตว์", "Empareja los animales", "Associe les animaux", "動物をペアにする", "동물 짝 맞추기", "Tierpaare finden", "Combine os animais", "طابق الحيوانات", "जानवरों की जोड़ी मिलाएँ", "Найди пары животных"],
  ["How to play", "玩法说明", "玩法說明", "วิธีเล่น", "Cómo jugar", "Comment jouer", "遊び方", "게임 방법", "Spielanleitung", "Como jogar", "طريقة اللعب", "कैसे खेलें", "Как играть"],
  ["Buy", "购买", "購買", "ซื้อ", "Comprar", "Acheter", "買う", "구매", "Kaufen", "Comprar", "شراء", "खरीदें", "Купить"],
  ["Use", "使用", "使用", "ใช้", "Usar", "Utiliser", "使う", "사용", "Benutzen", "Usar", "استخدم", "उपयोग करें", "Использовать"],
  ["Sale", "出售", "出售", "ขาย", "Vender", "Vendre", "売る", "판매", "Verkaufen", "Vender", "بيع", "बेचें", "Продать"],
  ["Take away", "收起来", "收起來", "เก็บออก", "Guardar", "Ranger", "片付ける", "보관", "Wegnehmen", "Guardar", "إزالة", "हटा दें", "Убрать"],
  ["Clean", "清理", "清理", "ทำความสะอาด", "Limpiar", "Nettoyer", "掃除する", "청소", "Putzen", "Limpar", "نظف", "साफ़ करें", "Очистить"],
  ["Make garden stronger", "加固花园", "加固花園", "เสริมความแข็งแรงให้สวน", "Reforzar jardín", "Renforcer le jardin", "庭を守る柵を強化", "정원 강화", "Garten verstärken", "Reforçar jardim", "عزز الحديقة", "बगीचा मज़बूत करें", "Укрепить сад"],
  ["Check for holes", "检查破洞", "檢查破洞", "ตรวจหารู", "Buscar agujeros", "Vérifier les trous", "穴を確認", "구멍 확인", "Löcher prüfen", "Procurar buracos", "افحص الثقوب", "छेद जाँचें", "Проверить дыры"],
  ["Repair hole", "修补破洞", "修補破洞", "ซ่อมรู", "Reparar agujero", "Réparer le trou", "穴を修理", "구멍 수리", "Loch reparieren", "Reparar buraco", "أصلح الثقب", "छेद ठीक करें", "Заделать дыру"],
  ["Water", "浇水", "澆水", "รดน้ำ", "Regar", "Arroser", "水をやる", "물 주기", "Gießen", "Regar", "اسقِ", "पानी दें", "Полить"],
  ["Harvest", "收获", "收穫", "เก็บเกี่ยว", "Cosechar", "Récolter", "収穫", "수확", "Ernten", "Colher", "احصد", "फसल लें", "Собрать урожай"],
  ["Feed pet", "喂宠物", "餵寵物", "ให้อาหารสัตว์เลี้ยง", "Alimentar mascota", "Nourrir l’animal", "餌をあげる", "먹이 주기", "Haustier füttern", "Alimentar pet", "أطعم الحيوان", "पालतू को खिलाएँ", "Покормить питомца"],
  ["Delete pet", "删除宠物", "刪除寵物", "ลบสัตว์เลี้ยง", "Eliminar mascota", "Supprimer l’animal", "ペットを削除", "반려동물 삭제", "Haustier löschen", "Excluir pet", "احذف الحيوان", "पालतू हटाएँ", "Удалить питомца"],
  ["Use as pet", "设为宠物", "設為寵物", "ใช้เป็นสัตว์เลี้ยง", "Usar como mascota", "Adopter comme animal", "ペットにする", "반려동물로 설정", "Als Haustier nutzen", "Usar como pet", "اجعله حيوانك الأليف", "पालतू बनाएँ", "Сделать питомцем"],
  ["Return to garden", "返回花园", "返回花園", "กลับไปสวน", "Volver al jardín", "Retour au jardin", "庭に戻す", "정원으로 돌려보내기", "Zum Garten zurück", "Voltar ao jardim", "العودة إلى الحديقة", "बगीचे में लौटें", "Вернуть в сад"],
  ["My garden bag", "我的花园背包", "我的花園背包", "กระเป๋าสวนของฉัน", "Mi bolsa de jardín", "Mon sac de jardin", "庭のバッグ", "내 정원 가방", "Meine Gartentasche", "Minha bolsa de jardim", "حقيبة حديقتي", "मेरे बगीचे का बैग", "Моя садовая сумка"],
  ["Plants", "植物", "植物", "พืช", "Plantas", "Plantes", "植物", "식물", "Pflanzen", "Plantas", "نباتات", "पौधे", "Растения"],
  ["Pets", "宠物", "寵物", "สัตว์เลี้ยง", "Mascotas", "Animaux", "ペット", "반려동물", "Haustiere", "Pets", "حيوانات أليفة", "पालतू जानवर", "Питомцы"],
  ["Pots", "花盆", "花盆", "กระถาง", "Macetas", "Pots", "鉢", "화분", "Töpfe", "Vasos", "أصص", "गमले", "Горшки"],
  ["Tools", "工具", "工具", "เครื่องมือ", "Herramientas", "Outils", "道具", "도구", "Werkzeuge", "Ferramentas", "أدوات", "औज़ार", "Инструменты"],
  ["Decorations", "装饰", "裝飾", "ของตกแต่ง", "Decoraciones", "Décorations", "飾り", "장식", "Dekoration", "Decorações", "زينة", "सजावट", "Украшения"],
  ["All", "全部", "全部", "ทั้งหมด", "Todo", "Tout", "すべて", "모두", "Alle", "Tudo", "الكل", "सभी", "Все"],
  ["Pencil", "铅笔", "鉛筆", "ดินสอ", "Lápiz", "Crayon", "鉛筆", "연필", "Bleistift", "Lápis", "قلم رصاص", "पेंसिल", "Карандаш"],
  ["Marker", "马克笔", "麥克筆", "ปากกาเมจิก", "Rotulador", "Feutre", "マーカー", "마커", "Marker", "Marcador", "قلم تحديد", "मार्कर", "Маркер"],
  ["Eraser", "橡皮擦", "橡皮擦", "ยางลบ", "Goma", "Gomme", "消しゴム", "지우개", "Radiergummi", "Borracha", "ممحاة", "रबर", "Ластик"],
  ["Fill", "填色", "填色", "เติมสี", "Rellenar", "Remplir", "塗りつぶす", "채우기", "Füllen", "Preencher", "املأ", "रंग भरें", "Заливка"],
  ["Color pencils", "彩色铅笔", "彩色鉛筆", "ดินสอสี", "Lápices de colores", "Crayons de couleur", "色鉛筆", "색연필", "Buntstifte", "Lápis de cor", "أقلام ملونة", "रंगीन पेंसिल", "Цветные карандаши"],
  ["Prize tools", "奖品工具", "獎品工具", "เครื่องมือรางวัล", "Herramientas de premio", "Outils gagnés", "賞品の道具", "상품 도구", "Preiswerkzeuge", "Ferramentas de prêmio", "أدوات الجوائز", "पुरस्कार उपकरण", "Призовые инструменты"],
  ["Undo", "撤销", "復原", "เลิกทำ", "Deshacer", "Annuler", "元に戻す", "실행 취소", "Rückgängig", "Desfazer", "تراجع", "पूर्ववत करें", "Отменить"],
  ["Clear paper", "清空画纸", "清空畫紙", "ล้างกระดาษ", "Limpiar papel", "Effacer la feuille", "紙をクリア", "종이 지우기", "Blatt leeren", "Limpar papel", "امسح الورقة", "कागज़ साफ़ करें", "Очистить лист"],
  ["Save my pet", "保存我的宠物", "儲存我的寵物", "บันทึกสัตว์เลี้ยงของฉัน", "Guardar mascota", "Enregistrer mon animal", "ペットを保存", "반려동물 저장", "Haustier speichern", "Salvar meu pet", "احفظ حيواني", "पालतू सहेजें", "Сохранить питомца"],
  ["Listen again", "再听一遍", "再聽一遍", "ฟังอีกครั้ง", "Escuchar otra vez", "Réécouter", "もう一度聞く", "다시 듣기", "Nochmals anhören", "Ouvir novamente", "استمع مجددًا", "फिर सुनें", "Прослушать снова"],
  ["Stop reading", "停止朗读", "停止朗讀", "หยุดอ่าน", "Dejar de leer", "Arrêter la lecture", "読み上げ停止", "읽기 중지", "Vorlesen stoppen", "Parar leitura", "أوقف القراءة", "पढ़ना रोकें", "Остановить чтение"],
  ["Close", "关闭", "關閉", "ปิด", "Cerrar", "Fermer", "閉じる", "닫기", "Schließen", "Fechar", "إغلاق", "बंद करें", "Закрыть"],
  ["Choose a language", "选择语言", "選擇語言", "เลือกภาษา", "Elige un idioma", "Choisis une langue", "言語を選ぶ", "언어 선택", "Sprache wählen", "Escolha um idioma", "اختر لغة", "भाषा चुनें", "Выберите язык"],
  ["Search languages", "搜索语言", "搜尋語言", "ค้นหาภาษา", "Buscar idiomas", "Rechercher une langue", "言語を検索", "언어 검색", "Sprachen suchen", "Buscar idiomas", "ابحث عن لغة", "भाषाएँ खोजें", "Поиск языков"],
  ["ADVENTURE", "冒险", "冒險", "ผจญภัย", "AVENTURA", "AVENTURE", "冒険", "모험", "ABENTEUER", "AVENTURA", "مغامرة", "साहसिक यात्रा", "ПРИКЛЮЧЕНИЕ"],
  ["SURVIVAL", "生存", "生存", "เอาชีวิตรอด", "SUPERVIVENCIA", "SURVIE", "サバイバル", "생존", "ÜBERLEBEN", "SOBREVIVÊNCIA", "بقاء", "जीवित रहना", "ВЫЖИВАНИЕ"],
  ["PUZZLE", "解谜", "解謎", "ปริศนา", "ROMPECABEZAS", "PUZZLE", "パズル", "퍼즐", "RÄTSEL", "QUEBRA-CABEÇA", "ألغاز", "पहेली", "ГОЛОВОЛОМКА"],
  ["MINI GAMES", "小游戏", "小遊戲", "มินิเกม", "MINIJUEGOS", "MINI-JEUX", "ミニゲーム", "미니 게임", "MINISPIELE", "MINIJOGOS", "ألعاب صغيرة", "छोटे खेल", "МИНИ-ИГРЫ"],
] as const;
const table = new Map<string, readonly string[]>();
for (const row of rows) table.set(row[0].toLowerCase(), row.slice(1));
function exact(source: string, code: string): string | undefined {
  const index = columns.indexOf(code);
  return (index >= 0 ? table.get(source.toLowerCase())?.[index] : undefined) ?? extraTranslation(source, code) ?? extraNavigation(source, code) ?? quizTranslation(source, code) ?? helpTranslation(source, code);
}
export function bundledTranslation(source: string, code: string): string | undefined {
  if (code === "en") return source;
  const direct = exact(source, code);
  if (direct) return direct;
  // React may split text around icons, punctuation, or numbers; preserve those parts.
  const leading = source.match(/^([^\p{L}\p{N}]+)(.+)$/u);
  if (leading) {
    const value = exact(leading[2], code) ?? bundledTranslation(leading[2], code);
    if(value) return leading[1]+value;
  }
  const split = source.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*?)$/u);
  if (split && (split[1] || split[3])) {
    const value = exact(split[2],code);
    if(value) return split[1]+value+split[3];
  }
  const suffix = source.match(/^(.*?)(\s*\([\d\s/]+\)|\s+[\d]+)$/);
  if (suffix) {
    const base = exact(suffix[1],code);
    if (base) return base + suffix[2];
  }
  return undefined;
}
