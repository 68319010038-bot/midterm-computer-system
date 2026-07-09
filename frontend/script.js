// Frontend Logic - Computer Asset Management System

// Dynamic API Base URL targeting the backend container exposed on port 5000
const API_BASE = `${window.location.protocol}//${window.location.hostname}:5000/computers`;

// Global State
let computersList = [];
let isEditing = false;

// DOM Elements
const computerForm = document.getElementById('computer-form');
const computerIdInput = document.getElementById('computer-id');
const computerNameInput = document.getElementById('computer-name'); // Wait, check the IDs in html!
// In index.html: 
// id="computer_name"
// id="brand"
// id="cpu"
// id="ram"
// id="storage"
// id="status"
// let's grab them correctly.

const fieldComputerName = document.getElementById('computer_name');
const fieldBrand = document.getElementById('brand');
const fieldCpu = document.getElementById('cpu');
const fieldRam = document.getElementById('ram');
const fieldStorage = document.getElementById('storage');
const fieldStatus = document.getElementById('status');

const formTitle = document.getElementById('form-title');
const btnSubmit = document.getElementById('btn-submit');
const btnCancel = document.getElementById('btn-cancel');

const searchInput = document.getElementById('search-input');
const btnClearSearch = document.getElementById('btn-clear-search');

const tableBody = document.getElementById('computer-table-body');
const emptyState = document.getElementById('empty-state');

// Stats Counters
const countTotal = document.getElementById('total-count');
const countActive = document.getElementById('active-count');
const countMaintenance = document.getElementById('maintenance-count');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchComputers();
    setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
    // Form Submit
    computerForm.addEventListener('submit', handleFormSubmit);

    // Cancel Edit
    btnCancel.addEventListener('click', resetForm);

    // Search Input Local Filtering
    searchInput.addEventListener('input', handleSearch);

    // Clear Search
    btnClearSearch.addEventListener('click', () => {
        searchInput.value = '';
        btnClearSearch.style.display = 'none';
        renderTable(computersList);
    });
}

// Fetch all computers from backend API
async function fetchComputers() {
    showLoading();
    try {
        const response = await fetch(API_BASE);
        if (!response.ok) throw new Error('ไม่สามารถโหลดข้อมูลคอมพิวเตอร์ได้');
        computersList = await response.json();
        renderTable(computersList);
        updateStats();
    } catch (err) {
        console.error(err);
        showToast(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล', 'danger');
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    <i class="fa-solid fa-triangle-exclamation"></i> ไม่สามารถเชื่อมต่อกับ Server ได้ กรุณาลองใหม่อีกครั้ง
                </td>
            </tr>
        `;
    }
}

// Render data into the table
function renderTable(data) {
    tableBody.innerHTML = '';
    
    if (data.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');

    data.forEach((comp) => {
        const tr = document.createElement('tr');
        
        // Define status badge class
        let badgeClass = 'badge-success';
        if (comp.status === 'กำลังซ่อมบำรุง') {
            badgeClass = 'badge-warning';
        } else if (comp.status === 'ชำรุด') {
            badgeClass = 'badge-danger';
        }

        tr.innerHTML = `
            <td class="text-bold">#${comp.id}</td>
            <td class="text-bold">${escapeHtml(comp.computer_name)}</td>
            <td>${escapeHtml(comp.brand)}</td>
            <td>
                <div style="font-size: 0.85rem;"><i class="fa-solid fa-microchip" style="width:16px;"></i> ${escapeHtml(comp.cpu)}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);"><i class="fa-solid fa-memory" style="width:16px;"></i> RAM: ${escapeHtml(comp.ram)} | <i class="fa-solid fa-hard-drive" style="width:16px;"></i> Storage: ${escapeHtml(comp.storage)}</div>
            </td>
            <td><span class="badge ${badgeClass}">${escapeHtml(comp.status)}</span></td>
            <td class="actions-cell">
                <button class="btn-icon btn-edit" onclick="editComputer(${comp.id})" title="แก้ไขข้อมูล">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button class="btn-icon btn-delete" onclick="deleteComputer(${comp.id})" title="ลบข้อมูล">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// Handle Search and Local Filtering
function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    
    if (query !== '') {
        btnClearSearch.style.display = 'block';
    } else {
        btnClearSearch.style.display = 'none';
    }

    const filtered = computersList.filter(comp => {
        return (
            comp.computer_name.toLowerCase().includes(query) ||
            comp.brand.toLowerCase().includes(query) ||
            comp.cpu.toLowerCase().includes(query) ||
            comp.ram.toLowerCase().includes(query) ||
            comp.storage.toLowerCase().includes(query) ||
            comp.status.toLowerCase().includes(query)
        );
    });

    renderTable(filtered);
}

// Handle Form Submission (Add or Update)
async function handleFormSubmit(e) {
    e.preventDefault();

    const id = computerIdInput.value;
    const payload = {
        computer_name: fieldComputerName.value.trim(),
        brand: fieldBrand.value.trim(),
        cpu: fieldCpu.value.trim(),
        ram: fieldRam.value.trim(),
        storage: fieldStorage.value.trim(),
        status: fieldStatus.value
    };

    try {
        let response;
        if (isEditing && id) {
            // Update Existing Computer (PUT)
            response = await fetch(`${API_BASE}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            if (!response.ok) throw new Error('ไม่สามารถบันทึกการแก้ไขข้อมูลได้');
            showToast('แก้ไขข้อมูลเครื่องคอมพิวเตอร์เรียบร้อยแล้ว', 'success');
        } else {
            // Create New Computer (POST)
            response = await fetch(API_BASE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('ไม่สามารถบันทึกข้อมูลเครื่องคอมพิวเตอร์ได้');
            showToast('บันทึกข้อมูลเครื่องคอมพิวเตอร์เรียบร้อยแล้ว', 'success');
        }

        resetForm();
        fetchComputers();
    } catch (err) {
        console.error(err);
        showToast(err.message, 'danger');
    }
}

// Set form to Editing mode
function editComputer(id) {
    const comp = computersList.find(c => c.id === id);
    if (!comp) return;

    // Set editing state
    isEditing = true;
    computerIdInput.value = comp.id;
    fieldComputerName.value = comp.computer_name;
    fieldBrand.value = comp.brand;
    fieldCpu.value = comp.cpu;
    fieldRam.value = comp.ram;
    fieldStorage.value = comp.storage;
    fieldStatus.value = comp.status;

    // Update UI elements
    formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square text-warning"></i> แก้ไขข้อมูลเครื่องคอมพิวเตอร์ (ID: #${comp.id})`;
    btnSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> บันทึกการแก้ไข`;
    btnSubmit.className = 'btn btn-primary';
    btnCancel.classList.remove('hidden');

    // Scroll smoothly to form container
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// Delete computer resource
async function deleteComputer(id) {
    if (!confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลเครื่องคอมพิวเตอร์ ID #${id}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('ไม่สามารถลบข้อมูลเครื่องคอมพิวเตอร์ได้');
        
        showToast('ลบข้อมูลเครื่องคอมพิวเตอร์เรียบร้อยแล้ว', 'success');
        fetchComputers();
        
        // If the deleted record was being edited, reset form
        if (isEditing && computerIdInput.value == id) {
            resetForm();
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, 'danger');
    }
}

// Reset Form State
function resetForm() {
    isEditing = false;
    computerIdInput.value = '';
    computerForm.reset();

    // Reset UI elements
    formTitle.innerHTML = `<i class="fa-solid fa-square-plus text-primary"></i> เพิ่มข้อมูลเครื่องคอมพิวเตอร์`;
    btnSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> บันทึกข้อมูล`;
    btnCancel.classList.add('hidden');
}

// Update the statistics summary layout
function updateStats() {
    const total = computersList.length;
    const active = computersList.filter(c => c.status === 'ใช้งานได้').length;
    const maintenance = computersList.filter(c => c.status === 'กำลังซ่อมบำรุง').length;

    countTotal.innerText = total;
    countActive.innerText = active;
    countMaintenance.innerText = maintenance;
}

// Table loading indicator
function showLoading() {
    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center loading-row">
                <i class="fa-solid fa-circle-notch fa-spin"></i> กำลังโหลดข้อมูลล่าสุด...
            </td>
        </tr>
    `;
    emptyState.classList.add('hidden');
}

// Custom Toast notification system
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Choose matching icon
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'danger') icon = 'fa-triangle-exclamation';
    if (type === 'warning') icon = 'fa-circle-exclamation';

    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <div class="toast-message">${escapeHtml(message)}</div>
    `;

    container.appendChild(toast);

    // Auto-remove toast after 3.5 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}

// Utility to escape HTML and prevent XSS
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
