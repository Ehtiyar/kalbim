// Global değişkenler
let currentDate = new Date();
let deposilinCurrentDate = new Date();
let periodData = {
    lastPeriod: null,
    cycleLength: 28,
    periodLength: 5
};
let deposilinData = {
    lastDeposilin: null,
    cycleLength: 30 // Her ay
};

// DOM yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadSavedData();
    setupEventListeners();
    generateCalendar();
    generateDeposilinCalendar();
    updateDeposilinReminders();
});

// Uygulamayı başlat
function initializeApp() {
    // Bugünün tarihini son regl tarihi olarak ayarla
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    document.getElementById('lastPeriod').value = todayString;
    periodData.lastPeriod = today;
}

// Event listener'ları ayarla
function setupEventListeners() {
    // Tab değiştirme
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    // Regl takvimi kaydetme
    document.getElementById('savePeriod').addEventListener('click', savePeriodData);

    // Takvim navigasyonu
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        generateCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        generateCalendar();
    });

    // Deposilin kaydetme
    document.getElementById('saveDeposilin').addEventListener('click', saveDeposilinData);

    // Deposilin takvim navigasyonu
    document.getElementById('prevMonthDeposilin').addEventListener('click', () => {
        deposilinCurrentDate.setMonth(deposilinCurrentDate.getMonth() - 1);
        generateDeposilinCalendar();
    });

    document.getElementById('nextMonthDeposilin').addEventListener('click', () => {
        deposilinCurrentDate.setMonth(deposilinCurrentDate.getMonth() + 1);
        generateDeposilinCalendar();
    });
}

// Tab değiştirme fonksiyonu
function switchTab(tabId) {
    // Tüm tab'ları gizle
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Tüm tab butonlarını pasif yap
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Seçilen tab'ı göster
    document.getElementById(tabId).classList.add('active');
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

    // Deposilin tab'ındaysa takvimi güncelle
    if (tabId === 'vaccine') {
        generateDeposilinCalendar();
        updateDeposilinReminders();
        loadDeposilinHistory();
    }
}

// Regl verilerini kaydet
function savePeriodData() {
    const lastPeriodInput = document.getElementById('lastPeriod').value;
    const cycleLength = parseInt(document.getElementById('cycleLength').value);
    const periodLength = parseInt(document.getElementById('periodLength').value);

    if (!lastPeriodInput) {
        alert('Lütfen son regl tarihini girin.');
        return;
    }

    periodData = {
        lastPeriod: new Date(lastPeriodInput),
        cycleLength: cycleLength,
        periodLength: periodLength
    };

    // LocalStorage'a kaydet
    localStorage.setItem('betulPeriodData', JSON.stringify({
        lastPeriod: periodData.lastPeriod.toISOString(),
        cycleLength: periodData.cycleLength,
        periodLength: periodData.periodLength
    }));

    generateCalendar();
    updatePredictions();
    
    alert('Regl bilgileri kaydedildi!');
}

// Kaydedilmiş verileri yükle
function loadSavedData() {
    // Regl verilerini yükle
    const savedPeriodData = localStorage.getItem('betulPeriodData');
    if (savedPeriodData) {
        const data = JSON.parse(savedPeriodData);
        periodData = {
            lastPeriod: new Date(data.lastPeriod),
            cycleLength: data.cycleLength,
            periodLength: data.periodLength
        };

        // Form alanlarını güncelle
        document.getElementById('lastPeriod').value = periodData.lastPeriod.toISOString().split('T')[0];
        document.getElementById('cycleLength').value = periodData.cycleLength;
        document.getElementById('periodLength').value = periodData.periodLength;
    }

    // Deposilin verilerini yükle
    const savedDeposilinData = localStorage.getItem('betulDeposilinData');
    if (savedDeposilinData) {
        const data = JSON.parse(savedDeposilinData);
        deposilinData = {
            lastDeposilin: new Date(data.lastDeposilin),
            cycleLength: data.cycleLength
        };

        // Form alanını güncelle
        document.getElementById('lastDeposilin').value = deposilinData.lastDeposilin.toISOString().split('T')[0];
    }
}

// Takvim oluştur
function generateCalendar() {
    const calendar = document.getElementById('calendar');
    const monthNames = [
        'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
        'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ];

    // Ay başlığını güncelle
    document.getElementById('currentMonth').textContent = 
        `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

    // Takvim günlerini temizle
    calendar.innerHTML = '';

    // Gün isimleri
    const dayNames = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    dayNames.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day day-header';
        dayHeader.textContent = day;
        dayHeader.style.fontWeight = 'bold';
        dayHeader.style.color = '#333';
        calendar.appendChild(dayHeader);
    });

    // Ayın ilk günü ve gün sayısı
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = (firstDay.getDay() + 6) % 7; // Pazartesi'den başla

    // Önceki ayın günleri
    const prevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 0);
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = prevMonth.getDate() - i;
        calendar.appendChild(day);
    }

    // Bu ayın günleri
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;

        const currentDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        
        // Bugün mü?
        const today = new Date();
        if (currentDay.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }

        // Regl günleri
        if (isPeriodDay(currentDay)) {
            dayElement.classList.add('period');
        }

        // Ovulasyon günü
        if (isOvulationDay(currentDay)) {
            dayElement.classList.add('ovulation');
        }

        // Güvenli günler
        if (isSafeDay(currentDay)) {
            dayElement.classList.add('safe');
        }

        calendar.appendChild(dayElement);
    }

    // Sonraki ayın günleri (takvimi tamamlamak için)
    const remainingDays = 42 - (startingDayOfWeek + daysInMonth);
    for (let day = 1; day <= remainingDays; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.textContent = day;
        calendar.appendChild(dayElement);
    }
}

// Regl günü mü kontrol et
function isPeriodDay(date) {
    if (!periodData.lastPeriod) return false;

    const cycleStart = new Date(periodData.lastPeriod);
    const daysDiff = Math.floor((date - cycleStart) / (1000 * 60 * 60 * 24));
    
    // Pozitif döngüde mi?
    if (daysDiff < 0) return false;
    
    // Regl süresi içinde mi?
    const cyclePosition = daysDiff % periodData.cycleLength;
    return cyclePosition < periodData.periodLength;
}

// Ovulasyon günü mü kontrol et
function isOvulationDay(date) {
    if (!periodData.lastPeriod) return false;

    const cycleStart = new Date(periodData.lastPeriod);
    const daysDiff = Math.floor((date - cycleStart) / (1000 * 60 * 60 * 24));
    
    if (daysDiff < 0) return false;
    
    const cyclePosition = daysDiff % periodData.cycleLength;
    const ovulationDay = periodData.cycleLength - 14; // Genellikle döngünün 14 gün öncesi
    
    return Math.abs(cyclePosition - ovulationDay) <= 1; // ±1 gün tolerans
}

// Güvenli gün mü kontrol et
function isSafeDay(date) {
    if (!periodData.lastPeriod) return false;

    const cycleStart = new Date(periodData.lastPeriod);
    const daysDiff = Math.floor((date - cycleStart) / (1000 * 60 * 60 * 24));
    
    if (daysDiff < 0) return false;
    
    const cyclePosition = daysDiff % periodData.cycleLength;
    const ovulationDay = periodData.cycleLength - 14;
    
    // Regl sonrası 5 gün ve ovulasyondan 5 gün sonra güvenli
    return (cyclePosition >= periodData.periodLength && cyclePosition < ovulationDay - 5) ||
           (cyclePosition > ovulationDay + 5);
}

// Deposilin verilerini kaydet
function saveDeposilinData() {
    const lastDeposilinInput = document.getElementById('lastDeposilin').value;

    if (!lastDeposilinInput) {
        alert('Lütfen son Deposilin aşı tarihini girin.');
        return;
    }

    deposilinData = {
        lastDeposilin: new Date(lastDeposilinInput),
        cycleLength: 30
    };

    // LocalStorage'a kaydet
    localStorage.setItem('betulDeposilinData', JSON.stringify({
        lastDeposilin: deposilinData.lastDeposilin.toISOString(),
        cycleLength: deposilinData.cycleLength
    }));

    generateDeposilinCalendar();
    updateDeposilinReminders();
    loadDeposilinHistory();
    
    // Aşı kaydını geçmişe ekle
    addDeposilinRecord();
    
    alert('Deposilin bilgileri kaydedildi!');
}

// Deposilin aşı kaydı ekle
function addDeposilinRecord() {
    if (!deposilinData.lastDeposilin) return;

    const record = {
        date: deposilinData.lastDeposilin.toISOString(),
        notes: 'Deposilin aşı kaydı'
    };

    let history = JSON.parse(localStorage.getItem('betulDeposilinHistory') || '[]');
    history.push(record);
    localStorage.setItem('betulDeposilinHistory', JSON.stringify(history));
}

// Deposilin takvimi oluştur
function generateDeposilinCalendar() {
    const calendar = document.getElementById('deposilinCalendar');
    const monthNames = [
        'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
        'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ];

    // Ay başlığını güncelle
    document.getElementById('currentMonthDeposilin').textContent = 
        `${monthNames[deposilinCurrentDate.getMonth()]} ${deposilinCurrentDate.getFullYear()}`;

    // Takvim günlerini temizle
    calendar.innerHTML = '';

    // Gün isimleri
    const dayNames = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    dayNames.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day day-header';
        dayHeader.textContent = day;
        dayHeader.style.fontWeight = 'bold';
        dayHeader.style.color = '#333';
        calendar.appendChild(dayHeader);
    });

    // Ayın ilk günü ve gün sayısı
    const firstDay = new Date(deposilinCurrentDate.getFullYear(), deposilinCurrentDate.getMonth(), 1);
    const lastDay = new Date(deposilinCurrentDate.getFullYear(), deposilinCurrentDate.getMonth() + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = (firstDay.getDay() + 6) % 7; // Pazartesi'den başla

    // Önceki ayın günleri
    const prevMonth = new Date(deposilinCurrentDate.getFullYear(), deposilinCurrentDate.getMonth() - 1, 0);
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = prevMonth.getDate() - i;
        calendar.appendChild(day);
    }

    // Bu ayın günleri
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;

        const currentDay = new Date(deposilinCurrentDate.getFullYear(), deposilinCurrentDate.getMonth(), day);
        
        // Bugün mü?
        const today = new Date();
        if (currentDay.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }

        // Deposilin aşı günü
        if (isDeposilinDay(currentDay)) {
            dayElement.classList.add('period'); // Aynı stil kullan
        }

        // İlaç yazdırma günü (1 hafta öncesi)
        if (isMedicationDay(currentDay)) {
            dayElement.classList.add('ovulation'); // Aynı stil kullan
        }

        calendar.appendChild(dayElement);
    }

    // Sonraki ayın günleri (takvimi tamamlamak için)
    const remainingDays = 42 - (startingDayOfWeek + daysInMonth);
    for (let day = 1; day <= remainingDays; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.textContent = day;
        calendar.appendChild(dayElement);
    }
}

// Deposilin aşı günü mü kontrol et
function isDeposilinDay(date) {
    if (!deposilinData.lastDeposilin) return false;

    const cycleStart = new Date(deposilinData.lastDeposilin);
    const daysDiff = Math.floor((date - cycleStart) / (1000 * 60 * 60 * 24));
    
    // Pozitif döngüde mi?
    if (daysDiff < 0) return false;
    
    // 30 günlük döngüde mi?
    const cyclePosition = daysDiff % deposilinData.cycleLength;
    return cyclePosition === 0; // Tam 30 gün sonra
}

// İlaç yazdırma günü mü kontrol et (1 hafta öncesi)
function isMedicationDay(date) {
    if (!deposilinData.lastDeposilin) return false;

    const cycleStart = new Date(deposilinData.lastDeposilin);
    const daysDiff = Math.floor((date - cycleStart) / (1000 * 60 * 60 * 24));
    
    if (daysDiff < 0) return false;
    
    const cyclePosition = daysDiff % deposilinData.cycleLength;
    return cyclePosition === 23; // 30 - 7 = 23 gün sonra
}

// Deposilin hatırlatıcılarını güncelle
function updateDeposilinReminders() {
    if (!deposilinData.lastDeposilin) return;

    const nextDeposilin = new Date(deposilinData.lastDeposilin);
    nextDeposilin.setDate(nextDeposilin.getDate() + deposilinData.cycleLength);
    
    const medicationDate = new Date(nextDeposilin);
    medicationDate.setDate(medicationDate.getDate() - 7);

    const today = new Date();
    const daysUntilMedication = Math.ceil((medicationDate - today) / (1000 * 60 * 60 * 24));
    const daysUntilDeposilin = Math.ceil((nextDeposilin - today) / (1000 * 60 * 60 * 24));

    document.getElementById('nextDeposilin').textContent = 
        nextDeposilin.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    
    document.getElementById('medicationDate').textContent = 
        medicationDate.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    
    let daysText = '';
    if (daysUntilMedication > 0) {
        daysText = `İlaç yazdırma: ${daysUntilMedication} gün`;
    } else if (daysUntilDeposilin > 0) {
        daysText = `Aşı: ${daysUntilDeposilin} gün`;
    } else {
        daysText = 'Aşı zamanı!';
    }
    
    document.getElementById('daysRemaining').textContent = daysText;
}

// Deposilin geçmişini yükle
function loadDeposilinHistory() {
    const history = JSON.parse(localStorage.getItem('betulDeposilinHistory') || '[]');
    const container = document.getElementById('deposilinHistory');
    
    container.innerHTML = '';

    if (history.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1 / -1;">Henüz aşı kaydı yok.</p>';
        return;
    }

    history.forEach((record, index) => {
        const card = document.createElement('div');
        card.className = 'history-card';
        
        card.innerHTML = `
            <button class="delete-btn" onclick="deleteDeposilinRecord(${index})">×</button>
            <h4>Deposilin Aşı #${index + 1}</h4>
            <p><strong>Tarih:</strong> ${new Date(record.date).toLocaleDateString('tr-TR')}</p>
            <p><strong>Notlar:</strong> ${record.notes || 'Not yok'}</p>
        `;
        
        container.appendChild(card);
    });
}

// Deposilin kaydı sil
function deleteDeposilinRecord(index) {
    if (confirm('Bu aşı kaydını silmek istediğinizden emin misiniz?')) {
        let history = JSON.parse(localStorage.getItem('betulDeposilinHistory') || '[]');
        history.splice(index, 1);
        localStorage.setItem('betulDeposilinHistory', JSON.stringify(history));
        loadDeposilinHistory();
    }
}

