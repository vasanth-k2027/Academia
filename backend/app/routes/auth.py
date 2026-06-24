from flask import Blueprint, jsonify, request

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

# Simple in-memory user store for demo
_users = {
    'admin@apas.edu': {'name': 'Admin User', 'password': 'demo123', 'role': 'admin', 'student_id': 'ADMIN001', 'department': 'Administration'},
    'student@apas.edu': {'name': 'Arjun Kumar', 'password': 'demo123', 'role': 'student', 'student_id': '21CS001', 'department': 'CSE'}
}

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '')
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'success': False, 'message': 'Email and password are required'}), 400

    user = _users.get(email)
    if user and user['password'] == password:
        return jsonify({
            'success': True,
            'token': 'demo-token-' + email,
            'user': {
                'name': user['name'],
                'email': email,
                'role': user['role'],
                'student_id': user['student_id'],
                'department': user['department']
            }
        })
    
    # For demo: accept any email with password 'demo123'
    if password == 'demo123':
        return jsonify({
            'success': True,
            'token': 'demo-token-' + email,
            'user': {'name': email.split('@')[0].title(), 'email': email, 'role': 'student', 'student_id': 'DEMO001', 'department': 'CSE'}
        })

    return jsonify({'success': False, 'message': 'Invalid credentials. Use password: demo123'}), 401

@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    required = ['name', 'email', 'password', 'student_id', 'department']
    for field in required:
        if not data.get(field):
            return jsonify({'success': False, 'message': f'{field} is required'}), 400

    email = data['email']
    if email in _users:
        return jsonify({'success': False, 'message': 'Email already registered'}), 409

    _users[email] = {
        'name': data['name'], 'password': data['password'],
        'role': 'student', 'student_id': data['student_id'],
        'department': data['department']
    }
    return jsonify({
        'success': True,
        'message': 'Account created successfully',
        'token': 'demo-token-' + email,
        'user': {'name': data['name'], 'email': email, 'role': 'student', 'student_id': data['student_id'], 'department': data['department']}
    }), 201

@auth_bp.route('/profile', methods=['GET'])
def profile():
    return jsonify({'success': True, 'user': {'name': 'Demo User', 'email': 'demo@apas.edu', 'role': 'student', 'student_id': 'DEMO001', 'department': 'CSE'}})
