// Global state
let currentStatusFilter = 'all';
let currentMajorFilter = 'all';
const API_BASE_URL = '/api'; // ชี้ไปที่ Route ของ server.js

// Load students on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    setupEventListeners();
});

function setupEventListeners() {
    // Filter Buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            currentStatusFilter = e.target.getAttribute('data-filter');
            loadStudents(currentStatusFilter, currentMajorFilter);
        });
    });

    // Add Button
    document.getElementById('add-btn').addEventListener('click', showAddModal);

    // Modal Close Buttons
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
        });
    });
    
    // Cancel Buttons
    document.getElementById('cancel-btn').addEventListener('click', () => document.getElementById('student-modal').style.display = 'none');
    document.getElementById('gpa-cancel').addEventListener('click', () => document.getElementById('gpa-modal').style.display = 'none');
    document.getElementById('status-cancel').addEventListener('click', () => document.getElementById('status-modal').style.display = 'none');

    // Forms
    document.getElementById('student-form').addEventListener('submit', handleSubmit);
    document.getElementById('gpa-form').addEventListener('submit', handleGPASubmit);
    document.getElementById('status-form').addEventListener('submit', handleStatusSubmit);
}

// ==========================================
// ส่วนที่ดึงข้อมูลจาก Server (API Calls)
// ==========================================

async function loadStudents(status = null, major = null) {
    try {
        document.getElementById('loading').style.display = 'block';
        document.getElementById('student-list').style.display = 'none';
        
        // สร้าง URL เพื่อยิงไปหา server.js
        let url = `${API_BASE_URL}/students`;
        const params = [];
        if (major && major !== 'all') params.push(`major=${major}`);
        if (status && status !== 'all') params.push(`status=${status}`);
        if (params.length > 0) url += `?${params.join('&')}`;
        
        // เรียกข้อมูล
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch students');
        
        const data = await response.json();
        
        displayStudents(data.students);
        updateStatistics(data.statistics);
        
        document.getElementById('loading').style.display = 'none';
        document.getElementById('student-list').style.display = 'grid';
        
    } catch (error) {
        console.error('Error loading students:', error);
        alert('Failed to load students. Please try again.');
        document.getElementById('loading').style.display = 'none';
    }
}

async function createStudent(studentData) {
    const response = await fetch(`${API_BASE_URL}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData)
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }
    return await response.json();
}

async function updateStudent(id, studentData) {
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData)
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }
    return await response.json();
}

// ==========================================
// ส่วนจัดการหน้าจอ (UI Logic)
// ==========================================

function displayStudents(students) {
    const container = document.getElementById('student-list');
    
    if (!students || students.length === 0) {
        container.innerHTML = '<div class="no-students">🎓 No students found</div>';
        return;
    }
    
    container.innerHTML = students.map(student => {
        const gpaClass = getGPAClass(student.gpa);
        return `
            <div class="student-card">
                <div class="student-header">
                    <div>
                        <h3>${escapeHtml(student.first_name)} ${escapeHtml(student.last_name)}</h3>
                        <span class="student-code">🆔 ${escapeHtml(student.student_code)}</span>
                    </div>
                    <span class="status-badge status-${student.status}">
                        ${student.status.toUpperCase()}
                    </span>
                </div>
                
                <div class="student-details">
                    <div class="detail-row">
                        <span class="detail-label">📧 Email:</span>
                        <span class="detail-value">${escapeHtml(student.email)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">📚 Major:</span>
                        <span class="detail-value">${escapeHtml(student.major)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">📊 GPA:</span>
                        <span class="gpa-badge ${gpaClass}">${student.gpa.toFixed(2)}</span>
                    </div>
                </div>
                
                <div class="actions">
                    <button class="btn btn-info" onclick="showGPAModal(${student.id}, ${student.gpa})">Update GPA</button>
                    <button class="btn btn-warning" onclick="showStatusModal(${student.id}, '${student.status}')">Change Status</button>
                    <button class="btn btn-secondary" onclick="editStudent(${student.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteStudent(${student.id}, '${student.status}')">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function getGPAClass(gpa) {
    if (gpa >= 3.5) return 'gpa-excellent';
    if (gpa >= 3.0) return 'gpa-good';
    if (gpa >= 2.0) return 'gpa-fair';
    return 'gpa-poor';
}

function updateStatistics(stats) {
    if (!stats) return;
    document.getElementById('stat-active').textContent = stats.active;
    document.getElementById('stat-graduated').textContent = stats.graduated;
    document.getElementById('stat-suspended').textContent = stats.suspended;
    document.getElementById('stat-total').textContent = stats.total;
    document.getElementById('stat-gpa').textContent = stats.averageGPA ? stats.averageGPA.toFixed(2) : "0.00";
}

// Modal & Form Handlers

function showAddModal() {
    document.getElementById('modal-title').textContent = 'Add New Student';
    document.getElementById('student-form').reset();
    document.getElementById('student-id').value = '';
    document.getElementById('student-modal').style.display = 'flex';
}

async function handleSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('student-id').value;
    const studentData = {
        student_code: document.getElementById('student_code').value,
        first_name: document.getElementById('first_name').value,
        last_name: document.getElementById('last_name').value,
        email: document.getElementById('email').value,
        major: document.getElementById('major').value
    };
    
    try {
        if (id) {
            await updateStudent(id, studentData);
            alert('Student updated successfully!');
        } else {
            await createStudent(studentData);
            alert('Student added successfully!');
        }
        document.getElementById('student-modal').style.display = 'none';
        loadStudents(currentStatusFilter, currentMajorFilter);
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

window.editStudent = async function(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/students/${id}`);
        const student = await response.json();
        
        document.getElementById('modal-title').textContent = 'Edit Student';
        document.getElementById('student-id').value = student.id;
        document.getElementById('student_code').value = student.student_code;
        document.getElementById('first_name').value = student.first_name;
        document.getElementById('last_name').value = student.last_name;
        document.getElementById('email').value = student.email;
        document.getElementById('major').value = student.major;
        
        document.getElementById('student-modal').style.display = 'flex';
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// GPA & Status Handlers
window.showGPAModal = function(id, currentGPA) {
    document.getElementById('gpa-student-id').value = id;
    document.getElementById('gpa').value = currentGPA.toFixed(2);
    document.getElementById('gpa-modal').style.display = 'flex';
}

async function handleGPASubmit(event) {
    event.preventDefault();
    const id = document.getElementById('gpa-student-id').value;
    const gpa = parseFloat(document.getElementById('gpa').value);
    
    try {
        const response = await fetch(`${API_BASE_URL}/students/${id}/gpa`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gpa })
        });
        if (!response.ok) throw new Error((await response.json()).error);
        
        alert('GPA updated successfully!');
        document.getElementById('gpa-modal').style.display = 'none';
        loadStudents(currentStatusFilter, currentMajorFilter);
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

window.showStatusModal = function(id, currentStatus) {
    document.getElementById('status-student-id').value = id;
    document.getElementById('status').value = currentStatus;
    document.getElementById('status-modal').style.display = 'flex';
}

async function handleStatusSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('status-student-id').value;
    const status = document.getElementById('status').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/students/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        if (!response.ok) throw new Error((await response.json()).error);
        
        alert('Status updated successfully!');
        document.getElementById('status-modal').style.display = 'none';
        loadStudents(currentStatusFilter, currentMajorFilter);
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

window.deleteStudent = async function(id, status) {
    if (status === 'active') {
        alert('Cannot delete active student. Change status first.');
        return;
    }
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/students/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error((await response.json()).error);
        
        alert('Student deleted successfully!');
        loadStudents(currentStatusFilter, currentMajorFilter);
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}