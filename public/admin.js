let users = [];
let currentEditId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    loadUserProfile();
    
    document.getElementById('addUserBtn').addEventListener('click', showAddUserModal);
    document.getElementById('userForm').addEventListener('submit', handleUserSubmit);
    document.getElementById('cancelUserBtn').addEventListener('click', hideUserModal);
    document.querySelector('.close').addEventListener('click', hideUserModal);
});

async function loadUsers() {
    try {
        const response = await fetch('/api/users');
        users = await response.json();
        renderUsers();
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

function renderUsers() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.role === 'admin' ? 'Administrator' : 'HR Employee'}</td>
            <td>${formatDate(user.created_at)}</td>
            <td>
                <button class="btn-edit" onclick="editUserRole(${user.id})">Edit Role</button>
                <button class="btn-danger" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showAddUserModal() {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = 'Add User';
    document.getElementById('userForm').reset();
    document.getElementById('userModal').style.display = 'block';
}

function editUserRole(id) {
    currentEditId = id;
    const user = users.find(u => u.id === id);
    
    document.getElementById('modalTitle').textContent = 'Edit User Role';
    document.getElementById('username').value = user.username;
    document.getElementById('username').disabled = true;
    document.getElementById('password').disabled = true;
    document.getElementById('password').required = false;
    document.getElementById('role').value = user.role;
    
    document.getElementById('userModal').style.display = 'block';
}

function hideUserModal() {
    document.getElementById('userModal').style.display = 'none';
    document.getElementById('userForm').reset();
    document.getElementById('username').disabled = false;
    document.getElementById('password').disabled = false;
    document.getElementById('password').required = true;
    currentEditId = null;
}

async function handleUserSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        let response;
        if (currentEditId) {
            response = await fetch(`/api/users/${currentEditId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ role: data.role })
            });
        } else {
            response = await fetch('/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }
        
        if (response.ok) {
            hideUserModal();
            loadUsers();
        } else {
            alert('Error saving user');
        }
    } catch (error) {
        console.error('Error saving user:', error);
        alert('Error saving user');
    }
}

async function deleteUser(id) {
    if (confirm('Are you sure you want to delete this user?')) {
        try {
            const response = await fetch(`/api/users/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadUsers();
            } else {
                alert('Error deleting user');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Error deleting user');
        }
    }
}

async function loadUserProfile() {
    try {
        const response = await fetch('/api/user/profile');
        const user = await response.json();
        
        document.getElementById('currentUser').textContent = `${user.username} (${user.role})`;
        document.getElementById('adminLink').style.display = 'block';
    } catch (error) {
        console.error('Error loading user profile:', error);
    }
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
}
