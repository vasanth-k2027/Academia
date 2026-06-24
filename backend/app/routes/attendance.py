from flask import Blueprint, jsonify, request
from app import db
from app.models.attendance import Attendance
from app.models.student import Student
from datetime import datetime, date
from collections import defaultdict

attendance_bp = Blueprint('attendance', __name__, url_prefix='/api/attendance')

@attendance_bp.route('/', methods=['GET'])
def get_attendance():
    student_id = request.args.get('student_id')
    subject = request.args.get('subject')
    query = Attendance.query
    if student_id:
        query = query.filter_by(student_id=student_id)
    if subject:
        query = query.filter_by(subject=subject)
    records = query.order_by(Attendance.date.desc()).limit(200).all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in records]})

@attendance_bp.route('/', methods=['POST'])
def record_attendance():
    data = request.get_json()
    try:
        record = Attendance(
            student_id=data['student_id'], subject=data['subject'],
            date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
            status=data.get('status', 'Present'), semester=data.get('semester', 1)
        )
        db.session.add(record)
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@attendance_bp.route('/summary/<int:student_id>', methods=['GET'])
def attendance_summary(student_id):
    records = Attendance.query.filter_by(student_id=student_id).all()
    if not records:
        return jsonify({'success': True, 'data': {'overall_percentage': 0, 'total_classes': 0, 'present': 0, 'absent': 0}})
    total = len(records)
    present = sum(1 for r in records if r.status in ('Present', 'Late'))
    subjects = defaultdict(lambda: {'total': 0, 'present': 0})
    for r in records:
        subjects[r.subject]['total'] += 1
        if r.status in ('Present', 'Late'):
            subjects[r.subject]['present'] += 1
    subject_summary = [{'subject': s, 'total': v['total'], 'present': v['present'],
                         'percentage': round(v['present'] / v['total'] * 100, 1)} for s, v in subjects.items()]
    return jsonify({'success': True, 'data': {
        'overall_percentage': round(present / total * 100, 1),
        'total_classes': total, 'present': present, 'absent': total - present,
        'subjects': sorted(subject_summary, key=lambda x: x['percentage'])
    }})

@attendance_bp.route('/trends', methods=['GET'])
def attendance_trends():
    records = Attendance.query.all()
    monthly = defaultdict(lambda: {'total': 0, 'present': 0})
    for r in records:
        key = r.date.strftime('%b %Y') if r.date else 'Unknown'
        monthly[key]['total'] += 1
        if r.status in ('Present', 'Late'):
            monthly[key]['present'] += 1
    trend_data = [{'month': m, 'percentage': round(v['present'] / v['total'] * 100, 1) if v['total'] > 0 else 0,
                   'present': v['present'], 'total': v['total']} for m, v in monthly.items()]
    return jsonify({'success': True, 'data': trend_data[-6:]})
