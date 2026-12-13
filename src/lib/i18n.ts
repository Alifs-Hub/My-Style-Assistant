import type { LangCode } from './types';
import { useStore } from './store';

export const LANGS: { code: LangCode; name: string; native: string; ai: string }[] = [
  { code: 'en', name: 'English', native: 'English', ai: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', ai: 'Hindi' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', ai: 'Telugu' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', ai: 'Tamil' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', ai: 'Kannada' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', ai: 'Malayalam' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', ai: 'Marathi' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', ai: 'Bengali' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', ai: 'Gujarati' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', ai: 'Punjabi' },
  { code: 'ur', name: 'Urdu', native: 'اردو', ai: 'Urdu' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', ai: 'Odia' },
];

const en = {
  tagline: 'Your personal stylist — hair to shoes',
  getStarted: 'Get started', continue: 'Continue', back: 'Back', skip: 'Skip', done: 'Done', save: 'Save', cancel: 'Cancel', edit: 'Edit', close: 'Close', next: 'Next',
  tabHome: 'Home', tabStudio: 'Studio', tabTryOn: 'Try On', tabWardrobe: 'Wardrobe', tabMe: 'Me',
  chooseLang: 'Choose your language',
  iAm: 'I am a', man: 'Man', woman: 'Woman',
  yourName: 'Your name', age: 'Age', height: 'Height',
  bodyShape: 'Your body shape', selfie: 'Take or upload a selfie', selfieWhy: 'We read your face shape and skin tone on your phone — the photo never leaves it.',
  takeSelfie: 'Take selfie', uploadPhoto: 'Upload photo', skinTone: 'Skin tone', undertone: 'Undertone', faceShape: 'Face shape',
  hair: 'Hair', hairType: 'Hair type', hairLength: 'Hair length', hairNow: 'Current hairstyle', maintenance: 'How much effort for hair?', beard: 'Beard',
  styleLikes: 'What do you like to wear?', budget: 'Budget', climate: 'Weather where you live',
  yourStyleDna: 'Your Style DNA', bestColours: 'Your best colours', avoid: 'Go easy on', metal: 'Metal',
  todaysLook: "Today's look", occasion: 'Occasion', otherOccasion: 'Something else…', typeOccasion: 'Type your occasion (e.g. cousin\'s haldi, Goa trip)',
  completeLook: 'Complete look', hairstyle: 'Hairstyle', outfit: 'Outfit', jewellery: 'Jewellery & accessories', accessories: 'Accessories', shoes: 'Shoes', colours: 'Colours',
  whyItWorks: 'Why it works', shop: 'Shop', saveLook: 'Save look', saved: 'Saved', tryOnMe: 'Try it on me', askAi: 'Ask AI', moreLooks: 'More looks', seePhotos: 'See real photos',
  tellBarber: 'Tell your barber', tellStylist: 'Tell your stylist', dailyStyling: 'Daily styling', products: 'Products', findSalon: 'Find a salon near me', copy: 'Copy', copied: 'Copied',
  wardrobeEmpty: 'Add the clothes you already own — we\'ll style them and tell you what to buy next.', addItem: 'Add item', styleMyWardrobe: 'Style my wardrobe', buyNext: 'Buy next', youOwn: 'You own this',
  liveCamera: 'Live camera', photoTryOn: 'AI photo try-on', yourPhoto: 'Your photo', changePhoto: 'Change photo',
  aiSetup: 'AI setup', language: 'Language', answerLanguage: 'AI answer language', backup: 'Backup', restore: 'Restore', editProfile: 'Edit profile', startOver: 'Start over',
  developedBy: 'DEVELOPED BY ALIF', install: 'Install app', openingMusic: 'Opening music',
};
export type TKey = keyof typeof en;
type Dict = Partial<Record<TKey, string>>;

const hi: Dict = {
  tagline: 'आपका पर्सनल स्टाइलिस्ट — बालों से जूतों तक', getStarted: 'शुरू करें', continue: 'आगे बढ़ें', back: 'पीछे', skip: 'छोड़ें', done: 'हो गया', save: 'सेव करें', cancel: 'रद्द करें', edit: 'बदलें', close: 'बंद करें', next: 'अगला',
  tabHome: 'होम', tabStudio: 'स्टूडियो', tabTryOn: 'ट्राई ऑन', tabWardrobe: 'वॉर्डरोब', tabMe: 'मैं', chooseLang: 'अपनी भाषा चुनें', iAm: 'मैं हूँ', man: 'पुरुष', woman: 'महिला',
  yourName: 'आपका नाम', age: 'उम्र', height: 'लंबाई', bodyShape: 'आपकी बॉडी शेप', selfie: 'सेल्फ़ी लें या फ़ोटो अपलोड करें', selfieWhy: 'हम आपके फ़ोन पर ही चेहरे का आकार और स्किन टोन पढ़ते हैं — फ़ोटो कहीं नहीं जाती।',
  takeSelfie: 'सेल्फ़ी लें', uploadPhoto: 'फ़ोटो अपलोड करें', skinTone: 'स्किन टोन', undertone: 'अंडरटोन', faceShape: 'चेहरे का आकार', hair: 'बाल', hairType: 'बालों का प्रकार', hairLength: 'बालों की लंबाई', hairNow: 'अभी का हेयरस्टाइल', maintenance: 'बालों पर कितनी मेहनत?', beard: 'दाढ़ी',
  styleLikes: 'आपको क्या पहनना पसंद है?', budget: 'बजट', climate: 'आपके शहर का मौसम', yourStyleDna: 'आपका स्टाइल DNA', bestColours: 'आपके सबसे अच्छे रंग', avoid: 'कम पहनें', metal: 'धातु',
  todaysLook: 'आज का लुक', occasion: 'मौका', otherOccasion: 'कुछ और…', typeOccasion: 'अपना मौका लिखें (जैसे कज़िन की हल्दी, गोवा ट्रिप)', completeLook: 'पूरा लुक', hairstyle: 'हेयरस्टाइल', outfit: 'आउटफ़िट', jewellery: 'ज्वेलरी और एक्सेसरीज़', accessories: 'एक्सेसरीज़', shoes: 'जूते', colours: 'रंग',
  whyItWorks: 'यह क्यों जँचता है', shop: 'खरीदें', saveLook: 'लुक सेव करें', saved: 'सेव हुआ', tryOnMe: 'मुझ पर ट्राई करें', askAi: 'AI से पूछें', moreLooks: 'और लुक', seePhotos: 'असली फ़ोटो देखें',
  tellBarber: 'नाई को बताएं', tellStylist: 'स्टाइलिस्ट को बताएं', dailyStyling: 'रोज़ की स्टाइलिंग', products: 'प्रोडक्ट्स', findSalon: 'पास का सैलून खोजें', copy: 'कॉपी', copied: 'कॉपी हुआ',
  wardrobeEmpty: 'अपने कपड़े जोड़ें — हम उनसे लुक बनाएँगे और बताएँगे आगे क्या खरीदें।', addItem: 'आइटम जोड़ें', styleMyWardrobe: 'मेरे कपड़ों से लुक', buyNext: 'आगे क्या खरीदें', youOwn: 'आपके पास है',
  liveCamera: 'लाइव कैमरा', photoTryOn: 'AI फ़ोटो ट्राई-ऑन', yourPhoto: 'आपकी फ़ोटो', changePhoto: 'फ़ोटो बदलें', aiSetup: 'AI सेटअप', language: 'भाषा', answerLanguage: 'AI जवाब की भाषा', backup: 'बैकअप', restore: 'रिस्टोर', editProfile: 'प्रोफ़ाइल बदलें', startOver: 'फिर से शुरू करें', install: 'ऐप इंस्टॉल करें', openingMusic: 'ओपनिंग म्यूज़िक',
};
const te: Dict = {
  tagline: 'మీ వ్యక్తిగత స్టైలిస్ట్ — జుట్టు నుండి చెప్పుల వరకు', getStarted: 'ప్రారంభించండి', continue: 'కొనసాగించండి', back: 'వెనుకకు', skip: 'దాటవేయి', done: 'పూర్తయింది', save: 'సేవ్ చేయండి', cancel: 'రద్దు', edit: 'మార్చు', close: 'మూసివేయి', next: 'తర్వాత',
  tabHome: 'హోమ్', tabStudio: 'స్టూడియో', tabTryOn: 'ట్రై ఆన్', tabWardrobe: 'వార్డ్‌రోబ్', tabMe: 'నేను', chooseLang: 'మీ భాషను ఎంచుకోండి', iAm: 'నేను', man: 'పురుషుడు', woman: 'స్త్రీ',
  yourName: 'మీ పేరు', age: 'వయస్సు', height: 'ఎత్తు', bodyShape: 'మీ శరీర ఆకృతి', selfie: 'సెల్ఫీ తీయండి లేదా ఫోటో అప్‌లోడ్ చేయండి', selfieWhy: 'మీ ఫోన్‌లోనే ముఖ ఆకృతి, చర్మ రంగును చదువుతాం — ఫోటో బయటకు వెళ్లదు.',
  takeSelfie: 'సెల్ఫీ తీయండి', uploadPhoto: 'ఫోటో అప్‌లోడ్', skinTone: 'చర్మ రంగు', undertone: 'అండర్‌టోన్', faceShape: 'ముఖ ఆకృతి', hair: 'జుట్టు', hairType: 'జుట్టు రకం', hairLength: 'జుట్టు పొడవు', hairNow: 'ప్రస్తుత హెయిర్‌స్టైల్', maintenance: 'జుట్టుకు ఎంత శ్రమ?', beard: 'గడ్డం',
  styleLikes: 'మీకు ఏమి వేసుకోవడం ఇష్టం?', budget: 'బడ్జెట్', climate: 'మీ ఊరి వాతావరణం', yourStyleDna: 'మీ స్టైల్ DNA', bestColours: 'మీకు బాగా నప్పే రంగులు', avoid: 'తక్కువగా వాడండి', metal: 'లోహం',
  todaysLook: 'ఈరోజు లుక్', occasion: 'సందర్భం', otherOccasion: 'ఇంకేదైనా…', typeOccasion: 'మీ సందర్భం రాయండి (ఉదా: కజిన్ హల్దీ, గోవా ట్రిప్)', completeLook: 'పూర్తి లుక్', hairstyle: 'హెయిర్‌స్టైల్', outfit: 'దుస్తులు', jewellery: 'నగలు & యాక్సెసరీలు', accessories: 'యాక్సెసరీలు', shoes: 'చెప్పులు/షూస్', colours: 'రంగులు',
  whyItWorks: 'ఇది ఎందుకు నప్పుతుంది', shop: 'కొనండి', saveLook: 'లుక్ సేవ్', saved: 'సేవ్ అయింది', tryOnMe: 'నాపై ట్రై చేయండి', askAi: 'AI ని అడగండి', moreLooks: 'మరిన్ని లుక్స్', seePhotos: 'నిజమైన ఫోటోలు చూడండి',
  tellBarber: 'బార్బర్‌కి చెప్పండి', tellStylist: 'స్టైలిస్ట్‌కి చెప్పండి', dailyStyling: 'రోజువారీ స్టైలింగ్', products: 'ఉత్పత్తులు', findSalon: 'దగ్గర్లో సెలూన్ వెతకండి', copy: 'కాపీ', copied: 'కాపీ అయింది',
  wardrobeEmpty: 'మీ దగ్గర ఉన్న బట్టలు జోడించండి — వాటితో లుక్స్ చేసి, తర్వాత ఏమి కొనాలో చెబుతాం.', addItem: 'ఐటమ్ జోడించు', styleMyWardrobe: 'నా బట్టలతో లుక్స్', buyNext: 'తర్వాత కొనండి', youOwn: 'మీ దగ్గర ఉంది',
  liveCamera: 'లైవ్ కెమెరా', photoTryOn: 'AI ఫోటో ట్రై-ఆన్', yourPhoto: 'మీ ఫోటో', changePhoto: 'ఫోటో మార్చు', aiSetup: 'AI సెటప్', language: 'భాష', answerLanguage: 'AI సమాధాన భాష', backup: 'బ్యాకప్', restore: 'రిస్టోర్', editProfile: 'ప్రొఫైల్ మార్చు', startOver: 'మళ్లీ మొదలు', install: 'యాప్ ఇన్‌స్టాల్', openingMusic: 'ఓపెనింగ్ మ్యూజిక్',
};
const ta: Dict = {
  tagline: 'உங்கள் தனிப்பட்ட ஸ்டைலிஸ்ட் — முடி முதல் காலணி வரை', getStarted: 'தொடங்குங்கள்', continue: 'தொடரவும்', back: 'பின்', skip: 'தவிர்', done: 'முடிந்தது', save: 'சேமி', cancel: 'ரத்து', edit: 'மாற்று', close: 'மூடு', next: 'அடுத்து',
  tabHome: 'முகப்பு', tabStudio: 'ஸ்டுடியோ', tabTryOn: 'ட்ரை ஆன்', tabWardrobe: 'அலமாரி', tabMe: 'நான்', chooseLang: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்', iAm: 'நான்', man: 'ஆண்', woman: 'பெண்',
  yourName: 'உங்கள் பெயர்', age: 'வயது', height: 'உயரம்', bodyShape: 'உங்கள் உடல் அமைப்பு', selfie: 'செல்ஃபி எடுங்கள் அல்லது புகைப்படம் பதிவேற்றுங்கள்', selfieWhy: 'உங்கள் போனிலேயே முக வடிவம், தோல் நிறத்தைப் படிக்கிறோம் — புகைப்படம் வெளியே செல்லாது.',
  takeSelfie: 'செல்ஃபி எடு', uploadPhoto: 'புகைப்படம் பதிவேற்று', skinTone: 'தோல் நிறம்', undertone: 'அண்டர்டோன்', faceShape: 'முக வடிவம்', hair: 'முடி', hairType: 'முடி வகை', hairLength: 'முடி நீளம்', hairNow: 'தற்போதைய ஹேர்ஸ்டைல்', maintenance: 'முடிக்கு எவ்வளவு முயற்சி?', beard: 'தாடி',
  styleLikes: 'நீங்கள் எதை அணிய விரும்புகிறீர்கள்?', budget: 'பட்ஜெட்', climate: 'உங்கள் ஊர் வானிலை', yourStyleDna: 'உங்கள் ஸ்டைல் DNA', bestColours: 'உங்களுக்கு ஏற்ற நிறங்கள்', avoid: 'குறைவாக அணியுங்கள்', metal: 'உலோகம்',
  todaysLook: 'இன்றைய லுக்', occasion: 'நிகழ்வு', otherOccasion: 'வேறு ஏதாவது…', typeOccasion: 'உங்கள் நிகழ்வை எழுதுங்கள்', completeLook: 'முழு லுக்', hairstyle: 'ஹேர்ஸ்டைல்', outfit: 'உடை', jewellery: 'நகைகள் & அணிகலன்கள்', accessories: 'அணிகலன்கள்', shoes: 'காலணி', colours: 'நிறங்கள்',
  whyItWorks: 'ஏன் பொருந்துகிறது', shop: 'வாங்கு', saveLook: 'லுக் சேமி', saved: 'சேமிக்கப்பட்டது', tryOnMe: 'என் மீது முயற்சி', askAi: 'AI இடம் கேள்', moreLooks: 'மேலும் லுக்', seePhotos: 'உண்மை புகைப்படங்கள்',
  tellBarber: 'பார்பரிடம் சொல்லுங்கள்', tellStylist: 'ஸ்டைலிஸ்டிடம் சொல்லுங்கள்', dailyStyling: 'தினசரி ஸ்டைலிங்', products: 'பொருட்கள்', findSalon: 'அருகிலுள்ள சலூன்', copy: 'நகலெடு', copied: 'நகலெடுக்கப்பட்டது',
  wardrobeEmpty: 'உங்களிடம் உள்ள உடைகளைச் சேர்க்கவும் — அவற்றை ஸ்டைல் செய்து அடுத்து என்ன வாங்குவது என்று சொல்வோம்.', addItem: 'சேர்', styleMyWardrobe: 'என் உடைகளில் லுக்', buyNext: 'அடுத்து வாங்க', youOwn: 'உங்களிடம் உள்ளது',
  liveCamera: 'நேரடி கேமரா', photoTryOn: 'AI புகைப்பட ட்ரை-ஆன்', yourPhoto: 'உங்கள் புகைப்படம்', changePhoto: 'புகைப்படம் மாற்று', aiSetup: 'AI அமைப்பு', language: 'மொழி', answerLanguage: 'AI பதில் மொழி', backup: 'காப்பு', restore: 'மீட்டமை', editProfile: 'சுயவிவரம் மாற்று', startOver: 'மீண்டும் தொடங்கு', install: 'ஆப் நிறுவு', openingMusic: 'தொடக்க இசை',
};
const kn: Dict = {
  tagline: 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಸ್ಟೈಲಿಸ್ಟ್ — ಕೂದಲಿನಿಂದ ಪಾದರಕ್ಷೆವರೆಗೆ', getStarted: 'ಪ್ರಾರಂಭಿಸಿ', continue: 'ಮುಂದುವರಿಸಿ', back: 'ಹಿಂದೆ', skip: 'ಬಿಟ್ಟುಬಿಡಿ', done: 'ಮುಗಿಯಿತು', save: 'ಉಳಿಸಿ', next: 'ಮುಂದೆ',
  tabHome: 'ಮುಖಪುಟ', tabStudio: 'ಸ್ಟುಡಿಯೋ', tabTryOn: 'ಟ್ರೈ ಆನ್', tabWardrobe: 'ವಾರ್ಡ್‌ರೋಬ್', tabMe: 'ನಾನು', chooseLang: 'ನಿಮ್ಮ ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ', iAm: 'ನಾನು', man: 'ಪುರುಷ', woman: 'ಮಹಿಳೆ', yourName: 'ನಿಮ್ಮ ಹೆಸರು', age: 'ವಯಸ್ಸು', height: 'ಎತ್ತರ',
  bodyShape: 'ನಿಮ್ಮ ದೇಹದ ಆಕಾರ', selfie: 'ಸೆಲ್ಫಿ ತೆಗೆಯಿರಿ ಅಥವಾ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ', takeSelfie: 'ಸೆಲ್ಫಿ ತೆಗೆಯಿರಿ', uploadPhoto: 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್', skinTone: 'ಚರ್ಮದ ಬಣ್ಣ', faceShape: 'ಮುಖದ ಆಕಾರ', hair: 'ಕೂದಲು', beard: 'ಗಡ್ಡ',
  styleLikes: 'ನಿಮಗೆ ಏನು ಧರಿಸಲು ಇಷ್ಟ?', budget: 'ಬಜೆಟ್', yourStyleDna: 'ನಿಮ್ಮ ಸ್ಟೈಲ್ DNA', bestColours: 'ನಿಮಗೆ ಒಪ್ಪುವ ಬಣ್ಣಗಳು', todaysLook: 'ಇಂದಿನ ಲುಕ್', occasion: 'ಸಂದರ್ಭ', otherOccasion: 'ಬೇರೆ ಏನಾದರೂ…', completeLook: 'ಸಂಪೂರ್ಣ ಲುಕ್', hairstyle: 'ಹೇರ್‌ಸ್ಟೈಲ್', outfit: 'ಉಡುಪು', jewellery: 'ಆಭರಣ & ಅಕ್ಸೆಸರಿ', shoes: 'ಪಾದರಕ್ಷೆ', colours: 'ಬಣ್ಣಗಳು',
  whyItWorks: 'ಏಕೆ ಒಪ್ಪುತ್ತದೆ', shop: 'ಖರೀದಿಸಿ', saveLook: 'ಲುಕ್ ಉಳಿಸಿ', tryOnMe: 'ನನ್ನ ಮೇಲೆ ಪ್ರಯತ್ನಿಸಿ', askAi: 'AI ಕೇಳಿ', moreLooks: 'ಇನ್ನಷ್ಟು ಲುಕ್', addItem: 'ಸೇರಿಸಿ', styleMyWardrobe: 'ನನ್ನ ಬಟ್ಟೆಗಳಿಂದ ಲುಕ್', buyNext: 'ಮುಂದೆ ಖರೀದಿಸಿ', liveCamera: 'ಲೈವ್ ಕ್ಯಾಮೆರಾ', language: 'ಭಾಷೆ', editProfile: 'ಪ್ರೊಫೈಲ್ ಬದಲಿಸಿ',
};
const ml: Dict = {
  tagline: 'നിങ്ങളുടെ സ്വകാര്യ സ്റ്റൈലിസ്റ്റ് — മുടി മുതൽ ചെരിപ്പ് വരെ', getStarted: 'തുടങ്ങാം', continue: 'തുടരുക', back: 'പിന്നോട്ട്', skip: 'ഒഴിവാക്കുക', done: 'കഴിഞ്ഞു', save: 'സേവ് ചെയ്യുക', next: 'അടുത്തത്',
  tabHome: 'ഹോം', tabStudio: 'സ്റ്റുഡിയോ', tabTryOn: 'ട്രൈ ഓൺ', tabWardrobe: 'വാർഡ്രോബ്', tabMe: 'ഞാൻ', chooseLang: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക', iAm: 'ഞാൻ', man: 'പുരുഷൻ', woman: 'സ്ത്രീ', yourName: 'നിങ്ങളുടെ പേര്', age: 'പ്രായം', height: 'ഉയരം',
  bodyShape: 'നിങ്ങളുടെ ശരീര ആകൃതി', selfie: 'സെൽഫി എടുക്കുക അല്ലെങ്കിൽ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക', takeSelfie: 'സെൽഫി എടുക്കുക', uploadPhoto: 'ഫോട്ടോ അപ്‌ലോഡ്', skinTone: 'ചർമ്മ നിറം', faceShape: 'മുഖ ആകൃതി', hair: 'മുടി', beard: 'താടി',
  styleLikes: 'എന്ത് ധരിക്കാൻ ഇഷ്ടം?', budget: 'ബജറ്റ്', yourStyleDna: 'നിങ്ങളുടെ സ്റ്റൈൽ DNA', bestColours: 'നിങ്ങൾക്ക് ചേരുന്ന നിറങ്ങൾ', todaysLook: 'ഇന്നത്തെ ലുക്ക്', occasion: 'അവസരം', otherOccasion: 'മറ്റെന്തെങ്കിലും…', completeLook: 'മുഴുവൻ ലുക്ക്', hairstyle: 'ഹെയർസ്റ്റൈൽ', outfit: 'വസ്ത്രം', jewellery: 'ആഭരണങ്ങൾ', shoes: 'ചെരിപ്പ്', colours: 'നിറങ്ങൾ',
  whyItWorks: 'എന്തുകൊണ്ട് ചേരുന്നു', shop: 'വാങ്ങുക', saveLook: 'ലുക്ക് സേവ്', tryOnMe: 'എന്നിൽ പരീക്ഷിക്കുക', askAi: 'AI യോട് ചോദിക്കുക', moreLooks: 'കൂടുതൽ ലുക്കുകൾ', addItem: 'ചേർക്കുക', styleMyWardrobe: 'എന്റെ വസ്ത്രങ്ങളിൽ ലുക്ക്', buyNext: 'അടുത്തതായി വാങ്ങുക', liveCamera: 'ലൈവ് ക്യാമറ', language: 'ഭാഷ', editProfile: 'പ്രൊഫൈൽ മാറ്റുക',
};
const mr: Dict = {
  tagline: 'तुमचा वैयक्तिक स्टायलिस्ट — केसांपासून बुटांपर्यंत', getStarted: 'सुरू करा', continue: 'पुढे', back: 'मागे', skip: 'वगळा', done: 'झाले', save: 'सेव्ह करा', next: 'पुढील',
  tabHome: 'होम', tabStudio: 'स्टुडिओ', tabTryOn: 'ट्राय ऑन', tabWardrobe: 'वॉर्डरोब', tabMe: 'मी', chooseLang: 'तुमची भाषा निवडा', iAm: 'मी आहे', man: 'पुरुष', woman: 'स्त्री', yourName: 'तुमचे नाव', age: 'वय', height: 'उंची',
  bodyShape: 'तुमचा शरीराचा आकार', selfie: 'सेल्फी घ्या किंवा फोटो अपलोड करा', takeSelfie: 'सेल्फी घ्या', uploadPhoto: 'फोटो अपलोड', skinTone: 'त्वचेचा रंग', faceShape: 'चेहऱ्याचा आकार', hair: 'केस', beard: 'दाढी',
  styleLikes: 'तुम्हाला काय घालायला आवडते?', budget: 'बजेट', yourStyleDna: 'तुमचा स्टाइल DNA', bestColours: 'तुम्हाला शोभणारे रंग', todaysLook: 'आजचा लुक', occasion: 'प्रसंग', otherOccasion: 'दुसरे काही…', completeLook: 'पूर्ण लुक', hairstyle: 'हेअरस्टाइल', outfit: 'पोशाख', jewellery: 'दागिने', shoes: 'पादत्राणे', colours: 'रंग',
  whyItWorks: 'का शोभते', shop: 'खरेदी करा', saveLook: 'लुक सेव्ह', tryOnMe: 'माझ्यावर ट्राय करा', askAi: 'AI ला विचारा', moreLooks: 'आणखी लुक', addItem: 'जोडा', styleMyWardrobe: 'माझ्या कपड्यांतून लुक', buyNext: 'पुढे काय घ्यावे', liveCamera: 'लाइव्ह कॅमेरा', language: 'भाषा', editProfile: 'प्रोफाइल बदला',
};
const bn: Dict = {
  tagline: 'আপনার ব্যক্তিগত স্টাইলিস্ট — চুল থেকে জুতো', getStarted: 'শুরু করুন', continue: 'এগিয়ে যান', back: 'পিছনে', skip: 'বাদ দিন', done: 'হয়ে গেছে', save: 'সেভ করুন', next: 'পরবর্তী',
  tabHome: 'হোম', tabStudio: 'স্টুডিও', tabTryOn: 'ট্রাই অন', tabWardrobe: 'ওয়ার্ডরোব', tabMe: 'আমি', chooseLang: 'আপনার ভাষা বেছে নিন', iAm: 'আমি', man: 'পুরুষ', woman: 'মহিলা', yourName: 'আপনার নাম', age: 'বয়স', height: 'উচ্চতা',
  bodyShape: 'আপনার শরীরের গঠন', selfie: 'সেলফি তুলুন বা ছবি আপলোড করুন', takeSelfie: 'সেলফি তুলুন', uploadPhoto: 'ছবি আপলোড', skinTone: 'ত্বকের রং', faceShape: 'মুখের গঠন', hair: 'চুল', beard: 'দাড়ি',
  styleLikes: 'আপনি কী পরতে ভালোবাসেন?', budget: 'বাজেট', yourStyleDna: 'আপনার স্টাইল DNA', bestColours: 'আপনার সেরা রং', todaysLook: 'আজকের লুক', occasion: 'অনুষ্ঠান', otherOccasion: 'অন্য কিছু…', completeLook: 'সম্পূর্ণ লুক', hairstyle: 'হেয়ারস্টাইল', outfit: 'পোশাক', jewellery: 'গয়না', shoes: 'জুতো', colours: 'রং',
  whyItWorks: 'কেন মানায়', shop: 'কিনুন', saveLook: 'লুক সেভ', tryOnMe: 'আমার উপর দেখুন', askAi: 'AI-কে জিজ্ঞাসা', moreLooks: 'আরও লুক', addItem: 'যোগ করুন', styleMyWardrobe: 'আমার জামা দিয়ে লুক', buyNext: 'পরে কিনুন', liveCamera: 'লাইভ ক্যামেরা', language: 'ভাষা', editProfile: 'প্রোফাইল বদলান',
};
const gu: Dict = {
  tagline: 'તમારા પર્સનલ સ્ટાઈલિસ્ટ — વાળથી જૂતા સુધી', getStarted: 'શરૂ કરો', continue: 'આગળ વધો', back: 'પાછળ', skip: 'છોડો', done: 'થઈ ગયું', save: 'સેવ કરો', next: 'આગળ',
  tabHome: 'હોમ', tabStudio: 'સ્ટુડિયો', tabTryOn: 'ટ્રાય ઓન', tabWardrobe: 'વોર્ડરોબ', tabMe: 'હું', chooseLang: 'તમારી ભાષા પસંદ કરો', iAm: 'હું છું', man: 'પુરુષ', woman: 'સ્ત્રી', yourName: 'તમારું નામ', age: 'ઉંમર', height: 'ઊંચાઈ',
  bodyShape: 'તમારો બોડી શેપ', selfie: 'સેલ્ફી લો અથવા ફોટો અપલોડ કરો', takeSelfie: 'સેલ્ફી લો', uploadPhoto: 'ફોટો અપલોડ', skinTone: 'ત્વચાનો રંગ', faceShape: 'ચહેરાનો આકાર', hair: 'વાળ', beard: 'દાઢી',
  styleLikes: 'તમને શું પહેરવું ગમે?', budget: 'બજેટ', yourStyleDna: 'તમારો સ્ટાઈલ DNA', bestColours: 'તમને શોભતા રંગો', todaysLook: 'આજનો લુક', occasion: 'પ્રસંગ', otherOccasion: 'બીજું કંઈક…', completeLook: 'સંપૂર્ણ લુક', hairstyle: 'હેરસ્ટાઈલ', outfit: 'પોશાક', jewellery: 'ઘરેણાં', shoes: 'જૂતા', colours: 'રંગો',
  whyItWorks: 'કેમ શોભે છે', shop: 'ખરીદો', saveLook: 'લુક સેવ', tryOnMe: 'મારા પર ટ્રાય કરો', askAi: 'AI ને પૂછો', moreLooks: 'વધુ લુક', addItem: 'ઉમેરો', styleMyWardrobe: 'મારા કપડાંથી લુક', buyNext: 'આગળ શું ખરીદવું', liveCamera: 'લાઈવ કેમેરા', language: 'ભાષા', editProfile: 'પ્રોફાઇલ બદલો',
};
const pa: Dict = {
  tagline: 'ਤੁਹਾਡਾ ਨਿੱਜੀ ਸਟਾਈਲਿਸਟ — ਵਾਲਾਂ ਤੋਂ ਜੁੱਤੀਆਂ ਤੱਕ', getStarted: 'ਸ਼ੁਰੂ ਕਰੋ', continue: 'ਅੱਗੇ', back: 'ਪਿੱਛੇ', skip: 'ਛੱਡੋ', done: 'ਹੋ ਗਿਆ', save: 'ਸੇਵ ਕਰੋ', next: 'ਅਗਲਾ',
  tabHome: 'ਹੋਮ', tabStudio: 'ਸਟੂਡੀਓ', tabTryOn: 'ਟ੍ਰਾਈ ਔਨ', tabWardrobe: 'ਵਾਰਡਰੋਬ', tabMe: 'ਮੈਂ', chooseLang: 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ', iAm: 'ਮੈਂ ਹਾਂ', man: 'ਮਰਦ', woman: 'ਔਰਤ', yourName: 'ਤੁਹਾਡਾ ਨਾਮ', age: 'ਉਮਰ', height: 'ਕੱਦ',
  bodyShape: 'ਤੁਹਾਡੀ ਸਰੀਰਕ ਬਣਤਰ', selfie: 'ਸੈਲਫ਼ੀ ਲਓ ਜਾਂ ਫ਼ੋਟੋ ਅੱਪਲੋਡ ਕਰੋ', takeSelfie: 'ਸੈਲਫ਼ੀ ਲਓ', uploadPhoto: 'ਫ਼ੋਟੋ ਅੱਪਲੋਡ', skinTone: 'ਚਮੜੀ ਦਾ ਰੰਗ', faceShape: 'ਚਿਹਰੇ ਦੀ ਸ਼ਕਲ', hair: 'ਵਾਲ', beard: 'ਦਾੜ੍ਹੀ',
  styleLikes: 'ਤੁਹਾਨੂੰ ਕੀ ਪਹਿਨਣਾ ਪਸੰਦ ਹੈ?', budget: 'ਬਜਟ', yourStyleDna: 'ਤੁਹਾਡਾ ਸਟਾਈਲ DNA', bestColours: 'ਤੁਹਾਡੇ ਵਧੀਆ ਰੰਗ', todaysLook: 'ਅੱਜ ਦੀ ਲੁੱਕ', occasion: 'ਮੌਕਾ', otherOccasion: 'ਕੁਝ ਹੋਰ…', completeLook: 'ਪੂਰੀ ਲੁੱਕ', hairstyle: 'ਹੇਅਰਸਟਾਈਲ', outfit: 'ਪਹਿਰਾਵਾ', jewellery: 'ਗਹਿਣੇ', shoes: 'ਜੁੱਤੀਆਂ', colours: 'ਰੰਗ',
  whyItWorks: 'ਕਿਉਂ ਜਚਦਾ ਹੈ', shop: 'ਖਰੀਦੋ', saveLook: 'ਲੁੱਕ ਸੇਵ', tryOnMe: 'ਮੇਰੇ ਉੱਤੇ ਟ੍ਰਾਈ ਕਰੋ', askAi: 'AI ਤੋਂ ਪੁੱਛੋ', moreLooks: 'ਹੋਰ ਲੁੱਕ', addItem: 'ਜੋੜੋ', styleMyWardrobe: 'ਮੇਰੇ ਕੱਪੜਿਆਂ ਤੋਂ ਲੁੱਕ', buyNext: 'ਅੱਗੇ ਕੀ ਖਰੀਦੀਏ', liveCamera: 'ਲਾਈਵ ਕੈਮਰਾ', language: 'ਭਾਸ਼ਾ', editProfile: 'ਪ੍ਰੋਫ਼ਾਈਲ ਬਦਲੋ',
};
const ur: Dict = {
  tagline: 'آپ کا ذاتی اسٹائلسٹ — بالوں سے جوتوں تک', getStarted: 'شروع کریں', continue: 'آگے', back: 'پیچھے', skip: 'چھوڑیں', done: 'ہو گیا', save: 'محفوظ کریں', next: 'اگلا',
  tabHome: 'ہوم', tabStudio: 'اسٹوڈیو', tabTryOn: 'ٹرائی آن', tabWardrobe: 'وارڈروب', tabMe: 'میں', chooseLang: 'اپنی زبان منتخب کریں', iAm: 'میں ہوں', man: 'مرد', woman: 'عورت', yourName: 'آپ کا نام', age: 'عمر', height: 'قد',
  bodyShape: 'آپ کی جسمانی ساخت', selfie: 'سیلفی لیں یا تصویر اپلوڈ کریں', takeSelfie: 'سیلفی لیں', uploadPhoto: 'تصویر اپلوڈ', skinTone: 'جلد کا رنگ', faceShape: 'چہرے کی شکل', hair: 'بال', beard: 'داڑھی',
  styleLikes: 'آپ کو کیا پہننا پسند ہے؟', budget: 'بجٹ', yourStyleDna: 'آپ کا اسٹائل DNA', bestColours: 'آپ کے بہترین رنگ', todaysLook: 'آج کا لُک', occasion: 'موقع', otherOccasion: 'کچھ اور…', completeLook: 'مکمل لُک', hairstyle: 'ہیئر اسٹائل', outfit: 'لباس', jewellery: 'زیورات', shoes: 'جوتے', colours: 'رنگ',
  whyItWorks: 'کیوں جچتا ہے', shop: 'خریدیں', saveLook: 'لُک محفوظ', tryOnMe: 'مجھ پر آزمائیں', askAi: 'AI سے پوچھیں', moreLooks: 'مزید لُک', addItem: 'شامل کریں', styleMyWardrobe: 'میرے کپڑوں سے لُک', buyNext: 'آگے کیا خریدیں', liveCamera: 'لائیو کیمرا', language: 'زبان', editProfile: 'پروفائل بدلیں',
};
const or: Dict = {
  tagline: 'ଆପଣଙ୍କ ବ୍ୟକ୍ତିଗତ ଷ୍ଟାଇଲିଷ୍ଟ — କେଶରୁ ଜୋତା ପର୍ଯ୍ୟନ୍ତ', getStarted: 'ଆରମ୍ଭ କରନ୍ତୁ', continue: 'ଆଗକୁ', back: 'ପଛକୁ', skip: 'ଛାଡନ୍ତୁ', done: 'ହୋଇଗଲା', save: 'ସେଭ୍', next: 'ପରବର୍ତ୍ତୀ',
  tabHome: 'ହୋମ୍', tabStudio: 'ଷ୍ଟୁଡିଓ', tabTryOn: 'ଟ୍ରାଇ ଅନ୍', tabWardrobe: 'ୱାର୍ଡରୋବ୍', tabMe: 'ମୁଁ', chooseLang: 'ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ', iAm: 'ମୁଁ', man: 'ପୁରୁଷ', woman: 'ମହିଳା', yourName: 'ଆପଣଙ୍କ ନାମ', age: 'ବୟସ', height: 'ଉଚ୍ଚତା',
  bodyShape: 'ଆପଣଙ୍କ ଶରୀର ଆକାର', takeSelfie: 'ସେଲଫି ନିଅନ୍ତୁ', uploadPhoto: 'ଫଟୋ ଅପଲୋଡ୍', skinTone: 'ଚର୍ମ ରଙ୍ଗ', faceShape: 'ମୁହଁ ଆକାର', hair: 'କେଶ', beard: 'ଦାଢ଼ି', budget: 'ବଜେଟ୍',
  yourStyleDna: 'ଆପଣଙ୍କ ଷ୍ଟାଇଲ୍ DNA', bestColours: 'ଆପଣଙ୍କ ସର୍ବୋତ୍ତମ ରଙ୍ଗ', todaysLook: 'ଆଜିର ଲୁକ୍', occasion: 'ଅବସର', completeLook: 'ସମ୍ପୂର୍ଣ୍ଣ ଲୁକ୍', hairstyle: 'ହେୟାରଷ୍ଟାଇଲ୍', outfit: 'ପୋଷାକ', jewellery: 'ଅଳଙ୍କାର', shoes: 'ଜୋତା', colours: 'ରଙ୍ଗ',
  shop: 'କିଣନ୍ତୁ', tryOnMe: 'ମୋ ଉପରେ ଦେଖନ୍ତୁ', askAi: 'AI କୁ ପଚାରନ୍ତୁ', addItem: 'ଯୋଡନ୍ତୁ', liveCamera: 'ଲାଇଭ୍ କ୍ୟାମେରା', language: 'ଭାଷା',
};

const DICTS: Record<LangCode, Dict> = { en, hi, te, ta, kn, ml, mr, bn, gu, pa, ur, or };

export function tr(lang: LangCode, k: TKey): string {
  return DICTS[lang]?.[k] ?? en[k];
}
export function useT() {
  const { lang } = useStore();
  return (k: TKey) => tr(lang, k);
}
