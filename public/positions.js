let positions = [];
let departments = [];
let currentEditId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadPositions();
    loadDepartments();
    loadUserProfile();
    
    document.getElementById('addPositionBtn').addEventListener('click', showAddPositionModal);
    document.getElementById('positionForm').addEventListener('submit', handlePositionSubmit);
    document.getElementById('cancelPositionBtn').addEventListener('click', hidePositionModal);
    document.querySelector('.close').addEventListener('click', hidePositionModal);
});

async function loadPositions() {
    try {
        const response = await fetch('/api/positions');
        positions = await response.json();
        renderPositions();
    } catch (error) {
        console.error('Error loading positions:', error);
    }
}

async function loadDepartments() {
    try {
        const response = await fetch('/api/departments');
        departments = await response.json();
        populateDepartmentSelect();
    } catch (error) {
        console.error('Error loading departments:', error);
    }
}

function populateDepartmentSelect() {
    const select = document.getElementById('positionDepartment');
    select.innerHTML = '<option value="">Select Department</option>';
    departments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept.id;
        option.textContent = dept.name;
        select.appendChild(option);
    });
}

function renderPositions() {
    const tbody = document.getElementById('positionsTableBody');
    tbody.innerHTML = '';
    
    positions.forEach(position => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${position.title}</td>
            <td>${position.description || 'N/A'}</td>
            <td>${position.department_name || 'N/A'}</td>
            <td>${formatDate(position.created_at)}</td>
            <td>
                <button class="btn-edit" onclick="editPosition(${position.id})">Edit</button>
                <button class="btn-danger" onclick="deletePosition(${position.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showAddPositionModal() {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = 'Add Position';
    document.getElementById('positionForm').reset();
    document.getElementById('positionModal').style.display = 'block';
}

function editPosition(id) {
    currentEditId = id;
    const position = positions.find(pos => pos.id === id);
    
    document.getElementById('modalTitle').textContent = 'Edit Position';
    document.getElementById('positionTitle').value = position.title;
    document.getElementById('positionDescription').value = position.description || '';
    document.getElementById('positionDepartment').value = position.department_id || '';
    
    document.getElementById('positionModal').style.display = 'block';
}

function hidePositionModal() {
    document.getElementById('positionModal').style.display = 'none';
    document.getElementById('positionForm').reset();
    currentEditId = null;
}

async function handlePositionSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        let response;
        if (currentEditId) {
            response = await fetch(`/api/positions/${currentEditId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch('/api/positions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }
        
        if (response.ok) {
            hidePositionModal();
            loadPositions();
        } else {
            alert('Error saving position');
        }
    } catch (error) {
        console.error('Error saving position:', error);
        alert('Error saving position');
    }
}

async function deletePosition(id) {
    if (confirm('Are you sure you want to delete this position?')) {
        try {
            const response = await fetch(`/api/positions/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadPositions();
            } else {
                alert('Error deleting position');
            }
        } catch (error) {
            console.error('Error deleting position:', error);
            alert('Error deleting position');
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
