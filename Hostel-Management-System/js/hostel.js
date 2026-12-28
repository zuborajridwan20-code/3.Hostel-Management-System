// Hostel room and occupancy helper functions.
function getRoomOccupancy(roomNumber, residents) {
  return residents.filter(resident => resident.room.toLowerCase() === roomNumber.toLowerCase()).length;
}

function getAvailableBeds(room, residents) {
  return Math.max(0, Number(room.capacity) - getRoomOccupancy(room.roomNumber, residents));
}

function formatCurrency(amount) {
  return "৳" + Number(amount || 0).toLocaleString("en-BD");
}
