// ============================================
//   TiketKu – script.js
// ============================================

// --- STATE ---
let currentStep = 1;
let qty = 1;
const MAX_QTY = 5;

const TICKET_MULTIPLIER = {
  reguler: 1,
  vip:     2,
  vvip:    3.5,
};

// --- STEP NAVIGATION ---
function goToStep(step) {
  // Validasi sebelum lanjut
  if (step > currentStep) {
    if (!validateStep(currentStep)) return;
  }

  // Sembunyikan semua step
  document.querySelectorAll('.form-step').forEach(el => el.classList.add('hidden'));

  // Tampilkan step yang dituju
  document.getElementById(`form-step-${step}`).classList.remove('hidden');

  // Update step indicator
  for (let i = 1; i <= 3; i++) {
    const dot = document.getElementById(`step-dot-${i}`);
    dot.classList.remove('active', 'done');
    if (i < step) dot.classList.add('done');
    if (i === step) dot.classList.add('active');
  }

  // Jika step 3, isi ringkasan
  if (step === 3) fillSummary();

  currentStep = step;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- VALIDASI ---
function validateStep(step) {
  if (step === 1) {
    const event = document.getElementById('event').value;
    if (!event) {
      alert('⚠️ Silakan pilih acara terlebih dahulu.');
      return false;
    }
    return true;
  }

  if (step === 2) {
    const name    = document.getElementById('fullname').value.trim();
    const email   = document.getElementById('email').value.trim();
    const phone   = document.getElementById('phone').value.trim();
    const idNum   = document.getElementById('id-number').value.trim();
    const payment = document.getElementById('payment').value;

    if (!name) {
      alert('⚠️ Nama lengkap wajib diisi.');
      return false;
    }
    if (!email || !email.includes('@')) {
      alert('⚠️ Masukkan alamat email yang valid.');
      return false;
    }
    if (!phone || phone.length < 9) {
      alert('⚠️ Masukkan nomor telepon yang valid.');
      return false;
    }
    if (!idNum || idNum.length !== 16) {
      alert('⚠️ NIK harus terdiri dari 16 digit.');
      return false;
    }
    if (!payment) {
      alert('⚠️ Silakan pilih metode pembayaran.');
      return false;
    }
    return true;
  }

  return true;
}

// --- UPDATE EVENT INFO ---
function updateEventInfo() {
  const select  = document.getElementById('event');
  const option  = select.options[select.selectedIndex];
  const infoBox = document.getElementById('event-info');
  const totalBox = document.getElementById('total-box');

  if (!select.value) {
    infoBox.style.display  = 'none';
    totalBox.style.display = 'none';
    return;
  }

  document.getElementById('info-date').textContent  = option.dataset.date;
  document.getElementById('info-venue').textContent = option.dataset.venue;
  document.getElementById('info-price').textContent = formatRupiah(option.dataset.price);

  infoBox.style.display  = 'block';
  totalBox.style.display = 'flex';

  updateTotal();
}

// --- QTY CONTROL ---
function changeQty(delta) {
  qty = Math.min(MAX_QTY, Math.max(1, qty + delta));
  document.getElementById('qty-display').textContent = qty;
  updateTotal();
}

// --- UPDATE TOTAL ---
function updateTotal() {
  const select     = document.getElementById('event');
  const option     = select.options[select.selectedIndex];
  const basePrice  = parseInt(option.dataset.price) || 0;
  const type       = document.querySelector('input[name="ticket-type"]:checked').value;
  const multiplier = TICKET_MULTIPLIER[type] || 1;
  const total      = basePrice * multiplier * qty;

  document.getElementById('total-price').textContent = formatRupiah(total);
}

// Dengarkan perubahan radio tiket
document.querySelectorAll('input[name="ticket-type"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const select = document.getElementById('event');
    if (select.value) updateTotal();
  });
});

// --- FILL SUMMARY ---
function fillSummary() {
  const select     = document.getElementById('event');
  const option     = select.options[select.selectedIndex];
  const basePrice  = parseInt(option.dataset.price) || 0;
  const type       = document.querySelector('input[name="ticket-type"]:checked').value;
  const multiplier = TICKET_MULTIPLIER[type] || 1;
  const total      = basePrice * multiplier * qty;

  const paymentSelect = document.getElementById('payment');
  const paymentText   = paymentSelect.options[paymentSelect.selectedIndex].text;

  const ticketTypeLabel = type.toUpperCase();

  const rows = [
    { label: '🎪 Acara',             value: option.text },
    { label: '📅 Tanggal',           value: option.dataset.date },
    { label: '📍 Venue',             value: option.dataset.venue },
    { label: '🎫 Kategori Tiket',    value: ticketTypeLabel },
    { label: '🔢 Jumlah Tiket',      value: `${qty} tiket` },
    { label: '👤 Nama',              value: document.getElementById('fullname').value.trim() },
    { label: '📧 Email',             value: document.getElementById('email').value.trim() },
    { label: '📱 Telepon',           value: document.getElementById('phone').value.trim() },
    { label: '💳 Pembayaran',        value: paymentText },
    { label: '💰 Total Bayar',       value: formatRupiah(total), isTotal: true },
  ];

  const box = document.getElementById('summary-box');
  box.innerHTML = rows.map(r => `
    <div class="summary-row ${r.isTotal ? 'total' : ''}">
      <span>${r.label}</span>
      <strong>${r.value}</strong>
    </div>
  `).join('');
}

// --- SUBMIT ---
function submitOrder() {
  const agree = document.getElementById('agree');
  if (!agree.checked) {
    alert('⚠️ Centang persetujuan syarat & ketentuan untuk melanjutkan.');
    return;
  }

  const bookingId = generateBookingId();
  const name      = document.getElementById('fullname').value.trim();
  const email     = document.getElementById('email').value.trim();

  document.getElementById('modal-message').textContent =
    `Halo ${name}! Konfirmasi tiket akan dikirim ke ${email} dalam waktu 5 menit.`;
  document.getElementById('booking-id').textContent = bookingId;
  document.getElementById('modal').style.display = 'flex';
}

// --- RESET ---
function resetForm() {
  document.getElementById('modal').style.display = 'none';

  // Reset semua field
  document.getElementById('event').value    = '';
  document.getElementById('fullname').value = '';
  document.getElementById('email').value    = '';
  document.getElementById('phone').value    = '';
  document.getElementById('id-number').value= '';
  document.getElementById('payment').value  = '';
  document.getElementById('agree').checked  = false;

  qty = 1;
  document.getElementById('qty-display').textContent = '1';
  document.querySelector('input[name="ticket-type"][value="reguler"]').checked = true;
  document.getElementById('event-info').style.display  = 'none';
  document.getElementById('total-box').style.display   = 'none';

  goToStep(1);
}

// --- HELPER: Format Rupiah ---
function formatRupiah(amount) {
  return 'Rp ' + parseInt(amount).toLocaleString('id-ID');
}

// --- HELPER: Generate Booking ID ---
function generateBookingId() {
  const chars  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const prefix = 'TKT';
  let id = prefix + '-';
  for (let i = 0; i < 8; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

// --- Tutup modal jika klik di luar ---
document.getElementById('modal').addEventListener('click', function (e) {
  if (e.target === this) resetForm();
});
