const express = require("express");
const cors = require("cors");
const { randomUUID } = require("crypto");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: "10kb" }));

const hotels = [
  {
    id: "azure-bay",
    name: "Azure Bay Resort",
    location: "Bali, Indonesia",
    price: 189,
    rating: 4.9,
    reviews: 284,
    description: "Wake up to ocean views, then unwind in a private infinity pool.",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=85",
    amenities: ["Ocean view", "Pool", "Breakfast"],
  },
  {
    id: "the-cedar",
    name: "The Cedar House",
    location: "Kyoto, Japan",
    price: 142,
    rating: 4.8,
    reviews: 196,
    description: "A peaceful hideaway blending thoughtful design with local charm.",
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85",
    amenities: ["Garden", "Spa", "Free Wi-Fi"],
  },
  {
    id: "casa-sol",
    name: "Casa Sol Boutique Hotel",
    location: "Lisbon, Portugal",
    price: 126,
    rating: 4.7,
    reviews: 312,
    description: "A sunlit city stay just steps from Lisbon's lively old town.",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85",
    amenities: ["City center", "Rooftop", "Breakfast"],
  },
  {
    id: "north-star",
    name: "North Star Lodge",
    location: "Banff, Canada",
    price: 215,
    rating: 4.9,
    reviews: 158,
    description: "A cozy mountain retreat with big-window views of the Rockies.",
    image:
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=85",
    amenities: ["Mountain view", "Hot tub", "Fireplace"],
  },
];

const bookings = [];

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "my-hotel-booking-api" });
});

app.get("/api/hotels", (req, res) => {
  const destination = req.query.destination;
  const guests = req.query.guests;

  if (destination !== undefined && typeof destination !== "string") {
    return res.status(400).json({ error: "Destination must be a string." });
  }
  if (guests !== undefined && (!/^\d+$/.test(guests) || Number(guests) < 1 || Number(guests) > 10)) {
    return res.status(400).json({ error: "Guests must be a whole number between 1 and 10." });
  }

  const query = (destination || "").trim().toLowerCase();
  const results = hotels.filter((hotel) =>
    `${hotel.name} ${hotel.location}`.toLowerCase().includes(query),
  );
  res.json(results);
});

app.get("/api/bookings", (req, res) => {
  res.json(bookings);
});

app.post("/api/bookings", (req, res) => {
  const { hotelId, guestName, email, checkIn, checkOut, guests } = req.body || {};
  const hotel = hotels.find((item) => item.id === hotelId);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const isValidDate = (value) =>
    datePattern.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

  if (!hotel) {
    return res.status(400).json({ error: "Please choose a valid hotel." });
  }
  if (typeof guestName !== "string" || guestName.trim().length < 2 || guestName.trim().length > 100) {
    return res.status(400).json({ error: "Guest name must be between 2 and 100 characters." });
  }
  if (typeof email !== "string" || email.length > 254 || !emailPattern.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }
  if (!isValidDate(checkIn) || !isValidDate(checkOut) || checkOut <= checkIn) {
    return res.status(400).json({ error: "Please provide valid dates, with check-out after check-in." });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 10) {
    return res.status(400).json({ error: "Guests must be a whole number between 1 and 10." });
  }

  const booking = {
    id: randomUUID(),
    hotelId: hotel.id,
    hotelName: hotel.name,
    guestName: guestName.trim(),
    email: email.trim(),
    checkIn,
    checkOut,
    guests,
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);
  res.status(201).json(booking);
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  console.error(err);
  res.status(500).json({ error: "An unexpected server error occurred." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`My Hotel Booking API listening on port ${PORT}`);
});
