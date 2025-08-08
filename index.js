const fs = require("fs");
const path = require("path");
const xlsx = require("xlsx");
const qrcode = require("qrcode-terminal");
const sharp = require("sharp");
const { Client, LocalAuth, MessageMedia } = require("whatsapp-web.js");

const INPUT_IMAGE = "final-2.jpg";
const OUTPUT_DIR = "generated-invites";
// const GUEST_LIST = "sample-guests.xlsx";
// const GUEST_LIST = "naresh-wedding-list-missing-list.xlsx";
const GUEST_LIST = "final-naresh-wedding-list.xlsx";

// Step 1: Load guests from Excel
function loadGuests(filename) {
  const workbook = xlsx.readFile(filename);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return xlsx.utils.sheet_to_json(sheet);
}

// Step 2: Generate image with name
// async function generateImage(name, outputPath) {
//   const svgText = `
//     <svg width="1200" height="1600">
//       <style>
//         .title { fill: white; font-size: 60px; font-weight: bold; font-family: sans-serif; }
//       </style>
//       <text x="50%" y="150" text-anchor="middle" class="title">💌Dear ${name} 💌</text>
//     </svg>
//   `;

//   const svgBuffer = Buffer.from(svgText);
//   await sharp(INPUT_IMAGE)
//     .composite([{ input: svgBuffer, top: 0, left: 0 }])
//     .toFile(outputPath);
// }
// async function generateImage(name, outputPath) {
//   const inputImagePath = path.join(__dirname, INPUT_IMAGE);

//   const { width, height } = await sharp(inputImagePath).metadata();

//   const paddingRight = 150;
//   const textX = width - paddingRight; // Align to right side with some padding
//   const textY = 200;

//   const svgText = `
//     <svg width="${width}" height="${height}">
//       <style>
//         .title {
//           fill: white;
//           font-size:100px;
//           font-weight: bold;
//           font-family: sans-serif;
//         }
//       </style>
//       <text x="${textX}" y="${textY}" text-anchor="end" class="title">Dear ${name}</text>
//     </svg>
//   `;

//   const svgBuffer = Buffer.from(svgText);

//   await sharp(inputImagePath)
//     .composite([{ input: svgBuffer, top: 0, left: 0 }])
//     .toFile(outputPath);
// }

// async function generateImage(name, outputPath) {
//   const inputImagePath = path.join(__dirname, INPUT_IMAGE);
//   const { width, height } = await sharp(inputImagePath).metadata();

//   const svgText = `
//     <svg width="${width}" height="${height}">
//       <style>
//         .title {
//           font-size: 100px;
//           font-weight: bold;
//           font-family: sans-serif;
//           fill: white;
//           stroke: black;
//           stroke-width: 2px;
//         }
//       </style>
//       <text x="${width - 100}" y="180" text-anchor="end" class="title">Dear ${name}</text>
//     </svg>
//   `;

//   const svgBuffer = Buffer.from(svgText);
//   await sharp(inputImagePath)
//     .composite([{ input: svgBuffer, top: 0, left: 0 }])
//     .toFile(outputPath);
// }

// Step 3: Create WhatsApp client
const client = new Client({ authStrategy: new LocalAuth() });

client.on("qr", (qr) => qrcode.generate(qr, { small: true }));

client.on("ready", async () => {
  console.log("✅ WhatsApp connected!");

  if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR);

  const guests = loadGuests(GUEST_LIST);

  for (const guest of guests) {
    const name = guest.name.trim();
    const phone =
      "91" + guest.phone.toString().replace(/[^0-9]/g, "") + "@c.us";

    const language = guest.language?.toLowerCase() || "english";
    // const message = getWeddingMessage(name, language);
    const message = getWeddingReminderMessage(name);

    try {
      const media = MessageMedia.fromFilePath(INPUT_IMAGE);
      await client.sendMessage(phone, media, { caption: message });
      console.log(`✅ Sent invite to ${name}`);
    } catch (err) {
      console.error(`❌ Error sending to ${name}:`, err.message);
    }
  }

  console.log("🎉 All personalized invites sent!");
});

client.initialize();

function getWeddingMessage(name, language) {
  if (language === "telugu") {
    return `ప్రియమైన ${name} గారికి,

మా వివాహ వేడుకకు మిమ్మల్ని హర్షభరితంగా ఆహ్వానిస్తున్నాము.

💍 నరేష్ & సుశ్మిత వివాహం 💍

🎉 *రిసెప్షన్:*  
    మంగళవారం, ఆగస్టు 12, 2025  
    సాయంత్రం 7:30 గంటల నుండి

💒 *వివాహం:*  
    బుధవారం, ఆగస్టు 13, 2025  
    ఉదయం 10:30 నుంచి 11:35 వరకు

📍 *వేదిక:*  
    శ్రీ వరదాంజనేయ స్వామి ఆలయం,  
    దొడ్డహಳ್ಳಿ, పావగడ తాలూకా, తుమకూరు జిల్లా, కర్ణాటక.  
    https://maps.app.goo.gl/fsUXgB9PhhbauUJQ8

🪔 *సత్యనారాయణ వ్రతం:*  
    గురువారం, ఆగస్టు 14, 2025  
    ఉదయం 10:30 గంటలకు ప్రారంభం  
📍 శ్రీ రామరంగపురం, బళ్లారి జిల్లా – 583129. 
    https://maps.app.goo.gl/BND9mkWxGCDuYYb36

ఆప్యాయంగా,  
నరేష్ & సుశ్మిత 💕`;
  }

  if (language === "kannada") {
    return `ಆದರಣೀಯ ${name} ಅವರಿಗೆ,

ನಮ್ಮ ವಿವಾಹ ಕಾರ್ಯಕ್ರಮಕ್ಕೆ ನಿಮ್ಮನ್ನು ಆತ್ಮೀಯವಾಗಿ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.

💍 ನರೇಶ್ & ಸುಶ್ಮಿತಾ ವಿವಾಹ 💍

🎉 *ರಿಸೆಪ್ಶನ್ :*
    ಮಂಗಳವಾರ, ಆಗಸ್ಟ್ 12, 2025
    ಸಂಜೆ 7:30 ಗಂಟೆಯಿಂದ

💒 *ವಿವಾಹ :*
    ಬುಧವಾರ, ಆಗಸ್ಟ್ 13, 2025
    ಬೆಳಿಗ್ಗೆ 10:30 ರಿಂದ 11:35 ರವರೆಗೆ


📍 *ಸ್ಥಳ :*
    ಶ್ರೀ ವರದ ಆಂಜನೇಯ ಸ್ವಾಮಿ ದೇವಾಲಯ,
    ದೊಡ್ಡಹಳ್ಳಿ, ಪಾವಗಡ ತಾಲ್ಲೂಕು, ತುಮಕೂರು ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ.  
    https://maps.app.goo.gl/fsUXgB9PhhbauUJQ8

🪔 *ಸತ್ಯನಾರಾಯಣ ವ್ರತ :*
     ಗುರುವಾರ, ಆಗಸ್ಟ್ 14, 2025
     ಬೆಳಿಗ್ಗೆ 10:30 ರಿಂದ ಆರಂಭ  
📍 ಶ್ರೀ ರಾಮರಂಗಪುರಂ, ಬಳ್ಳಾರಿ ಜಿಲ್ಲೆ – 583129.  
   https://maps.app.goo.gl/BND9mkWxGCDuYYb36

ಆತ್ಮೀಯವಾಗಿ,  
ನರೇಶ್ & ಸುಶ್ಮಿತಾ 💕`;
  }

  // Default: English
  return `Dear ${name},

We are delighted to invite you to our wedding celebrations.

💍 Naresh & Sushmitha 💍

*Reception:*  
Tuesday, August 12th, 2025  
7:30 PM onwards

*Wedding Ceremony:*  
Wednesday, August 13th, 2025  
10:30 AM to 11:35 AM

*Venue:*  
Sri Varadanjanney Swamy Temple,  
Doddahalli, Tumkur District,  
Pavagada Taluk, Karnataka  
https://maps.app.goo.gl/fsUXgB9PhhbauUJQ8


🪔 *Satyanarayana Vratam:*  
   Thursday, August 14th, 2025  
   Starts at 10:30 AM  
📍 Sree Ramrangapuram, Bellary District – 583129  
https://maps.app.goo.gl/BND9mkWxGCDuYYb36

With warm regards,  
*Naresh & Sushmitha* 💕`;
}

///////// rember
function getWeddingReminderMessage(guestName) {
  const now = new Date();

  // Target Dates (adjust if needed)
  const receptionDate = new Date("2025-08-12T19:30:00+05:30"); // Aug 12 @ 7:30 PM
  const weddingDate = new Date("2025-08-13T10:30:00+05:30"); // Aug 13 @ 10:30 AM

  // Greeting logic
  const hour = now.getHours();
  let greeting = "Hi";
  if (hour < 12) greeting = "Good morning";
  else if (hour < 17) greeting = "Good afternoon";
  else greeting = "Good evening";

  // Days remaining
  const daysToReception = Math.ceil(
    (receptionDate - now) / (1000 * 60 * 60 * 24)
  );
  const daysToWedding = Math.ceil((weddingDate - now) / (1000 * 60 * 60 * 24));

  // Plural handling
  const receptionCountdown =
    daysToReception === 0
      ? "🎉 Reception is today at 7:30 PM!"
      : `🎉 Only ${daysToReception} day${
          daysToReception > 1 ? "s" : ""
        } to go for Reception (Aug 12, 7:30 PM)!`;

  const weddingCountdown =
    daysToWedding === 0
      ? "💍 Wedding is today at 10:30 AM!"
      : `💍 Just ${daysToWedding} day${
          daysToWedding > 1 ? "s" : ""
        } left for Wedding (Aug 13, 10:30 AM)!`;

  // Final message
  const message = `${greeting} ${guestName}! 😊

Just a quick reminder from Naresh & Sushmitha 💕

${receptionCountdown}
${weddingCountdown}

Looking forward to celebrating with you! 🥳`;

  return message;
}
