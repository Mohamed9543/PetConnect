// Demo data: users, associations, adoption listings, lost/found reports, adoption
// requests, favorites, chats, notifications, content flags and blocked users.
//
//   npm run seed:demo                        create (replaces earlier demo data)
//   npm run seed:demo -- --for=you@mail.com  also fill that account's inbox
//   npm run seed:demo -- --remove            delete all demo data
//
// Demo accounts end in @demo.petconnect.local. Nothing else is deleted, apart
// from links (favorites, blocks...) that point at demo records.
// Set DEMO_PASSWORD to choose their password; otherwise one is generated.
require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Animal = require("./models/Animal");
const Report = require("./models/Report");
const AdoptionRequest = require("./models/AdoptionRequest");
const Favorite = require("./models/Favorite");
const Conversation = require("./models/Conversation");
const Message = require("./models/Message");
const Notification = require("./models/Notification");
const Flag = require("./models/Flag");
const { generateReference } = require("./utils/reference");

const DOMAIN = "@demo.petconnect.local";

// Public-domain / CC0 photos from Wikimedia Commons.
const commons = (hash, file) =>
  `https://thumb.wikimedia.org/wikipedia/commons/thumb/${hash}/${file}/1280px-${file}`;
const PHOTO = {
  earnest: commons("9/9e", "Earnest_dog_in_the_grass_%28Unsplash%29.jpg"),
  farm: commons("2/2c", "Farm_Dog_in_the_Rain_%28Unsplash%29.jpg"),
  boxer: commons("3/3d", "Ottawa_dog_%28Unsplash%29.jpg"),
  spaniel: commons("7/77", "Andrew_Branch_2016-09-21_%28Unsplash_INLW_kRdgFw%29.jpg"),
  stick: commons("9/9b", "Indianapolis%2C_United_States_%28Unsplash%29.jpg"),
  toy: commons("c/c5", "Puppy_playing_with_a_toy_%28Unsplash%29.jpg"),
  running: commons("b/b9", "Cute_puppy_running_%28Unsplash%29.jpg"),
  small: commons("f/f5", "Small_dog_%28Unsplash%29.jpg"),
  pups: commons("d/d5", "Pups.JPG"),
  puppy: commons("c/c9", "Princess_%28Unsplash%29.jpg"),
  ginger: commons("a/af", "Ginger_long-haired_cat_%28Unsplash%29.jpg"),
  tabby: commons("4/41", "Long-haired-cat-wooden-floor_%28Unsplash%29.jpg"),
  fluffy: commons("e/ed", "Freddie_marriage_2015_%28Unsplash%29.jpg"),
  siamese: commons("9/9b", "Biel_Morro_2016_%28Unsplash%29.jpg"),
  blanket: commons("9/9d", "Tambov%2C_Russia_%28Unsplash_NodtnCsLdTE%29.jpg"),
  mellow: commons("5/58", "Mellow_kitten_%28Unsplash%29.jpg"),
  playing: commons("c/c8", "Kitten_playing_with_its_mommy_%28Unsplash%29.jpg"),
  basket: commons("d/de", "Cute_napping_kitten_%28Unsplash%29.jpg"),
  shoes: commons("5/59", "Kitten_behind_shoes_%28Unsplash%29.jpg"),
  window: commons("1/1d", "My_Cat_%28Unsplash%29.jpg"),
};

const CITY = {
  Tunis: [36.8065, 10.1815],
  Ariana: [36.8625, 10.1956],
  "La Marsa": [36.8782, 10.3247],
  "Ben Arous": [36.7531, 10.2189],
  Sousse: [35.8256, 10.6411],
  Sfax: [34.7406, 10.7603],
};
const at = (city, n = 0) => ({
  latitude: CITY[city][0] + ((n % 5) - 2) * 0.006,
  longitude: CITY[city][1] + ((n % 3) - 1) * 0.007,
});

const ago = (days, hours = 0) => new Date(Date.now() - (days * 24 + hours) * 3600 * 1000);
const dated = (days, hours) => ({ createdAt: ago(days, hours), updatedAt: ago(days, hours) });
// Clearly invented numbers.
const phone = (n) => `+216 00 000 ${String(n).padStart(3, "0")}`;

async function removeDemo() {
  const users = await User.find({ email: { $regex: `${DOMAIN.replace(/\./g, "\\.")}$` } }).select("_id");
  const ids = users.map((u) => u._id);
  if (!ids.length) return 0;
  const animalIds = (await Animal.find({ owner: { $in: ids } }).select("_id")).map((d) => d._id);
  const reportIds = (await Report.find({ user: { $in: ids } }).select("_id")).map((d) => d._id);
  const conversationIds = (await Conversation.find({ participants: { $in: ids } }).select("_id")).map((d) => d._id);

  await Promise.all([
    Message.deleteMany({ conversation: { $in: conversationIds } }),
    Conversation.deleteMany({ _id: { $in: conversationIds } }),
    AdoptionRequest.deleteMany({ $or: [{ requester: { $in: ids } }, { owner: { $in: ids } }, { animal: { $in: animalIds } }] }),
    Favorite.deleteMany({ $or: [{ user: { $in: ids } }, { animal: { $in: animalIds } }] }),
    Notification.deleteMany({ $or: [{ user: { $in: ids } }, { "data.demo": true }] }),
    Flag.deleteMany({ $or: [{ reporter: { $in: ids } }, { targetId: { $in: [...ids, ...animalIds, ...reportIds] } }] }),
    Animal.deleteMany({ _id: { $in: animalIds } }),
    Report.deleteMany({ _id: { $in: reportIds } }),
    User.updateMany({ blockedUsers: { $in: ids } }, { $pull: { blockedUsers: { $in: ids } } }),
  ]);
  await User.deleteMany({ _id: { $in: ids } });
  return ids.length;
}

async function chat(a, b, animal, lines, startDay, unreadLast = true) {
  const [lastFrom, lastText] = lines[lines.length - 1];
  const when = (i) => ago(startDay, (lines.length - i) * 0.4);
  const conversation = await Conversation.create({
    participants: [a._id, b._id],
    animal: animal?._id,
    lastMessage: lastText,
    lastMessageAt: when(lines.length - 1),
    createdAt: when(0),
    updatedAt: when(lines.length - 1),
  });
  await Message.insertMany(
    lines.map(([from, message], i) => ({
      conversation: conversation._id,
      sender: from === 0 ? a._id : b._id,
      receiver: from === 0 ? b._id : a._id,
      message,
      read: !(unreadLast && i === lines.length - 1),
      createdAt: when(i),
      updatedAt: when(i),
    }))
  );
  return { conversation, lastReceiver: lastFrom === 0 ? b : a, lastSender: lastFrom === 0 ? a : b, lastText };
}

const notify = (user, type, title, body, days, read = false, data = {}) =>
  Notification.create({ user: user._id, type, title, body, read, data: { ...data, demo: true }, ...dated(days) });

async function create(forEmail) {
  const real = forEmail ? await User.findOne({ email: forEmail.toLowerCase() }) : null;
  if (forEmail && !real) throw new Error(`No account found for ${forEmail}`);

  const password = process.env.DEMO_PASSWORD || `Demo-${crypto.randomBytes(6).toString("base64url")}`;

  // create() rather than insertMany(), so passwords are hashed.
  const person = (n, key, firstName, lastName, city, days, extra = {}) =>
    User.create({ firstName, lastName, city, email: key + DOMAIN, password, phone: phone(n), ...dated(days), ...extra });

  const amira = await person(1, "amira", "Amira", "Ben Salah", "Tunis", 80);
  const youssef = await person(2, "youssef", "Youssef", "Trabelsi", "Ariana", 62);
  const salma = await person(3, "salma", "Salma", "Gharbi", "La Marsa", 45);
  const mehdi = await person(4, "mehdi", "Mehdi", "Jlassi", "Ben Arous", 30);
  const ines = await person(5, "ines", "Ines", "Mansouri", "Sousse", 21);
  const karim = await person(6, "karim", "Karim", "Bouazizi", "Sfax", 12);
  const nour = await person(7, "nour", "Nour", "Chaabane", "Tunis", 4);
  const spam = await person(8, "blocked", "Compte", "Suspect", "Tunis", 9, { isBlocked: true });
  const refuge = await person(9, "refuge", "Leila", "Haddad", "Ariana", 90, {
    role: "association",
    organizationName: "Refuge Espoir (démo)",
    organizationDescription: "Association de démonstration : accueil, soins et adoption d'animaux abandonnés.",
    verified: true,
  });
  const pattes = await person(10, "pattes", "Sami", "Ferchichi", "Sousse", 25, {
    role: "association",
    organizationName: "Les Pattes du Sahel (démo)",
    organizationDescription: "Association de démonstration en attente de vérification.",
  });

  const listing = (owner, name, type, breed, gender, age, ageCategory, color, city, photos, days, description, extra = {}) => ({
    owner: owner._id,
    name,
    type,
    breed,
    gender,
    age,
    ageCategory,
    color,
    description,
    images: photos.map((p) => PHOTO[p]),
    location: { ...at(city, days), city },
    vaccinated: true,
    status: "available",
    ...dated(days),
    ...extra,
  });

  const animals = await Animal.insertMany([
    listing(refuge, "Rex", "dog", "Croisé berger", "male", 3, "adult", "Sable", "Ariana", ["farm"], 2, "Calme et très proche des gens. Il adore les longues promenades."),
    listing(refuge, "Bella", "dog", "Boxer", "female", 2, "adult", "Fauve", "Ariana", ["boxer"], 5, "Joueuse et pleine d'énergie, idéale pour une famille active."),
    listing(refuge, "Simba", "cat", "Persan", "male", 4, "adult", "Crème", "Ariana", ["ginger"], 9, "Tranquille, aime dormir au soleil."),
    listing(amira, "Minou", "cat", "Européen", "female", 1, "young", "Gris tigré", "Tunis", ["blanket", "mellow"], 1, "Câline et curieuse, habituée à vivre en appartement."),
    listing(youssef, "Rocky", "dog", "Rottweiler croisé", "male", 1, "young", "Noir et feu", "Ariana", ["stick"], 12, "Jeune chien joueur, à éduquer avec patience."),
    listing(salma, "Caramel", "dog", "Cavalier King Charles", "female", 5, "adult", "Acajou", "La Marsa", ["spaniel"], 15, "Douce, s'entend bien avec les enfants."),
    listing(salma, "Pixie", "cat", "Siamois", "female", 0.5, "baby", "Beige et brun", "La Marsa", ["siamese"], 3, "Chaton de six mois aux yeux bleus.", { vaccinated: false }),
    listing(mehdi, "Oscar", "dog", "Jack Russell", "male", 2, "adult", "Blanc et noir", "Ben Arous", ["toy"], 18, "Ne se sépare jamais de son jouet."),
    listing(ines, "Moka", "dog", "Caniche", "female", 0.5, "baby", "Gris", "Sousse", ["running"], 7, "Petite boule d'énergie qui apprend vite.", { vaccinated: false }),
    listing(pattes, "Tigrou", "cat", "Européen", "male", 2, "adult", "Brun tigré", "Sousse", ["tabby"], 20, "Indépendant mais affectueux."),
    listing(pattes, "Plume", "cat", "Européen", "female", 0.3, "baby", "Gris", "Sousse", ["fluffy"], 6, "Très douce, cherche un foyer patient."),
    listing(karim, "Choco", "dog", "Chihuahua", "male", 6, "adult", "Blanc et brun", "Sfax", ["small"], 25, "Petit chien sociable.", { status: "pending" }),
    listing(amira, "Noisette", "dog", "Croisé", "female", 1, "young", "Blanc et roux", "Tunis", ["puppy"], 40, "A trouvé sa famille.", { status: "adopted" }),
    listing(refuge, "Les jumeaux", "dog", "Teckel", "male", 3, "adult", "Roux", "Ariana", ["pups"], 35, "Deux frères inséparables, adoptés ensemble.", { status: "adopted" }),
    listing(refuge, "Biscuit", "cat", "Européen", "male", 0.2, "baby", "Noir et blanc", "Ariana", ["basket"], 4, "Dort partout, surtout dans les paniers."),
  ]);
  const [rex, bella, simba, minou, rocky, caramel, , , , , plume, choco, noisette] = animals;

  const report = (user, type, animalName, animalType, breed, color, gender, city, address, photos, days, description, extra = {}) => ({
    reference: generateReference(type === "lost" ? "PRD" : "TRV"),
    user: user._id,
    type,
    animalName,
    animalType,
    breed,
    color,
    gender,
    description,
    images: photos.map((p) => PHOTO[p]),
    location: { ...at(city, days), address },
    date: ago(days, 3),
    contact: user.phone,
    status: "active",
    statusHistory: [{ status: "active", changedAt: ago(days) }],
    ...dated(days),
    ...extra,
  });
  const resolved = (status, days) => ({
    status,
    statusHistory: [{ status: "active", changedAt: ago(days) }, { status, changedAt: ago(1) }],
  });

  const reports = await Report.insertMany([
    // The first two pairs are close enough to show up as matches.
    report(amira, "lost", "Max", "dog", "Croisé", "Brun et blanc", "male", "Tunis", "Avenue Habib Bourguiba, Tunis", ["earnest"], 3, "Max s'est échappé pendant l'orage. Il porte un collier rouge."),
    report(nour, "found", "", "dog", "Croisé", "Brun et blanc", "male", "Tunis", "Parc du Belvédère, Tunis", ["earnest"], 2, "Trouvé errant près du parc, très gentil."),
    report(salma, "lost", "Luna", "cat", "Siamois", "Beige et brun", "female", "La Marsa", "Corniche de La Marsa", ["siamese"], 5, "Craintive avec les inconnus."),
    report(mehdi, "found", "", "cat", "Siamois", "Beige et brun", "female", "La Marsa", "Gare de La Marsa", ["siamese"], 4, "Chatte siamoise aux yeux bleus, sans collier."),
    report(youssef, "lost", "Zeus", "dog", "Retriever croisé", "Crème", "male", "Ariana", "Cité Ennasr, Ariana", ["farm"], 8, "Répond à son nom.", { status: "in_progress" }),
    report(ines, "found", "", "cat", "Européen", "Noir", "unknown", "Sousse", "Médina de Sousse", ["shoes"], 1, "Chaton trouvé seul, très jeune."),
    report(karim, "lost", "Mimi", "cat", "Européen", "Gris", "female", "Sfax", "Route de Tunis, Sfax", ["window"], 11, "Elle sort rarement de la maison."),
    report(refuge, "found", "", "cat", "Européen", "Blanc et gris", "female", "Ariana", "Marché d'Ariana", ["playing"], 6, "Recueillie par le refuge avec son petit."),
    report(salma, "lost", "Rio", "dog", "Boxer", "Fauve", "male", "La Marsa", "Sidi Abdelaziz, La Marsa", ["boxer"], 30, "Retrouvé grâce au signalement, merci à tous.", resolved("found", 30)),
    report(mehdi, "found", "", "dog", "Croisé", "Noir et feu", "male", "Ben Arous", "Zone industrielle, Ben Arous", ["stick"], 22, "Le propriétaire a été retrouvé.", resolved("resolved", 22)),
  ]);

  const request = (requester, animal, status, days, message) => ({
    requester: requester._id,
    owner: animal.owner,
    animal: animal._id,
    status,
    message,
    ...dated(days),
  });
  await AdoptionRequest.insertMany([
    request(youssef, rex, "pending", 1, "J'ai un jardin et du temps pour lui."),
    request(nour, minou, "pending", 0, "Je cherche une compagne calme pour mon appartement."),
    request(mehdi, bella, "rejected", 4, "Je voudrais l'adopter."),
    request(amira, choco, "accepted", 20, "Nous serions ravis de l'accueillir."),
    request(salma, noisette, "accepted", 33, "Toute la famille est d'accord."),
    request(ines, plume, "pending", 2, "J'ai déjà un chat très gentil."),
  ]);

  const favorite = (user, animal) => ({ user: user._id, animal: animal._id });
  await Favorite.insertMany([
    favorite(amira, rex), favorite(amira, simba), favorite(nour, minou), favorite(nour, plume),
    favorite(youssef, bella), favorite(salma, rex), favorite(ines, caramel),
  ]);

  const chats = [
    await chat(youssef, refuge, rex, [
      [0, "Bonjour, Rex est-il toujours disponible ?"],
      [1, "Oui, vous pouvez venir le rencontrer samedi."],
      [0, "Parfait, je passerai vers 10h."],
    ], 1),
    await chat(nour, amira, minou, [
      [0, "Salut ! Minou s'entend bien avec les enfants ?"],
      [1, "Oui, elle est très douce avec eux."],
    ], 0),
    await chat(nour, amira, null, [
      [0, "Je crois avoir trouvé votre chien près du Belvédère."],
      [1, "Vraiment ? Il porte un collier rouge ?"],
      [0, "Oui, un collier rouge !"],
    ], 1),
    await chat(mehdi, salma, null, [
      [0, "J'ai vu une chatte siamoise près de la gare."],
      [1, "Merci, j'arrive tout de suite."],
    ], 3, false),
    await chat(spam, ines, null, [[0, "Envoyez-moi un acompte et je vous réserve un chiot."]], 6),
  ];

  // Users blocking each other: manage them under Profile > Blocked users.
  await User.updateOne({ _id: ines._id }, { $addToSet: { blockedUsers: spam._id } });
  await User.updateOne({ _id: amira._id }, { $addToSet: { blockedUsers: karim._id } });

  const flag = (reporter, targetType, target, reason, status, days) => ({
    reporter: reporter._id,
    targetType,
    targetId: target._id,
    reason,
    status,
    ...dated(days),
  });
  await Flag.insertMany([
    flag(ines, "user", spam, "Arnaque : demande un acompte.", "pending", 5),
    flag(amira, "animal", rocky, "Informations trompeuses", "pending", 2),
    flag(salma, "report", reports[6], "Signalement en double", "reviewed", 8),
    flag(youssef, "animal", simba, "Animal non disponible", "dismissed", 6),
  ]);

  const [max, foundDog, luna] = reports;
  await notify(amira, "match", "Correspondance potentielle 🐾", "Un animal trouvé pourrait correspondre à votre signalement.", 2, false, { reportId: String(max._id), matchId: String(foundDog._id) });
  await notify(salma, "match", "Correspondance potentielle 🐾", "Un animal trouvé pourrait correspondre à votre signalement.", 4, true, { reportId: String(luna._id) });
  await notify(refuge, "adoption_status", "Nouvelle demande d'adoption", "Youssef souhaite adopter Rex.", 1, false, { animalId: String(rex._id) });
  await notify(amira, "adoption_status", "Nouvelle demande d'adoption", "Nour souhaite adopter Minou.", 0, false, { animalId: String(minou._id) });
  await notify(mehdi, "adoption_status", "Demande refusée", "Votre demande d'adoption pour Bella a été refusée.", 3, true);
  for (const c of chats.slice(0, 3)) {
    await notify(c.lastReceiver, "message", c.lastSender.firstName, c.lastText, 0, false, { conversationId: String(c.conversation._id) });
  }

  if (real) {
    const mine = await chat(refuge, real, bella, [
      [0, "Bonjour ! Avez-vous toujours envie de rencontrer Bella ?"],
      [1, "Oui, avec plaisir. Quand puis-je venir ?"],
      [0, "Dimanche matin au refuge, si cela vous convient."],
    ], 0);
    await chat(salma, real, caramel, [
      [0, "Bonjour, Caramel vous intéresse ?"],
      [1, "Elle est adorable. Est-elle vaccinée ?"],
      [0, "Oui, tous ses vaccins sont à jour."],
    ], 2, false);
    await Favorite.insertMany([favorite(real, rex), favorite(real, minou), favorite(real, plume)]);
    await AdoptionRequest.create(request(real, bella, "pending", 1, "Je serais heureux de rencontrer Bella."));
    await notify(real, "message", refuge.firstName, mine.lastText, 0, false, { conversationId: String(mine.conversation._id) });
    await notify(real, "nearby_report", "Signalement près de vous", "Un chien perdu a été signalé à Tunis.", 3, false, { reportId: String(max._id) });
  }

  return password;
}

async function run() {
  const args = process.argv.slice(2);
  const forEmail = args.find((a) => a.startsWith("--for="))?.slice(6);
  await connectDB();
  console.log("Database:", mongoose.connection.db.databaseName);

  const removed = await removeDemo();
  if (removed) console.log(`Removed earlier demo data (${removed} demo accounts).`);

  if (!args.includes("--remove")) {
    const password = await create(forEmail);
    const counts = {};
    for (const Model of [User, Animal, Report, AdoptionRequest, Favorite, Conversation, Message, Notification, Flag]) {
      counts[Model.modelName] = await Model.countDocuments();
    }
    console.log("Totals in the database:", counts);
    console.log(`Demo accounts: amira, youssef, salma, nour, refuge ... ${DOMAIN}`);
    console.log("Their password:", password);
  }
  await mongoose.disconnect();
}

run().catch((error) => {
  console.error("Demo seed failed:", error.message);
  process.exit(1);
});
