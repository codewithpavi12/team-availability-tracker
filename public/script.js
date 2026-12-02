const teamContainer = document.getElementById("teamContainer");

const totalMembers = document.getElementById("totalMembers");
const availableCount = document.getElementById("availableCount");
const busyCount = document.getElementById("busyCount");
const awayCount = document.getElementById("awayCount");

const refreshButton = document.getElementById("refreshButton");
const statusFilter = document.getElementById("statusFilter");

let allTeamMembers = [];

// Fetch team members from backend
async function loadTeamMembers() {
  try {
    const response = await fetch("/api/team");

    if (!response.ok) {
      throw new Error("Failed to fetch team members");
    }

    const team = await response.json();

allTeamMembers = team;

updateSummary(team);
applyFilter();

  } catch (error) {
    console.error(error);

    teamContainer.innerHTML = `
      <p class="loading">
        Unable to load team members.
      </p>
    `;
  }
}


// Display team members
function displayTeam(team) {

  teamContainer.innerHTML = "";

  team.forEach(member => {

    const card = document.createElement("div");

    card.className = "team-card";

    card.innerHTML = `
      <h3>${member.name}</h3>

      <p class="team-role">
        ${member.role}
      </p>

      <span class="status-badge status-${member.status}">
        ${getStatusIcon(member.status)} ${member.status}
      </span>

      <div class="status-buttons">

        <button onclick="changeStatus(${member.id}, 'Available')">
          🟢 Available
        </button>

        <button onclick="changeStatus(${member.id}, 'Busy')">
          🟡 Busy
        </button>

        <button onclick="changeStatus(${member.id}, 'Away')">
          🔴 Away
        </button>

      </div>
    `;

    teamContainer.appendChild(card);
  });
}


// Get icon for status
function getStatusIcon(status) {

  if (status === "Available") {
    return "🟢";
  }

  if (status === "Busy") {
    return "🟡";
  }

  return "🔴";
}


// Update team member status
async function changeStatus(id, status) {

  try {

    const response = await fetch(
      `/api/team/${id}/status`,
      {
        method: "PUT",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          status: status
        })
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update status");
    }

    // Reload the latest data
    loadTeamMembers();

  } catch (error) {

    console.error(error);

    alert("Unable to update status.");
  }
}


// Update summary numbers
function updateSummary(team) {

  totalMembers.textContent = team.length;

  const available = team.filter(
    member => member.status === "Available"
  ).length;

  const busy = team.filter(
    member => member.status === "Busy"
  ).length;

  const away = team.filter(
    member => member.status === "Away"
  ).length;

  availableCount.textContent = available;
  busyCount.textContent = busy;
  awayCount.textContent = away;
}
function applyFilter() {

  const selectedStatus = statusFilter.value;

  if (selectedStatus === "All") {
    displayTeam(allTeamMembers);
    return;
  }

  const filteredTeam = allTeamMembers.filter(
    member => member.status === selectedStatus
  );

  displayTeam(filteredTeam);
}


// Status filter
statusFilter.addEventListener(
  "change",
  applyFilter
);


// Refresh button
refreshButton.addEventListener(
  "click",
  loadTeamMembers
);


// Automatic refresh every 5 seconds
setInterval(
  loadTeamMembers,
  5000
);


// Load data when page opens
loadTeamMembers();

