// Local Storage helpers.
const HOSTEL_STORAGE_KEY = "staywise_hostel_data_v1";

function loadHostelData() {
  try {
    const stored = JSON.parse(localStorage.getItem(HOSTEL_STORAGE_KEY) || "{}");
    return {
      residents: Array.isArray(stored.residents) ? stored.residents : [],
      rooms: Array.isArray(stored.rooms) ? stored.rooms : []
    };
  } catch (error) {
    console.error("Unable to load hostel data:", error);
    return { residents: [], rooms: [] };
  }
}

function saveHostelData(data) {
  localStorage.setItem(HOSTEL_STORAGE_KEY, JSON.stringify(data));
}
