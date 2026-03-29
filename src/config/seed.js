/**
 * resvaspot/backend/src/config/seed.js
 * ─────────────────────────────────────────────────────────────
 * Populates MongoDB with sample data that exactly matches the
 * hardcoded data in the frontend JS files:
 *
 *   booking.js  → Anna Rivera, Jamal Hayes, Lina Brooks
 *   calendar.js → bookedAppointments on 2026-03-04, 03-10, etc.
 *   chat.js     → John (Barber) conversation
 *
 * Run once:
 *   cd backend && npm run seed
 *
 * ⚠️  WARNING: Clears ALL existing data before inserting.
 * ─────────────────────────────────────────────────────────────
 */

require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const mongoose   = require("mongoose");
const User       = require("../models/User");
const Service    = require("../models/Service");
const Booking    = require("../models/Booking");
const Product    = require("../models/Product");
const { Conversation, Message } = require("../models/Message");
const {
  formatMongoConnectionError,
  getMongoOptions,
  getMongoUri,
} = require("./mongo");

// ── 1. USERS ──────────────────────────────────────────────────
// Matches names from booking.js, calendar.js, and chat.js
const USERS = [
  // Students
  { name: "Anna Rivera",  email: "anna@campus.edu",   password: "password123", role: "student" },
  { name: "Jamal Hayes",  email: "jamal@campus.edu",  password: "password123", role: "student" },
  { name: "Lina Brooks",  email: "lina@campus.edu",   password: "password123", role: "student" },
  { name: "Mason Lee",    email: "mason@campus.edu",  password: "password123", role: "student" },
  { name: "Ava Collins",  email: "avac@campus.edu",   password: "password123", role: "student" },
  { name: "Noah Grant",   email: "noah@campus.edu",   password: "password123", role: "student" },
  { name: "Sofia Kim",    email: "sofia@campus.edu",  password: "password123", role: "student" },
  { name: "Ivy Turner",   email: "ivy@campus.edu",    password: "password123", role: "student" },
  // Test student login
  { name: "Test Student", email: "student@campus.edu", password: "password123", role: "student" },

  // Providers — match names from booking.js
  {
    name: "Jordan Stone",
    email: "jordan@campus.edu",
    password: "password123",
    role: "provider",
    providerProfile: {
      category: "Facial Artistry",
      bio: "Expert in hydrating facials and skin treatments for students.",
      rating: 4.9,
      reviewCount: 38,
      location: "Glow Studio",
      photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
    },
  },
  {
    name: "Ava Reed",
    email: "ava@campus.edu",
    password: "password123",
    role: "provider",
    providerProfile: {
      category: "Barbering",
      bio: "Known for precision fades, dependable schedules, and quick communication during busy campus weeks.",
      rating: 4.8,
      reviewCount: 54,
      location: "Studio 12",
      photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    },
  },
  {
    name: "Mia Lane",
    email: "mia@campus.edu",
    password: "password123",
    role: "provider",
    providerProfile: {
      category: "Manicure",
      bio: "Specialising in classic and gel manicures for campus students.",
      rating: 4.9,
      reviewCount: 29,
      location: "Nail Lounge",
      photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=300&q=80",
    },
  },
  {
    name: "John (Barber)",
    email: "johnbarber@campus.edu",
    password: "password123",
    role: "provider",
    providerProfile: {
      category: "Barbering",
      bio: "Fresh cuts, clean lines. Available Monday to Saturday.",
      rating: 4.7,
      reviewCount: 61,
      location: "Barber Block C",
      photo: "https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?auto=format&fit=crop&w=300&q=80",
    },
  },
  // Test provider login
  {
    name: "Test Provider",
    email: "provider@campus.edu",
    password: "password123",
    role: "provider",
    providerProfile: {
      category: "Barbering",
      bio: "Demo provider account.",
      rating: 4.5,
      reviewCount: 10,
      location: "On-Campus",
    },
  },

  // Admin
  { name: "Admin User", email: "admin@resvaspot.com", password: "admin1234", role: "admin" },
];

// ── 2. SERVICES ────────────────────────────────────────────────
// Built dynamically after users are created
const buildServices = (providerMap) => [
  {
    provider: providerMap["jordan@campus.edu"],
    title: "Hydrating Facial",
    description: "A deep-cleanse hydrating facial tailored for student skin, using plant-based products.",
    category: "Facial Artistry",
    price: 45,
    duration: 60,
    location: "On-Campus",
    locationDetail: "Glow Studio",
    bookingCount: 12,
    rating: { average: 4.9, count: 38 },
  },
  {
    provider: providerMap["ava@campus.edu"],
    title: "Barbering Session",
    description: "Precision fades, beard shaping, and line-ups by campus favourite Ava Reed.",
    category: "Barbering",
    price: 25,
    duration: 45,
    location: "On-Campus",
    locationDetail: "Studio 12",
    bookingCount: 54,
    rating: { average: 4.8, count: 54 },
  },
  {
    provider: providerMap["mia@campus.edu"],
    title: "Classic Manicure",
    description: "Clean, shaped, polished. A classic campus manicure done right.",
    category: "Manicure",
    price: 20,
    duration: 30,
    location: "On-Campus",
    locationDetail: "Nail Lounge",
    bookingCount: 29,
    rating: { average: 4.9, count: 29 },
  },
  {
    provider: providerMap["jordan@campus.edu"],
    title: "Laundry Care Package",
    description: "Wash, dry, and fold service — 5kg bundle. Pickup and delivery around your schedule.",
    category: "Laundry",
    price: 15,
    duration: 120,
    location: "On-Campus",
    locationDetail: "Block A Laundry",
    bookingCount: 18,
    rating: { average: 4.6, count: 18 },
  },
  {
    provider: providerMap["ava@campus.edu"],
    title: "Knotless Braids",
    description: "Long-lasting knotless braids for students who want a clean protective style.",
    category: "Braiding",
    price: 60,
    duration: 180,
    location: "On-Campus",
    locationDetail: "Studio 12",
    bookingCount: 21,
    rating: { average: 4.7, count: 21 },
  },
];

// ── 3. BOOKINGS ────────────────────────────────────────────────
// Matches booking.js hardcoded data exactly
const buildBookings = (userMap, serviceMap) => {
  const today    = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

  return [
    {
      client:   userMap["anna@campus.edu"],
      provider: userMap["jordan@campus.edu"],
      service:  serviceMap["Hydrating Facial"],
      snapshot: {
        serviceName:    "Hydrating Facial",
        category:       "Beauty",
        price:          45,
        duration:       60,
        providerName:   "Jordan Stone",
        providerPhoto:  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.9",
        location:       "Glow Studio",
      },
      scheduledDate: today,
      scheduledTime: "10:00 AM",
      status:        "Confirmed",
      paymentStatus: "paid",
    },
    {
      client:   userMap["jamal@campus.edu"],
      provider: userMap["ava@campus.edu"],
      service:  serviceMap["Barbering Session"],
      snapshot: {
        serviceName:    "Barbering Session",
        category:       "Grooming",
        price:          25,
        duration:       45,
        providerName:   "Ava Reed",
        providerPhoto:  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.8",
        location:       "Studio 12",
      },
      scheduledDate: today,
      scheduledTime: "1:30 PM",
      status:        "Pending",
      paymentStatus: "unpaid",
    },
    {
      client:   userMap["lina@campus.edu"],
      provider: userMap["mia@campus.edu"],
      service:  serviceMap["Classic Manicure"],
      snapshot: {
        serviceName:    "Classic Manicure",
        category:       "Beauty",
        price:          20,
        duration:       30,
        providerName:   "Mia Lane",
        providerPhoto:  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.9",
        location:       "Nail Lounge",
      },
      scheduledDate: tomorrow,
      scheduledTime: "4:15 PM",
      status:        "Confirmed",
      paymentStatus: "paid",
    },
    // Calendar-specific bookings (matching calendar.js bookedAppointments exactly)
    {
      client:   userMap["anna@campus.edu"],
      provider: userMap["jordan@campus.edu"],
      service:  serviceMap["Hydrating Facial"],
      snapshot: {
        serviceName: "Hydrating Facial", category: "Beauty", price: 45, duration: 60,
        providerName: "Jordan Stone",
        providerPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.9", location: "Glow Studio",
      },
      scheduledDate: new Date("2026-03-04"),
      scheduledTime: "10:00 AM",
      status: "Confirmed", paymentStatus: "paid",
    },
    {
      client:   userMap["mason@campus.edu"],
      provider: userMap["mia@campus.edu"],
      service:  serviceMap["Classic Manicure"],
      snapshot: {
        serviceName: "Classic Manicure", category: "Beauty", price: 20, duration: 30,
        providerName: "Mia Lane",
        providerPhoto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.9", location: "Nail Lounge",
      },
      scheduledDate: new Date("2026-03-04"),
      scheduledTime: "2:30 PM",
      status: "Confirmed", paymentStatus: "paid",
    },
    {
      client:   userMap["jamal@campus.edu"],
      provider: userMap["ava@campus.edu"],
      service:  serviceMap["Barbering Session"],
      snapshot: {
        serviceName: "Barbering Session", category: "Grooming", price: 25, duration: 45,
        providerName: "Ava Reed",
        providerPhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.8", location: "Studio 12",
      },
      scheduledDate: new Date("2026-03-10"),
      scheduledTime: "11:30 AM",
      status: "Confirmed", paymentStatus: "paid",
    },
    {
      client:   userMap["lina@campus.edu"],
      provider: userMap["jordan@campus.edu"],
      service:  serviceMap["Laundry Care Package"],
      snapshot: {
        serviceName: "Laundry Care Package", category: "Laundry", price: 15, duration: 120,
        providerName: "Jordan Stone",
        providerPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.9", location: "Block A Laundry",
      },
      scheduledDate: new Date("2026-03-14"),
      scheduledTime: "9:15 AM",
      status: "Confirmed", paymentStatus: "paid",
    },
    {
      client:   userMap["avac@campus.edu"],
      provider: userMap["jordan@campus.edu"],
      service:  serviceMap["Hydrating Facial"],
      snapshot: {
        serviceName: "Hydrating Facial", category: "Beauty", price: 45, duration: 60,
        providerName: "Jordan Stone",
        providerPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.9", location: "Glow Studio",
      },
      scheduledDate: new Date("2026-03-14"),
      scheduledTime: "1:00 PM",
      status: "Confirmed", paymentStatus: "unpaid",
    },
    {
      client:   userMap["noah@campus.edu"],
      provider: userMap["ava@campus.edu"],
      service:  serviceMap["Barbering Session"],
      snapshot: {
        serviceName: "Barbering Session", category: "Grooming", price: 25, duration: 45,
        providerName: "Ava Reed",
        providerPhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.8", location: "Studio 12",
      },
      scheduledDate: new Date("2026-03-21"),
      scheduledTime: "3:00 PM",
      status: "Confirmed", paymentStatus: "paid",
    },
    {
      client:   userMap["sofia@campus.edu"],
      provider: userMap["mia@campus.edu"],
      service:  serviceMap["Classic Manicure"],
      snapshot: {
        serviceName: "Classic Manicure", category: "Beauty", price: 20, duration: 30,
        providerName: "Mia Lane",
        providerPhoto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.9", location: "Nail Lounge",
      },
      scheduledDate: new Date("2026-03-27"),
      scheduledTime: "12:45 PM",
      status: "Confirmed", paymentStatus: "paid",
    },
    {
      client:   userMap["ivy@campus.edu"],
      provider: userMap["jordan@campus.edu"],
      service:  serviceMap["Hydrating Facial"],
      snapshot: {
        serviceName: "Hydrating Facial", category: "Beauty", price: 45, duration: 60,
        providerName: "Jordan Stone",
        providerPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
        providerRating: "4.9", location: "Glow Studio",
      },
      scheduledDate: new Date("2026-03-27"),
      scheduledTime: "4:30 PM",
      status: "Confirmed", paymentStatus: "unpaid",
    },
  ];
};

// ── 4. PRODUCTS ────────────────────────────────────────────────
// Matches the categories used in marketplace.html filter chips
const PRODUCTS = [
  { name: "Moisture Shampoo (500ml)",       category: "hair",      price: 22.00, stock: 40, badge: "Best Seller" },
  { name: "Deep Conditioner Mask",          category: "hair",      price: 18.50, stock: 30, badge: null },
  { name: "Edge Control Gel",               category: "hair",      price: 12.00, stock: 60, badge: null },
  { name: "Matte Clay Pomade",              category: "barbering", price: 16.00, stock: 35, badge: null },
  { name: "Beard Oil (Sandalwood)",         category: "barbering", price: 19.00, stock: 28, badge: "Popular" },
  { name: "Razor Bump Serum",               category: "barbering", price: 14.00, stock: 20, badge: null },
  { name: "Vitamin C Face Serum",           category: "skincare",  price: 32.00, stock: 15, badge: "New" },
  { name: "SPF 50 Sunscreen",               category: "skincare",  price: 25.00, stock: 22, badge: null },
  { name: "Hydrating Toner",                category: "skincare",  price: 20.00, stock: 18, badge: null },
  { name: "Gel Polish — Nude Collection",   category: "nails",     price: 11.00, stock: 50, badge: null },
  { name: "Cuticle Oil Pen",                category: "nails",     price: 8.00,  stock: 65, badge: null },
  { name: "Eco Laundry Detergent Pods",     category: "laundry",   price: 14.00, stock: 80, badge: null },
  { name: "Dryer Balls (3-Pack)",           category: "laundry",   price: 10.00, stock: 90, badge: null },
  { name: "Mesh Laundry Bag Set",           category: "accessories",price: 9.00, stock: 70, badge: null },
  { name: "Travel Toiletry Organiser",      category: "accessories",price: 17.00,stock: 25, badge: "New" },
];

// ── SEED ───────────────────────────────────────────────────────
async function seed() {
  let exitCode = 0;

  try {
    const mongoUri = getMongoUri({ allowLocalFallback: true });

    await mongoose.connect(mongoUri, getMongoOptions());
    console.log("✅ Connected to MongoDB\n");

    // Clear collections
    await Promise.all([
      User.deleteMany(),
      Service.deleteMany(),
      Booking.deleteMany(),
      Product.deleteMany(),
      Conversation.deleteMany(),
      Message.deleteMany(),
    ]);
    console.log("🗑️  Cleared all collections");

    // Insert users
    const users = await User.create(USERS);
    console.log(`👥  Created ${users.length} users`);

    // Build lookup maps
    const userMap    = {};
    const serviceMap = {};
    users.forEach((u) => { userMap[u.email] = u._id; });

    // Insert services
    const serviceData = buildServices(userMap);
    const services    = await Service.create(serviceData);
    console.log(`🛠️  Created ${services.length} services`);
    services.forEach((s) => { serviceMap[s.title] = s._id; });

    // Insert bookings
    const bookingData = buildBookings(userMap, serviceMap);
    const bookings    = await Booking.create(bookingData);
    console.log(`📅  Created ${bookings.length} bookings`);

    // Insert products
    const providerIds = users.filter((u) => u.role === "provider").map((u) => u._id);
    const products = await Product.create(
      PRODUCTS.map((p, i) => ({
        ...p,
        seller: providerIds[i % providerIds.length],
      }))
    );
    console.log(`🛍️  Created ${products.length} products`);

    // Insert a sample chat conversation (matches chat.js)
    const studentId = userMap["student@campus.edu"];
    const johnId    = userMap["johnbarber@campus.edu"];

    const convo = await Conversation.create({
      participants: [studentId, johnId],
      lastMessage: {
        text:     "Perfect, I will keep everything ready for your appointment.",
        sentAt:   new Date(),
        senderId: johnId,
      },
    });

    await Message.create([
      {
        conversation: convo._id,
        sender:       studentId,
        text:         "Hi John, can I change my appointment to 2:00 PM tomorrow?",
        readBy:       [studentId, johnId],
      },
      {
        conversation: convo._id,
        sender:       johnId,
        text:         "Absolutely, I can update that for you.",
        readBy:       [studentId, johnId],
      },
      {
        conversation: convo._id,
        sender:       studentId,
        text:         "Great, thanks so much!",
        readBy:       [studentId, johnId],
      },
      {
        conversation: convo._id,
        sender:       johnId,
        text:         "Perfect, I will keep everything ready for your appointment.",
        readBy:       [studentId, johnId],
      },
    ]);
    console.log(`💬  Created sample conversation with 4 messages`);

    console.log("\n✨  Seed complete!\n");
    console.log("── Test Accounts ───────────────────────────────────────");
    console.log("  student@campus.edu    / password123  (student)");
    console.log("  provider@campus.edu   / password123  (provider)");
    console.log("  admin@resvaspot.com   / admin1234    (admin)");
    console.log("────────────────────────────────────────────────────────\n");
  } catch (err) {
    exitCode = 1;
    console.error("❌ Seed failed");
    console.error(formatMongoConnectionError(err, getMongoUri({ allowLocalFallback: true })));
  } finally {
    await mongoose.connection.close();
    process.exit(exitCode);
  }
}

seed();
