const fs = require("fs");
const xlsx = require("xlsx");
const qrcode = require("qrcode-terminal");
const { Client, LocalAuth, MessageMedia } = require("whatsapp-web.js");

// Load guest data
function loadGuests(filename) {
  const workbook = xlsx.readFile(filename);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return xlsx.utils.sheet_to_json(sheet);
}

// Create message
function getWeddingMessage(name) {
  return `💌 Dear ${name},\n\nWe are delighted to invite you to our wedding celebrations!\n\n💒 Marriage: 13th August 2025 at 10:30 AM\n🎉 Reception: 12th August 2025 at 7:30 PM\n📍 Venue: Sri Varadanjaneya Swamy Temple, Doddahalli\n\nWarm Regards,\nNaresh & Sushmitha 💕`;
}

// WhatsApp Client
const client = new Client({ authStrategy: new LocalAuth() });

client.on("qr", qr => qrcode.generate(qr, { small: true }));
client.on("ready", async () => {
  console.log("✅ WhatsApp connected!");

  const guests = loadGuests("sample-guests.xlsx");
  const image = MessageMedia.fromFilePath("final-2.jpg");

  for (const guest of guests) {
    const name = guest.name;
    const phone = guest.phone.toString().replace(/[^0-9]/g, "") + "@c.us";
    const message = getWeddingMessage(name);

    try {
      await client.sendMessage(phone, image, { caption: message });
      console.log(`✅ Sent invite to ${name}`);
    } catch (err) {
      console.error(`❌ Failed to send to ${name}:`, err.message);
    }
  }

  console.log("🎉 All invitations sent!");
});

client.initialize();
