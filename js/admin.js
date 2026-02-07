console.log("js/Admin JS connected");

// === LOGOUT ===
document.getElementById("logoutBtn").addEventListener("click", () => {
  window.location.href = "index.html";
});

// === OPEN/CLOSE MODAL ===
document.getElementById("paymentDetailsBtn").addEventListener("click", () => {
  document.getElementById("detailsModal").style.display = "flex";
});
document.getElementById("closeModalBtn").addEventListener("click", () => {
  document.getElementById("detailsModal").style.display = "none";
});

// === LOAD PAYMENTS ===
window.onload = loadPayments;

function loadPayments() {
  const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
  const tableBody = document.getElementById("paymentTableBody");
  tableBody.innerHTML = "";

  let total = 0, approved = 0, pending = 0, rejected = 0;

  payments.forEach((p, index) => {
    total += p.amount;
    if (p.status === "Approved") approved += p.amount;
    else if (p.status === "Pending") pending += p.amount;
    else rejected += p.amount;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${p.student || "Unknown"}</td>
      <td>${p.course || "-"}</td>
      <td>${p.feeType || "-"}</td>
      <td>GHS ${p.amount ? p.amount.toFixed(2) : "0.00"}</td>
      <td>${p.method || "-"}</td>
      <td>${p.date || "-"}</td>
      <td class="${p.status.toLowerCase()}">${p.status}</td>
      <td>
        ${p.status === "Pending"
          ? `<button class="btn-approve" onclick="approvePayment(${index})">Approve</button>
             <button class="btn-reject" onclick="rejectPayment(${index})">Reject</button>`
          : "-"}
      </td>
    `;
    tableBody.appendChild(row);
  });

  document.getElementById("totalPayments").textContent = `GHS ${total.toFixed(2)}`;
  document.getElementById("approvedPayments").textContent = `GHS ${approved.toFixed(2)}`;
  document.getElementById("pendingPayments").textContent = `GHS ${pending.toFixed(2)}`;
  document.getElementById("rejectedPayments").textContent = `GHS ${rejected.toFixed(2)}`;

  updateChart(payments);
}

// === CHART ===
let chartInstance;
function updateChart(payments) {
  const feeTotals = {};
  payments.forEach(p => {
    feeTotals[p.feeType] = (feeTotals[p.feeType] || 0) + p.amount;
  });

  const ctx = document.getElementById("feeChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: Object.keys(feeTotals),
      datasets: [{
        label: "Total Payments (GHS)",
        data: Object.values(feeTotals),
        backgroundColor: ["#DA70D6", "#98FF98", "#FFD966", "#FF6F6F", "#40E0D0"],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#fff" } } },
      scales: {
        x: { ticks: { color: "#fff" } },
        y: { ticks: { color: "#fff" }, beginAtZero: true }
      }
    }
  });
}

// === APPROVE / REJECT ===
function approvePayment(index) {
  const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
  payments[index].status = "Approved";
  localStorage.setItem("spmsPayments", JSON.stringify(payments));
  loadPayments();
}

function rejectPayment(index) {
  const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
  payments[index].status = "Rejected";
  localStorage.setItem("spmsPayments", JSON.stringify(payments));
  loadPayments();
}

// === SEARCH STUDENT PAYMENTS ===
document.getElementById("searchBtn").addEventListener("click", () => {
  const name = document.getElementById("studentSearchInput").value.trim().toLowerCase();
  const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
  const results = payments.filter(p => p.student?.toLowerCase().includes(name));

  const container = document.getElementById("studentDetailsResults");
  container.innerHTML = "";

  if (results.length === 0) {
    container.innerHTML = "<p style='color:red;'>No records found.</p>";
    return;
  }

  let totalPaid = 0;
  results.forEach(p => {
    totalPaid += p.amount;
    const div = document.createElement("div");
    div.innerHTML = `<p><strong>${p.student}</strong> - ${p.course}</p>
                     <p>${p.feeType}: GHS ${p.amount.toFixed(2)} (${p.status})</p>`;
    container.appendChild(div);
  });

  const outstanding = 5000 - totalPaid;
  container.innerHTML += `<p><strong>Total Paid:</strong> GHS ${totalPaid.toFixed(2)}<br>
                           <strong>Outstanding:</strong> GHS ${outstanding.toFixed(2)}</p>`;

  document.getElementById("printStudentReport").classList.remove("hidden");
});

// === PRINT STUDENT REPORT ===
document.getElementById("printStudentReport").addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const content = document.getElementById("studentDetailsResults").innerText;
  doc.text(content, 15, 20);
  doc.save("Student_Payment_Report.pdf");
});

// === DOWNLOAD FULL REPORT ===
document.getElementById("downloadReport").addEventListener("click", () => {
  const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");

  doc.setFont("helvetica", "bold");
  doc.text("IPMC - Admin Payment Report", 20, 20);
  let y = 30;

  payments.forEach((p, i) => {
    doc.text(`${i + 1}. ${p.student} - ${p.course} - ${p.feeType}: GHS ${p.amount}`, 20, y);
    y += 8;
    if (y > 270) { doc.addPage(); y = 20; }
  });

  doc.save("SPMS_Admin_Report.pdf");
});