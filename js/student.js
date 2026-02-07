// =============================
// STUDENT PORTAL FUNCTIONALITY
// =============================
console.log("Student JS connected");

// === COURSE FULL FEES ===
const COURSE_FEES = {
  "Software Engineering": 5000,
  "Graphic Design": 3500,
  "Networking": 4000,
  "Database Management": 4200,
  "Web Development": 3800,
  "Cyber Security": 4800
};

// === DOM ELEMENTS ===
const openPayBtn = document.getElementById("openPayBtn");
const openPayBtn2 = document.getElementById("openPayBtn2");
const paymentModal = document.getElementById("paymentModal");
const cancelPayBtn = document.getElementById("cancelPayBtn");
const payNowBtn = document.getElementById("payNowBtn");
const studentNameInput = document.getElementById("studentName");
const courseSelect = document.getElementById("courseSelect");
const feeTypeSelect = document.getElementById("feeType");
const amountInput = document.getElementById("amount");
const methodSelect = document.getElementById("method");
const studentGreeting = document.getElementById("studentGreeting");
const totalPaidEl = document.getElementById("totalPaid");
const outstandingEl = document.getElementById("outstandingBalance");
const paymentsMadeEl = document.getElementById("paymentsMade");
const studentPaymentTable = document.getElementById("studentPaymentTable");
const sidebarCourse = document.getElementById("sidebarCourse");
const sidebarOutstanding = document.getElementById("sidebarOutstanding");
const downloadReceiptAllBtn = document.getElementById("downloadReceiptAll");
const logoutBtn = document.getElementById("logoutBtn");
const logoutTopBtn = document.getElementById("logoutTopBtn");

// === ACTIVE USER ===
const activeUser = localStorage.getItem("spmsActiveUser") || "";
if (activeUser) {
  studentNameInput.value = activeUser;
  const nameField = document.getElementById("nameFieldContainer");
  if (nameField) nameField.style.display = "none";
  studentGreeting.textContent = `Welcome, ${activeUser}`;
} else {
  studentGreeting.textContent = "Welcome, Student";
}

// === MODAL HANDLERS ===
function openPaymentModal() {
  paymentModal.style.display = "flex";
}
function closePaymentModal() {
  paymentModal.style.display = "none";
  if (!activeUser) studentNameInput.value = "";
  courseSelect.value = "";
  feeTypeSelect.value = "";
  amountInput.value = "";
  methodSelect.value = "";
}
openPayBtn?.addEventListener("click", openPaymentModal);
openPayBtn2?.addEventListener("click", openPaymentModal);
cancelPayBtn?.addEventListener("click", closePaymentModal);

// === LOGOUT ===
logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem("spmsActiveUser");
  window.location.href = "index.html";
});
logoutTopBtn?.addEventListener("click", () => {
  localStorage.removeItem("spmsActiveUser");
  window.location.href = "index.html";
});

// === MAKE PAYMENT ===
payNowBtn?.addEventListener("click", () => {
  const student = activeUser || studentNameInput.value.trim();
  const course = courseSelect.value;
  const feeType = feeTypeSelect.value;
  const amount = parseFloat(amountInput.value);
  const method = methodSelect.value;

  if (!student) return alert("Please enter your name");
  if (!course) return alert("Please select a course");
  if (!feeType) return alert("Please select a fee type");
  if (!amount || amount <= 0) return alert("Please enter a valid amount");
  if (!method) return alert("Please select payment method");

  const newPayment = {
    id: Date.now(),
    student,
    course,
    feeType,
    amount,
    method,
    status: "Pending",
    date: new Date().toLocaleString()
  };

  const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
  payments.push(newPayment);
  localStorage.setItem("spmsPayments", JSON.stringify(payments));

  alert("Payment submitted successfully! You can download your receipt.");
  generateReceipt(newPayment);
  closePaymentModal();
  loadStudentPayments();
});

// === LOAD PAYMENTS ===
function loadStudentPayments() {
  const student = activeUser || studentNameInput.value.trim();
  const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
  const myPayments = payments.filter(p => p.student === student);

  let totalPaid = 0;
  let lastCourse = "";
  myPayments.forEach(p => { totalPaid += p.amount; lastCourse = p.course; });

  const outstanding = lastCourse && COURSE_FEES[lastCourse]
    ? COURSE_FEES[lastCourse] - totalPaid
    : 0;

  // Update dashboard
  totalPaidEl.textContent = `GHS ${totalPaid.toFixed(2)}`;
  outstandingEl.textContent = `GHS ${Math.max(0, outstanding).toFixed(2)}`;
  paymentsMadeEl.textContent = myPayments.length;
  sidebarCourse.textContent = lastCourse || "-";
  sidebarOutstanding.textContent = `GHS ${Math.max(0, outstanding).toFixed(2)}`;

  // Populate table
  studentPaymentTable.innerHTML = "";
  myPayments.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.course}</td>
      <td>${p.feeType}</td>
      <td>GHS ${p.amount.toFixed(2)}</td>
      <td>${p.method}</td>
      <td class="${p.status.toLowerCase()}">${p.status}</td>
      <td>${p.date}</td>
    `;
    studentPaymentTable.appendChild(tr);
  });
}

// === GENERATE RECEIPT (PDF) ===
async function generateReceipt(payment) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  try {
    const logoRes = await fetch("assets/Impc_logo.png");
    if (logoRes.ok) {
      const blob = await logoRes.blob();
      const logoURL = URL.createObjectURL(blob);
      doc.addImage(logoURL, "PNG", 15, 10, 25, 25);
    }
  } catch (err) {}

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("IPMC University College", pageWidth / 2, 22, { align: "center" });
  doc.setFontSize(12);
  doc.text("Student Payment Receipt", pageWidth / 2, 30, { align: "center" });
  doc.line(15, 35, pageWidth - 15, 35);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  const lines = [
    `Student: ${payment.student}`,
    `Course: ${payment.course}`,
    `Fee Type: ${payment.feeType}`,
    `Amount: GHS ${payment.amount.toFixed(2)}`,
    `Payment Method: ${payment.method}`,
    `Status: ${payment.status}`,
    `Date: ${payment.date}`
  ];
  let y = 45;
  lines.forEach(line => { doc.text(line, 20, y); y += 7; });

  doc.setFont("helvetica", "italic");
  doc.text("Thank you for your payment.", 20, y + 10);

  doc.save(`Receipt_${payment.student.replace(/\s+/g, "_")}.pdf`);
}

// === DOWNLOAD ALL RECEIPTS ===
downloadReceiptAllBtn?.addEventListener("click", async () => {
  const student = activeUser || studentNameInput.value.trim();
  if (!student) return alert("No student found");

  const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
  const myPayments = payments.filter(p => p.student === student);
  if (!myPayments.length) return alert("No payments found for this student");

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 30;

  try {
    const logoRes = await fetch("assets/Impc_logo.png");
    if (logoRes.ok) {
      const blob = await logoRes.blob();
      const logoURL = URL.createObjectURL(blob);
      doc.addImage(logoURL, "PNG", 15, 10, 25, 25);
    }
  } catch (err) {}

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("IPMC University College", pageWidth / 2, 20, { align: "center" });
  doc.setFontSize(11);
  doc.text(`Student: ${student}`, 20, y);
  y += 10;
  doc.line(15, y, pageWidth - 15, y);
  y += 10;

  myPayments.forEach((p, i) => {
    doc.text(`${i + 1}. ${p.course} - ${p.feeType} - GHS ${p.amount.toFixed(2)} - ${p.method} (${p.status})`, 20, y);
    y += 7;
    if (y > 270) { doc.addPage(); y = 20; }
  });

  doc.save(`IPMC_${student.replace(/\s+/g, "_")}_Payments.pdf`);
});

// === INIT ===
loadStudentPayments();
courseSelect?.addEventListener("change", () => {
  const student = activeUser || studentNameInput.value.trim();
  const course = courseSelect.value;
  let outstanding = 0;
  if (course && student && COURSE_FEES[course]) {
    const payments = JSON.parse(localStorage.getItem("spmsPayments")) || [];
    const paid = payments.filter(p => p.student === student && p.course === course).reduce((s, p) => s + p.amount, 0);
    outstanding = COURSE_FEES[course] - paid;
  }
  sidebarCourse.textContent = course || "-";
  sidebarOutstanding.textContent = `GHS ${Math.max(0, outstanding).toFixed(2)}`;
});