class Event {
  constructor(id, name, category, date, totalSeats, price) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.date = date;
    this.totalSeats = totalSeats;
    this.availableSeats = totalSeats;
    this.price = price;
    this.booked = 0;
  }

  bookSeats(count) {
    if (count > this.availableSeats) {
      throw new Error("Not enough seats available");
    }
    this.availableSeats -= count;
    this.booked += count;
  }

  cancelSeats(count) {
    this.availableSeats += count;
    this.booked -= count;
  }
}

Event.prototype.isAvailable = function () {
  return this.availableSeats > 0;
};

const createBooking = (id, user, event, seats) => ({
  id,
  user,
  event,
  seats,
  total: seats * event.price
});

let events = [];
let bookings = [];
let bookingId = 1;

function fetchEvents() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        new Event(1, "Music Night", "Music", "Apr 15, 2026", 100, 45),
        new Event(2, "Tech Conference", "Technology", "Apr 20, 2026", 200, 120),
        new Event(3, "Food Festival", "Food", "May 1, 2026", 150, 25),
        new Event(4, "Startup Meetup", "Technology", "May 10, 2026", 80, 35)
      ]);
    }, 500);
  });
}

async function init() {
  events = await fetchEvents();
  renderEvents(events);
  renderBookings();
  updateDashboard();
}

init();

//rendering events
function renderEvents(data) {
  const container = document.getElementById("events");
  container.innerHTML = "";

  data.forEach(event => {
    const card = document.createElement("div");
    card.className = "event-card";

    if (!event.isAvailable()) {
      card.classList.add("sold-out");
    }

    card.innerHTML = `
      <h3>${event.name}</h3>
      <span class="tag">${event.category}</span>
      <p> ${event.date}</p>
      <p> ${event.availableSeats} / ${event.totalSeats} seats</p>
      <p> $${event.price}</p>
      <button ${!event.isAvailable() ? "disabled" : ""}
        onclick="quickBook(${event.id})">
        Book Now
      </button>
    `;

    container.appendChild(card);
  });
}


function quickBook(eventId) {
  const user = prompt("Enter your name:");
  const seats = parseInt(prompt("Enter seats:"));

  try {
    if (!user) throw new Error("Name required");
    if (!seats || seats <= 0) throw new Error("Invalid seats");

    const event = events.find(e => e.id === eventId);
    event.bookSeats(seats);

    const booking = createBooking(
      `BK-${String(bookingId++).padStart(4, "0")}`,
      user,
      event,
      seats
    );

    bookings.push(booking);

    renderEvents(events);
    renderBookings();
    updateDashboard();

    alert("Booking confirmed!");
  } catch (err) {
    alert(err.message);
  }
}

//render bookings
function renderBookings() {
  const container = document.getElementById("bookings");
  container.innerHTML = "";

  bookings.forEach(b => {
    const div = document.createElement("div");
    div.className = "booking-item";

    div.innerHTML = `
      <strong>${b.id} — ${b.user}</strong>
      <p>${b.event.name} · ${b.seats} seat · $${b.total}</p>
      <button class="cancel-btn" onclick="cancelBooking('${b.id}')">✖ Cancel</button>
    `;

    container.appendChild(div);
  });
}

//cancel
function cancelBooking(id) {
  const index = bookings.findIndex(b => b.id === id);
  if (index === -1) return;

  const booking = bookings[index];
  booking.event.cancelSeats(booking.seats);

  bookings.splice(index, 1);

  renderBookings();
  renderEvents(events);
  updateDashboard();
}

//filtering
document.getElementById("search").addEventListener("input", filterEvents);
document.getElementById("categoryFilter").addEventListener("change", filterEvents);
document.getElementById("availableOnly").addEventListener("change", filterEvents);

function filterEvents() {
  const search = document.getElementById("search").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const availableOnly = document.getElementById("availableOnly").checked;

  let filtered = events.filter(e =>
    e.name.toLowerCase().includes(search)
  );

  if (category !== "All") {
    filtered = filtered.filter(e => e.category === category);
  }

  if (availableOnly) {
    filtered = filtered.filter(e => e.isAvailable());
  }

  renderEvents(filtered);
}

//dashboard
function updateDashboard() {
  const totalEvents = events.length;
  const totalBookings = bookings.length;
  const totalSeats = bookings.reduce((sum, b) => sum + b.seats, 0);
  const revenue = bookings.reduce((sum, b) => sum + b.total, 0);

  const topEvent = events.reduce((max, e) =>
    e.booked > (max?.booked || 0) ? e : max
  , null);

  document.getElementById("dashboard").innerHTML = `
    <div class="dashboard-box">
      <h4>Events</h4>
      <p>${totalEvents}</p>
    </div>
    <div class="dashboard-box">
      <h4>Bookings</h4>
      <p>${totalBookings}</p>
    </div>
    <div class="dashboard-box">
      <h4>Seats Booked</h4>
      <p>${totalSeats}</p>
    </div>
    <div class="dashboard-box">
      <h4>Top Event</h4>
      <p>${topEvent ? topEvent.name : "N/A"}</p>
    </div>
    <div class="dashboard-box">
      <h4>Revenue</h4>
      <p>$${revenue}</p>
    </div>
  `;
}