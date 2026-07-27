import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAvailability, roomOccupancy } from "../lib/availability";
import { eachNightISO, diffNights, addDaysISO } from "../lib/dates";

const PRIVATE = { bookingUnit: "room" as const, capacity: 1 };
const DORM = { bookingUnit: "bed" as const, capacity: 6 };

test("dates: nuits et différence", () => {
  assert.deepEqual(eachNightISO("2026-08-01", "2026-08-04"), [
    "2026-08-01",
    "2026-08-02",
    "2026-08-03",
  ]);
  assert.equal(diffNights("2026-08-01", "2026-08-04"), 3);
  assert.equal(addDaysISO("2026-08-31", 1), "2026-09-01");
});

test("chambre privée : libre quand aucune réservation", () => {
  const r = checkAvailability(PRIVATE, 2, "2026-08-01", "2026-08-04", [], []);
  assert.equal(r.available, true);
});

test("chambre privée : occupée par une réservation qui chevauche", () => {
  const bookings = [{ checkIn: "2026-08-02", checkOut: "2026-08-05", adults: 2, children: 0 }];
  const r = checkAvailability(PRIVATE, 1, "2026-08-01", "2026-08-04", bookings, []);
  assert.equal(r.available, false);
});

test("chambre privée : séjours adjacents = OK (nuits demi-ouvertes)", () => {
  // Un client part le 04 au matin, un autre arrive le 04 : pas de conflit.
  const bookings = [{ checkIn: "2026-08-01", checkOut: "2026-08-04", adults: 2, children: 0 }];
  const r = checkAvailability(PRIVATE, 1, "2026-08-04", "2026-08-06", bookings, []);
  assert.equal(r.available, true);
});

test("chambre privée : blocage manuel rend indisponible", () => {
  const blocks = [{ startDate: "2026-08-02", endDate: "2026-08-03" }];
  const r = checkAvailability(PRIVATE, 1, "2026-08-01", "2026-08-04", [], blocks);
  assert.equal(r.available, false);
});

test("dortoir : 4 lits pris, 2 demandés = OK ; 3 demandés = complet", () => {
  const bookings = [{ checkIn: "2026-08-01", checkOut: "2026-08-04", adults: 4, children: 0 }];
  assert.equal(
    checkAvailability(DORM, 2, "2026-08-01", "2026-08-04", bookings, []).available,
    true
  );
  assert.equal(
    checkAvailability(DORM, 3, "2026-08-01", "2026-08-04", bookings, []).available,
    false
  );
});

test("dortoir : cumul de plusieurs réservations sur une même nuit", () => {
  const bookings = [
    { checkIn: "2026-08-01", checkOut: "2026-08-03", adults: 3, children: 0 },
    { checkIn: "2026-08-02", checkOut: "2026-08-04", adults: 2, children: 1 },
  ];
  // Nuit du 02 : 3 + 3 = 6 lits pris → complet pour 1 de plus.
  assert.equal(
    checkAvailability(DORM, 1, "2026-08-02", "2026-08-03", bookings, []).available,
    false
  );
  // Nuit du 03 : seulement la 2e réservation (3 lits) → 3 de libre.
  assert.equal(
    checkAvailability(DORM, 3, "2026-08-03", "2026-08-04", bookings, []).available,
    true
  );
});

test("dortoir : demande supérieure à la capacité totale", () => {
  const r = checkAvailability(DORM, 7, "2026-08-01", "2026-08-02", [], []);
  assert.equal(r.available, false);
});

test("dates invalides : départ avant arrivée", () => {
  const r = checkAvailability(PRIVATE, 1, "2026-08-05", "2026-08-02", [], []);
  assert.equal(r.available, false);
});

test("occupation nuit par nuit (calendrier)", () => {
  const bookings = [{ checkIn: "2026-08-01", checkOut: "2026-08-03", adults: 2, children: 0 }];
  const blocks = [{ startDate: "2026-08-04", endDate: "2026-08-04" }];
  const occ = roomOccupancy(DORM, "2026-08-01", "2026-08-05", bookings, blocks);
  assert.equal(occ.length, 4);
  assert.equal(occ[0].used, 2); // 01
  assert.equal(occ[2].used, 0); // 03
  assert.equal(occ[3].blocked, true); // 04
  assert.equal(occ[3].full, true);
});
