let departments = [];
let currentEditId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadDepartments();
    loadUserProfile();
    
    document.getElementById('addDepartmentBtn').addEventListener('click', showAddDepartmentModal);
    document.getElementById('departmentForm').addEventListener('submit', handleDepartmentSubmit);
    document.getElementById('cancelDepartmentBtn').addEventListener('click', hideDepartmentModal);
    document.querySelector('.close').addEventListener('click', hideDepartmentModal);
});

async function loadDepartments() {
    try {
        const response = await fetch('/api/departments');
        departments = await response.json();
        renderDepartments();
    } catch (error) {
        console.error('Error loading departments:', error);
    }
}

function renderDepartments() {
    const tbody = document.getElementById('departmentsTableBody');
    tbody.innerHTML = '';
    
    departments.forEach(department => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${department.name}</td>
            <td>${department.description || 'N/A'}</td>
            <td>${formatDate(department.created_at)}</td>
            <td>
                <button class="btn-edit" onclick="editDepartment(${department.id})">Edit</button>
                <button class="btn-danger" onclick="deleteDepartment(${department.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showAddDepartmentModal() {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = 'Add Department';
    document.getElementById('departmentForm').reset();
    document.getElementById('departmentModal').style.display = 'block';
}

function editDepartment(id) {
    currentEditId = id;
    const department = departments.find(dept => dept.id === id);
    
    document.getElementById('modalTitle').textContent = 'Edit Department';
    document.getElementById('departmentName').value = department.name;
    document.getElementById('departmentDescription').value = department.description || '';
    
    document.getElementById('departmentModal').style.display = 'block';
}

function hideDepartmentModal() {
    document.getElementById('departmentModal').style.display = 'none';
    document.getElementById('departmentForm').reset();
    currentEditId = null;
}

async function handleDepartmentSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        let response;
        if (currentEditId) {
            response = await fetch(`/api/departments/${currentEditId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch('/api/departments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }
        
        if (response.ok) {
            hideDepartmentModal();
            loadDepartments();
        } else {
            alert('Error saving department');
        }
    } catch (error) {
        console.error('Error saving department:', error);
        alert('Error saving department');
    }
}

async function deleteDepartment(id) {
    if (confirm('Are you sure you want to delete this department?')) {
        try {
            const response = await fetch(`/api/departments/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadDepartments();
            } else {
                alert('Error deleting department');
            }
        } catch (error) {
            console.error('Error deleting department:', error);
            alert('Error deleting department');
        }
    }
}

async function loadUserProfile() {
    try {
        const response = await fetch('/api/user/profile');
        const user = await response.json();
        
        document.getElementById('currentUser').textContent = `${user.username} (${user.role})`;
        
        if (user.role === 'admin') {
            document.getElementById('adminLink').style.display = 'block';
        }
    } catch (error) {
        console.error('Error loading user profile:', error);
    }
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
}
