/**
 * Room Service — Business Logic Layer
 * --------------------------------------
 * Manages operations on the "rooms" Firestore collection.
 */

const { db } = require("../config/firebase.config");

const ROOMS_COLLECTION = "rooms";

/**
 * createRoom
 * -----------
 * Creates a new room in the system.
 * 
 * @param {Object} data 
 * @param {string} data.name     - e.g. "Hall A", "Room 402"
 * @param {string} data.type     - "lecture" | "multipurpose"
 * @param {number} data.capacity - Max number of attendees
 * @param {string} data.location - Where it is located
 */
const createRoom = async (data) => {
  // Validate type
  const allowedTypes = ["lecture", "multipurpose"];
  if (!allowedTypes.includes(data.type)) {
    const error = new Error(`Type must be one of: ${allowedTypes.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  // Create document ref and save
  const roomRef = db.collection(ROOMS_COLLECTION).doc();
  
  const roomPayload = {
    roomId: roomRef.id,
    name: data.name,
    type: data.type,
    capacity: Number(data.capacity) || 0,
    location: data.location || "Main Building",
    createdAt: new Date().toISOString(),
  };

  await roomRef.set(roomPayload);
  return roomPayload;
};

/**
 * deleteRoom
 */
const deleteRoom = async (roomId) => {
  await db.collection(ROOMS_COLLECTION).doc(roomId).delete();
  return true;
};

/**
 * getAllRooms
 * -----------
 * Returns all available rooms. 
 * Can be accessed by any approved user (staff, secretary, admin)
 * to view the academy's facilities.
 */
const getAllRooms = async () => {
  const snapshot = await db.collection(ROOMS_COLLECTION).orderBy("name", "asc").get();
  return snapshot.docs.map(doc => doc.data());
};

/**
 * updateRoom
 */
const updateRoom = async (roomId, updateData) => {
  const roomRef = db.collection(ROOMS_COLLECTION).doc(roomId);
  await roomRef.update(updateData);
  return { roomId, ...updateData };
};

/**
 * getAvailableRooms

 * Query rooms, then cross-reference with 'confirmed' bookings for specific date and timeSlot.
 */
const getAvailableRooms = async (date, timeSlot) => {
  // Get all rooms
  const roomsSnapshot = await db.collection(ROOMS_COLLECTION).get();
  const allRooms = roomsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  // Get conflicting bookings
  const bookingsSnapshot = await db.collection("bookings")
    .where("date", "==", date)
    .where("timeSlot", "==", timeSlot)
    .where("status", "==", "confirmed")
    .get();

  const bookedRoomIds = bookingsSnapshot.docs.map(doc => doc.data().roomId);

  // Return rooms that are NOT booked
  return allRooms.filter(room => !bookedRoomIds.includes(room.id));
};

module.exports = { createRoom, getAllRooms, deleteRoom, getAvailableRooms, updateRoom };
