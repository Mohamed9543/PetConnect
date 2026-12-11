// Saves the public description of PetConnect (en, fr, ar) in the "appdescriptions"
// collection. Safe to run again: it updates the same three documents.
//   node src/seedAbout.js
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const descriptions = [
  {
    lang: "en",
    title: "PetConnect",
    tagline: "Helping animals find a home, and lost pets find their way back.",
    summary:
      "PetConnect is a mobile app for animal adoption and for reporting lost and found animals. It connects pet owners, adopters, shelters, associations and anyone who wants to help an animal.",
    features: [
      "Adoption: browse animals with photos and filters, or publish one that needs a home.",
      "Lost and found: post a report with photos, place and date, and get a reference number.",
      "Automatic matching: lost and found reports are compared and likely matches are suggested.",
      "Map: see animals for adoption, lost and found around you.",
      "Chat: talk in real time with an owner or the person who posted a report.",
      "Assistant: ask questions in French, English, Arabic or Tunisian Darija.",
      "Safety: report content, block users, and verified badges for associations.",
    ],
  },
  {
    lang: "fr",
    title: "PetConnect",
    tagline: "Aider les animaux à trouver un foyer, et les animaux perdus à rentrer chez eux.",
    summary:
      "PetConnect est une application mobile pour l'adoption d'animaux et le signalement des animaux perdus ou trouvés. Elle relie les propriétaires, les adoptants, les refuges, les associations et toutes les personnes qui veulent aider un animal.",
    features: [
      "Adoption : parcourez les annonces avec photos et filtres, ou publiez un animal qui cherche un foyer.",
      "Perdus et trouvés : publiez un signalement avec photos, lieu et date, et recevez un numéro de référence.",
      "Correspondance automatique : les signalements perdus et trouvés sont comparés et les correspondances probables sont proposées.",
      "Carte : voyez les animaux à adopter, perdus et trouvés autour de vous.",
      "Messagerie : discutez en temps réel avec un propriétaire ou l'auteur d'un signalement.",
      "Assistant : posez vos questions en français, anglais, arabe ou darija tunisienne.",
      "Sécurité : signalement de contenu, blocage d'utilisateurs et badge vérifié pour les associations.",
    ],
  },
  {
    lang: "ar",
    title: "PetConnect",
    tagline: "نساعد الحيوانات على إيجاد بيت، والحيوانات الضائعة على العودة إلى أصحابها.",
    summary:
      "PetConnect تطبيق للهاتف لتبني الحيوانات والإبلاغ عن الحيوانات الضائعة أو التي تم العثور عليها. يربط بين أصحاب الحيوانات والراغبين في التبني والملاجئ والجمعيات وكل من يريد مساعدة حيوان.",
    features: [
      "التبني: تصفح الإعلانات بالصور وعوامل التصفية، أو انشر حيوانا يبحث عن بيت.",
      "الضائعة والموجودة: انشر بلاغا بالصور والمكان والتاريخ واحصل على رقم مرجعي.",
      "المطابقة التلقائية: تتم مقارنة بلاغات الفقدان والعثور واقتراح التطابقات المحتملة.",
      "الخريطة: شاهد الحيوانات المعروضة للتبني والضائعة والموجودة حولك.",
      "المحادثة: تحدث مباشرة مع صاحب الحيوان أو صاحب البلاغ.",
      "المساعد: اطرح أسئلتك بالفرنسية أو الإنجليزية أو العربية أو الدارجة التونسية.",
      "الأمان: الإبلاغ عن المحتوى وحظر المستخدمين وشارة التوثيق للجمعيات.",
    ],
  },
];

async function run() {
  await connectDB();
  const collection = mongoose.connection.collection("appdescriptions");
  for (const doc of descriptions) {
    await collection.updateOne({ lang: doc.lang }, { $set: { ...doc, updatedAt: new Date() } }, { upsert: true });
  }
  console.log(mongoose.connection.db.databaseName, "appdescriptions:", await collection.countDocuments());
  await mongoose.disconnect();
}

run().catch((error) => {
  console.error("Saving the description failed:", error.message);
  process.exit(1);
});
