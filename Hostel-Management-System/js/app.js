// Main StayWise application.
const el = id => document.getElementById(id);
let data = loadHostelData();
let residents = data.residents;
let rooms = data.rooms;
let editingResidentId = null;
let selectedResidentId = null;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function persist() {
  saveHostelData({ residents, rooms });
  render();
}
function render() {
  const query = el("searchInput").value.trim().toLowerCase();
  const filter = el("statusFilter").value;
  const filtered = residents.filter(r => {
    const matches = !query || [r.name, r.residentId, r.room, r.phone].some(v => String(v).toLowerCase().includes(query));
    return matches && (!filter || r.paymentStatus === filter);
  });

  el("residentTable").innerHTML = filtered.length ? filtered.map(r => `
    <tr>
      <td><div class="resident-name">${escapeHTML(r.name)}</div><div class="resident-date">Joined ${escapeHTML(r.joiningDate || "not specified")}</div></td>
      <td>${escapeHTML(r.residentId)}</td><td>${escapeHTML(r.room)}</td><td>${escapeHTML(r.phone)}</td>
      <td>${formatCurrency(r.rent)}</td>
      <td><span class="pill ${r.paymentStatus === "Paid" ? "paid" : "due"}">${r.paymentStatus}</span></td>
      <td><div class="actions"><button class="action-btn" data-action="view" data-id="${r.id}">View</button><button class="action-btn" data-action="edit" data-id="${r.id}">Edit</button><button class="action-btn" data-action="delete" data-id="${r.id}">Delete</button></div></td>
    </tr>`).join("") : '<tr><td colspan="7" class="empty">No matching resident records found.</td></tr>';

  const due = residents.filter(r => r.paymentStatus === "Due").reduce((sum, r) => sum + Number(r.rent), 0);
  const occupied = residents.length;
  el("totalResidents").textContent = residents.length;
  el("totalRooms").textContent = rooms.length;
  el("occupiedBeds").textContent = occupied;
  el("paymentsDue").textContent = formatCurrency(due);
  el("recordCount").textContent = `Showing ${filtered.length} of ${residents.length} records`;

  el("roomGrid").innerHTML = rooms.length ? rooms.map(room => {
    const occupancy = getRoomOccupancy(room.roomNumber, residents);
    const available = getAvailableBeds(room, residents);
    const percent = Math.min(100, occupancy / Number(room.capacity) * 100);
    return `<article class="room-card">
      <div class="room-card-head"><h3>Room ${escapeHTML(room.roomNumber)}</h3><span class="room-type">${escapeHTML(room.roomType)}</span></div>
      <p>${occupancy} occupied · ${available} available</p><p>Capacity: ${room.capacity} beds</p><p>Rent per bed: ${formatCurrency(room.rent)}</p>
      <div class="capacity-bar"><div class="capacity-fill" style="width:${percent}%"></div></div>
    </article>`;
  }).join("") : '<p class="empty">No rooms added yet. Click “Add Room” to create room records.</p>';
}

function openResidentForm(resident = null) {
  editingResidentId = resident ? resident.id : null;
  const form = el("residentForm");
  form.reset();
  el("residentFormTitle").textContent = resident ? "Edit Resident" : "Add Resident";
  if (resident) {
    form.elements.name.value = resident.name;
    form.elements.residentId.value = resident.residentId;
    form.elements.phone.value = resident.phone;
    form.elements.room.value = resident.room;
    form.elements.rent.value = resident.rent;
    form.elements.paymentStatus.value = resident.paymentStatus;
    form.elements.joiningDate.value = resident.joiningDate || "";
  }
  el("residentDialog").showModal();
}
function openResidentDetails(id) {
  const resident = residents.find(r => r.id === id);
  if (!resident) return;
  selectedResidentId = id;
  el("residentDetails").innerHTML = `<div class="details-grid">
    <div class="detail-box"><span>Full Name</span><strong>${escapeHTML(resident.name)}</strong></div>
    <div class="detail-box"><span>Resident ID</span><strong>${escapeHTML(resident.residentId)}</strong></div>
    <div class="detail-box"><span>Room Number</span><strong>${escapeHTML(resident.room)}</strong></div>
    <div class="detail-box"><span>Phone</span><strong>${escapeHTML(resident.phone)}</strong></div>
    <div class="detail-box"><span>Monthly Rent</span><strong>${formatCurrency(resident.rent)}</strong></div>
    <div class="detail-box"><span>Payment Status</span><strong>${resident.paymentStatus}</strong></div>
    <div class="detail-box full"><span>Joining Date</span><strong>${escapeHTML(resident.joiningDate || "Not specified")}</strong></div>
  </div>`;
  el("togglePaymentBtn").textContent = resident.paymentStatus === "Paid" ? "Mark as Due" : "Mark as Paid";
  el("detailsDialog").showModal();
}
function exportCSV() {
  if (!residents.length) return alert("There are no resident records to export.");
  const rows = [["Name","Resident ID","Phone","Room","Monthly Rent","Payment Status","Joining Date"]];
  residents.forEach(r => rows.push([r.name,r.residentId,r.phone,r.room,r.rent,r.paymentStatus,r.joiningDate]));
  const csv = rows.map(row => row.map(value => `"${String(value ?? "").replace(/"/g,'""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = "hostel-residents.csv"; link.click();
  URL.revokeObjectURL(url);
}

el("addResidentBtn").addEventListener("click", () => openResidentForm());
el("closeResidentDialog").addEventListener("click", () => el("residentDialog").close());
el("cancelResidentDialog").addEventListener("click", () => el("residentDialog").close());
el("residentForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const residentId = form.elements.residentId.value.trim();
  const roomNumber = form.elements.room.value.trim();
  if (residents.some(r => r.residentId.toLowerCase() === residentId.toLowerCase() && r.id !== editingResidentId)) {
    return alert("This Resident ID already exists.");
  }
  const room = rooms.find(r => r.roomNumber.toLowerCase() === roomNumber.toLowerCase());
  const currentOccupancy = getRoomOccupancy(roomNumber, residents);
  const editingSameRoom = residents.find(r => r.id === editingResidentId)?.room.toLowerCase() === roomNumber.toLowerCase();
  if (room && !editingSameRoom && currentOccupancy >= Number(room.capacity)) {
    return alert("This room is full. Please choose another room.");
  }
  const record = {
    id: editingResidentId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    name: form.elements.name.value.trim(),
    residentId,
    phone: form.elements.phone.value.trim(),
    room: roomNumber,
    rent: Number(form.elements.rent.value),
    paymentStatus: form.elements.paymentStatus.value,
    joiningDate: form.elements.joiningDate.value
  };
  residents = editingResidentId ? residents.map(r => r.id === editingResidentId ? record : r) : [...residents, record];
  el("residentDialog").close();
  persist();
});

el("addRoomBtn").addEventListener("click", () => { el("roomForm").reset(); el("roomDialog").showModal(); });
el("closeRoomDialog").addEventListener("click", () => el("roomDialog").close());
el("cancelRoomDialog").addEventListener("click", () => el("roomDialog").close());
el("roomForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const roomNumber = form.elements.roomNumber.value.trim();
  if (rooms.some(r => r.roomNumber.toLowerCase() === roomNumber.toLowerCase())) return alert("This room number already exists.");
  rooms.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    roomNumber,
    capacity: Number(form.elements.capacity.value),
    rent: Number(form.elements.rent.value),
    roomType: form.elements.roomType.value
  });
  el("roomDialog").close();
  persist();
});

el("residentTable").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const {action,id} = button.dataset;
  const resident = residents.find(r => r.id === id);
  if (action === "view") openResidentDetails(id);
  if (action === "edit") openResidentForm(resident);
  if (action === "delete" && confirm("Delete this resident record?")) {
    residents = residents.filter(r => r.id !== id);
    persist();
  }
});
el("togglePaymentBtn").addEventListener("click", () => {
  const resident = residents.find(r => r.id === selectedResidentId);
  if (!resident) return;
  resident.paymentStatus = resident.paymentStatus === "Paid" ? "Due" : "Paid";
  el("detailsDialog").close();
  persist();
});
el("closeDetailsDialog").addEventListener("click", () => el("detailsDialog").close());
el("doneDetailsBtn").addEventListener("click", () => el("detailsDialog").close());
el("searchInput").addEventListener("input", render);
el("statusFilter").addEventListener("change", render);
el("exportBtn").addEventListener("click", exportCSV);

el("sampleDataBtn").addEventListener("click", () => {
  if ((residents.length || rooms.length) && !confirm("Replace current data with sample data?")) return;
  rooms = [
    {id:"room-a101",roomNumber:"A-101",capacity:4,rent:4500,roomType:"Shared"},
    {id:"room-a102",roomNumber:"A-102",capacity:2,rent:6000,roomType:"Double"},
    {id:"room-b201",roomNumber:"B-201",capacity:1,rent:8500,roomType:"Single"}
  ];
  residents = [
    {id:"resident-1",name:"Nusrat Jahan",residentId:"HST-1001",phone:"01700000001",room:"A-101",rent:4500,paymentStatus:"Paid",joiningDate:"2026-01-10"},
    {id:"resident-2",name:"Tanvir Hasan",residentId:"HST-1002",phone:"01800000002",room:"A-101",rent:4500,paymentStatus:"Due",joiningDate:"2026-02-01"},
    {id:"resident-3",name:"Ayesha Rahman",residentId:"HST-1003",phone:"01900000003",room:"A-102",rent:6000,paymentStatus:"Paid",joiningDate:"2026-03-12"}
  ];
  persist();
});

render();
