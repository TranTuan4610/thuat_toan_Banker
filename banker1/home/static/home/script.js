// Get main elements
const form = document.getElementById("banker-form");
const buildBtn = document.getElementById("build-btn");

// Inputs for size
const processCountInput = document.getElementById("process-count");
const resourceCountInput = document.getElementById("resource-count");

// Containers for matrices
const allocationContainer = document.getElementById("allocation-container");
const maxContainer = document.getElementById("max-container");
const availableContainer = document.getElementById("available-container");

// Result UI
const statusBadge = document.getElementById("status-badge");
const resultMessage = document.getElementById("result-message");
const sequenceText = document.getElementById("sequence-text");


// Build all input tables based on n and m
function buildTables() {
    const n = Number(processCountInput.value);
    const m = Number(resourceCountInput.value);

    allocationContainer.innerHTML = createMatrix(n, m, "allocation");
    maxContainer.innerHTML = createMatrix(n, m, "max");
    availableContainer.innerHTML = createAvailable(m);
}


// Create matrix (Allocation / Max)
function createMatrix(n, m, prefix) {
    let html = "<table>";

    for (let i = 0; i < n; i++) {
        html += "<tr>";
        for (let j = 0; j < m; j++) {
            html += `<td>
                <input class="cell-input" type="number" id="${prefix}-${i}-${j}" value="0">
            </td>`;
        }
        html += "</tr>";
    }

    html += "</table>";
    return html;
}


// Create Available row
function createAvailable(m) {
    let html = "<table><tr>";

    for (let i = 0; i < m; i++) {
        html += `<td>
            <input class="cell-input" type="number" id="available-${i}" value="0">
        </td>`;
    }

    html += "</tr></table>";
    return html;
}


// Convert value safely (avoid NaN)
function safeNumber(val) {
    const num = Number(val);
    return isNaN(num) ? 0 : num;
}


// Build JSON payload to send to backend
function buildPayload() {
    const n = Number(processCountInput.value);
    const m = Number(resourceCountInput.value);

    const allocation = [];
    const max = [];
    const available = [];

    // Read Allocation and Max
    for (let i = 0; i < n; i++) {
        let rowA = [];
        let rowM = [];

        for (let j = 0; j < m; j++) {
            rowA.push(safeNumber(document.getElementById(`allocation-${i}-${j}`).value));
            rowM.push(safeNumber(document.getElementById(`max-${i}-${j}`).value));
        }

        allocation.push(rowA);
        max.push(rowM);
    }

    // Read Available
    for (let j = 0; j < m; j++) {
        available.push(safeNumber(document.getElementById(`available-${j}`).value));
    }

    return { allocation, max, available };
}


// Format sequence like P0 → P1 → P2
function formatSequence(seq) {
    return seq.map(p => "P" + p).join(" → ");
}


// Display result from backend
function displayResult(data) {

    if (data.safe) {
        // Safe state
        statusBadge.textContent = "SAFE";
        statusBadge.className = "badge badge-ok";

        resultMessage.textContent = "System is in safe state";

        sequenceText.textContent = formatSequence(data.safe_sequence);
        sequenceText.classList.remove("sequence-empty");

    } else {
        // Unsafe state
        statusBadge.textContent = "UNSAFE";
        statusBadge.className = "badge badge-danger";

        resultMessage.textContent = "System is not safe";

        sequenceText.textContent = "No safe sequence";
        sequenceText.classList.add("sequence-empty");
    }
}


// Get CSRF token (for Django)
function getCSRFToken() {
    return document.querySelector('[name=csrfmiddlewaretoken]').value;
}


// Button: build tables
buildBtn.addEventListener("click", buildTables);


// Submit form → send data to backend
form.addEventListener("submit", function (e) {
    e.preventDefault();

    const payload = buildPayload();

    // Show loading state
    statusBadge.textContent = "Processing...";
    resultMessage.textContent = "Calculating...";
    sequenceText.textContent = "-";

    fetch("/api/banker/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": getCSRFToken()
        },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => displayResult(data))
    .catch(() => {
        // Error state
        statusBadge.textContent = "ERROR";
        statusBadge.className = "badge badge-danger";
        resultMessage.textContent = "Server error";
        sequenceText.textContent = "-";
    });
});


// Auto build tables on load
buildTables();