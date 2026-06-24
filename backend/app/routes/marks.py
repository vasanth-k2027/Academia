from flask import Blueprint, jsonify, request
from app import db
from app.models.marks import Marks, CGPA
from collections import defaultdict

marks_bp = Blueprint('marks', __name__, url_prefix='/api/marks')

def compute_grade(total):
    if total >= 90: return 'O'
    if total >= 80: return 'A+'
    if total >= 70: return 'A'
    if total >= 60: return 'B+'
    if total >= 50: return 'B'
    if total >= 40: return 'C'
    return 'F'

@marks_bp.route('/', methods=['GET'])
def get_marks():
    student_id = request.args.get('student_id')
    exam_type = request.args.get('exam_type')
    semester = request.args.get('semester')
    query = Marks.query
    if student_id: query = query.filter_by(student_id=student_id)
    if exam_type: query = query.filter_by(exam_type=exam_type)
    if semester: query = query.filter_by(semester=int(semester))
    records = query.all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in records]})

@marks_bp.route('/', methods=['POST'])
def add_marks():
    data = request.get_json()
    try:
        total = (data.get('internal_marks', 0) + data.get('mid_marks', 0) +
                 data.get('semester_marks', 0) + data.get('assignment_marks', 0))
        grade = compute_grade(total)
        mark = Marks(
            student_id=data['student_id'], subject=data['subject'],
            internal_marks=data.get('internal_marks', 0), mid_marks=data.get('mid_marks', 0),
            semester_marks=data.get('semester_marks', 0), assignment_marks=data.get('assignment_marks', 0),
            total=total, grade=grade, semester=data.get('semester', 1), exam_type=data.get('exam_type', 'Regular')
        )
        db.session.add(mark)
        db.session.commit()
        return jsonify({'success': True, 'data': mark.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@marks_bp.route('/<int:mark_id>', methods=['PUT'])
def update_marks(mark_id):
    mark = Marks.query.get_or_404(mark_id)
    data = request.get_json()
    for field in ['internal_marks', 'mid_marks', 'semester_marks', 'assignment_marks']:
        if field in data: setattr(mark, field, data[field])
    mark.total = mark.internal_marks + mark.mid_marks + mark.semester_marks + mark.assignment_marks
    mark.grade = compute_grade(mark.total)
    db.session.commit()
    return jsonify({'success': True, 'data': mark.to_dict()})

@marks_bp.route('/cgpa/<int:student_id>', methods=['GET'])
def get_cgpa(student_id):
    records = CGPA.query.filter_by(student_id=student_id).order_by(CGPA.semester).all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in records]})

@marks_bp.route('/subject-performance', methods=['GET'])
def subject_performance():
    records = Marks.query.all()
    subject_data = defaultdict(list)
    for r in records:
        subject_data[r.subject].append(r.total)
    result = [{'subject': s, 'avg_marks': round(sum(v) / len(v), 1), 'count': len(v)} for s, v in subject_data.items()]
    return jsonify({'success': True, 'data': sorted(result, key=lambda x: x['avg_marks'], reverse=True)})

@marks_bp.route('/grade-distribution', methods=['GET'])
def grade_distribution():
    records = Marks.query.all()
    grade_count = defaultdict(int)
    for r in records:
        grade_count[r.grade] += 1
    result = [{'grade': g, 'count': c} for g, c in sorted(grade_count.items())]
    return jsonify({'success': True, 'data': result})
