from flask import Blueprint, jsonify, request
from app import db
from app.models.student import Student

students_bp = Blueprint('students', __name__, url_prefix='/api/students')

@students_bp.route('/', methods=['GET'])
def get_students():
    search = request.args.get('search', '')
    department = request.args.get('department', '')
    year = request.args.get('year', '')

    query = Student.query
    if search:
        query = query.filter(Student.name.ilike(f'%{search}%') | Student.student_id.ilike(f'%{search}%'))
    if department:
        query = query.filter_by(department=department)
    if year:
        query = query.filter_by(year=int(year))

    students = query.order_by(Student.name).all()
    return jsonify({'success': True, 'data': [s.to_dict() for s in students], 'total': len(students)})

@students_bp.route('/<int:student_id>', methods=['GET'])
def get_student(student_id):
    student = Student.query.get_or_404(student_id)
    data = student.to_dict()
    if student.cgpa_records:
        latest_cgpa = sorted(student.cgpa_records, key=lambda x: x.semester)[-1]
        data['cgpa'] = latest_cgpa.cgpa
        data['sgpa'] = latest_cgpa.sgpa
    if student.placement:
        data['placement'] = student.placement.to_dict()
    return jsonify({'success': True, 'data': data})

@students_bp.route('/', methods=['POST'])
def add_student():
    data = request.get_json()
    try:
        student = Student(
            student_id=data['student_id'], name=data['name'],
            email=data['email'], department=data['department'],
            year=data.get('year', 1), semester=data.get('semester', 1),
            phone=data.get('phone', '')
        )
        db.session.add(student)
        db.session.commit()
        return jsonify({'success': True, 'data': student.to_dict(), 'message': 'Student added'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>', methods=['PUT'])
def update_student(student_id):
    student = Student.query.get_or_404(student_id)
    data = request.get_json()
    for field in ['name', 'email', 'department', 'year', 'semester', 'phone']:
        if field in data:
            setattr(student, field, data[field])
    try:
        db.session.commit()
        return jsonify({'success': True, 'data': student.to_dict()})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>', methods=['DELETE'])
def delete_student(student_id):
    student = Student.query.get_or_404(student_id)
    db.session.delete(student)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Student deleted'})

@students_bp.route('/stats', methods=['GET'])
def get_stats():
    total = Student.query.count()
    by_dept = db.session.query(Student.department, db.func.count(Student.id)).group_by(Student.department).all()
    return jsonify({
        'success': True,
        'data': {
            'total': total,
            'by_department': [{'department': d, 'count': c} for d, c in by_dept]
        }
    })

# Helper
def compute_grade(total):
    if total >= 90: return 'O'
    if total >= 80: return 'A+'
    if total >= 70: return 'A'
    if total >= 60: return 'B+'
    if total >= 50: return 'B'
    if total >= 40: return 'C'
    return 'F'

# --- Sub-resource: Attendance ---
from app.models.attendance import Attendance

@students_bp.route('/<int:student_id>/attendance', methods=['GET'])
def get_student_attendance(student_id):
    Student.query.get_or_404(student_id)
    records = Attendance.query.filter_by(student_id=student_id).order_by(Attendance.date.desc()).all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in records]})

@students_bp.route('/<int:student_id>/attendance', methods=['POST'])
def add_student_attendance(student_id):
    Student.query.get_or_404(student_id)
    data = request.get_json()
    try:
        dt = datetime.strptime(data['date'], '%Y-%m-%d').date() if isinstance(data['date'], str) else data['date']
        record = Attendance(
            student_id=student_id,
            subject=data['subject'],
            date=dt,
            status=data.get('status', 'Present'),
            semester=data.get('semester', 1)
        )
        db.session.add(record)
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict(), 'message': 'Attendance recorded'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>/attendance/<int:att_id>', methods=['PUT'])
def update_student_attendance(student_id, att_id):
    Student.query.get_or_404(student_id)
    record = Attendance.query.get_or_404(att_id)
    data = request.get_json()
    try:
        if 'subject' in data: record.subject = data['subject']
        if 'date' in data: record.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        if 'status' in data: record.status = data['status']
        if 'semester' in data: record.semester = int(data['semester'])
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict(), 'message': 'Attendance updated'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>/attendance/<int:att_id>', methods=['DELETE'])
def delete_student_attendance(student_id, att_id):
    Student.query.get_or_404(student_id)
    record = Attendance.query.get_or_404(att_id)
    try:
        db.session.delete(record)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Attendance deleted'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400


# --- Sub-resource: Marks ---
from app.models.marks import Marks, CGPA

@students_bp.route('/<int:student_id>/marks', methods=['GET'])
def get_student_marks(student_id):
    Student.query.get_or_404(student_id)
    records = Marks.query.filter_by(student_id=student_id).all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in records]})

@students_bp.route('/<int:student_id>/marks', methods=['POST'])
def add_student_marks(student_id):
    Student.query.get_or_404(student_id)
    data = request.get_json()
    try:
        internal = float(data.get('internal_marks', 0))
        mid = float(data.get('mid_marks', 0))
        semester_marks = float(data.get('semester_marks', 0))
        assignment = float(data.get('assignment_marks', 0))
        total = internal + mid + semester_marks + assignment
        grade = compute_grade(total)
        
        record = Marks(
            student_id=student_id,
            subject=data['subject'],
            internal_marks=internal,
            mid_marks=mid,
            semester_marks=semester_marks,
            assignment_marks=assignment,
            total=total,
            grade=grade,
            semester=int(data.get('semester', 1)),
            exam_type=data.get('exam_type', 'Regular')
        )
        db.session.add(record)
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict(), 'message': 'Marks added'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>/marks/<int:mark_id>', methods=['PUT'])
def update_student_marks(student_id, mark_id):
    Student.query.get_or_404(student_id)
    record = Marks.query.get_or_404(mark_id)
    data = request.get_json()
    try:
        if 'subject' in data: record.subject = data['subject']
        if 'internal_marks' in data: record.internal_marks = float(data['internal_marks'])
        if 'mid_marks' in data: record.mid_marks = float(data['mid_marks'])
        if 'semester_marks' in data: record.semester_marks = float(data['semester_marks'])
        if 'assignment_marks' in data: record.assignment_marks = float(data['assignment_marks'])
        if 'semester' in data: record.semester = int(data['semester'])
        if 'exam_type' in data: record.exam_type = data['exam_type']
        
        record.total = record.internal_marks + record.mid_marks + record.semester_marks + record.assignment_marks
        record.grade = compute_grade(record.total)
        
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict(), 'message': 'Marks updated'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>/marks/<int:mark_id>', methods=['DELETE'])
def delete_student_marks(student_id, mark_id):
    Student.query.get_or_404(student_id)
    record = Marks.query.get_or_404(mark_id)
    try:
        db.session.delete(record)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Marks deleted'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400


# --- Sub-resource: Lab Performance ---
from app.models.lab import LabPerformance

@students_bp.route('/<int:student_id>/labs', methods=['GET'])
def get_student_labs(student_id):
    Student.query.get_or_404(student_id)
    records = LabPerformance.query.filter_by(student_id=student_id).all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in records]})

@students_bp.route('/<int:student_id>/labs', methods=['POST'])
def add_student_lab(student_id):
    Student.query.get_or_404(student_id)
    data = request.get_json()
    try:
        record = LabPerformance(
            student_id=student_id,
            subject=data['subject'],
            experiment_name=data.get('experiment_name', ''),
            marks_obtained=float(data.get('marks_obtained', 0)),
            max_marks=float(data.get('max_marks', 50)),
            completion_status=data.get('completion_status', 'Completed'),
            semester=int(data.get('semester', 1)),
            viva_marks=float(data.get('viva_marks', 0)),
            practical_marks=float(data.get('practical_marks', 0))
        )
        db.session.add(record)
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict(), 'message': 'Lab score added'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>/labs/<int:lab_id>', methods=['PUT'])
def update_student_lab(student_id, lab_id):
    Student.query.get_or_404(student_id)
    record = LabPerformance.query.get_or_404(lab_id)
    data = request.get_json()
    try:
        if 'subject' in data: record.subject = data['subject']
        if 'experiment_name' in data: record.experiment_name = data['experiment_name']
        if 'marks_obtained' in data: record.marks_obtained = float(data['marks_obtained'])
        if 'max_marks' in data: record.max_marks = float(data['max_marks'])
        if 'completion_status' in data: record.completion_status = data['completion_status']
        if 'semester' in data: record.semester = int(data['semester'])
        if 'viva_marks' in data: record.viva_marks = float(data['viva_marks'])
        if 'practical_marks' in data: record.practical_marks = float(data['practical_marks'])
        
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict(), 'message': 'Lab score updated'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>/labs/<int:lab_id>', methods=['DELETE'])
def delete_student_lab(student_id, lab_id):
    Student.query.get_or_404(student_id)
    record = LabPerformance.query.get_or_404(lab_id)
    try:
        db.session.delete(record)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Lab score deleted'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400


# --- Sub-resource: CGPA Records ---
@students_bp.route('/<int:student_id>/cgpa', methods=['GET'])
def get_student_cgpa_records(student_id):
    Student.query.get_or_404(student_id)
    records = CGPA.query.filter_by(student_id=student_id).order_by(CGPA.semester).all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in records]})

@students_bp.route('/<int:student_id>/cgpa', methods=['POST'])
def add_student_cgpa_record(student_id):
    Student.query.get_or_404(student_id)
    data = request.get_json()
    try:
        record = CGPA(
            student_id=student_id,
            semester=int(data['semester']),
            sgpa=float(data.get('sgpa', 0)),
            cgpa=float(data.get('cgpa', 0))
        )
        db.session.add(record)
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict(), 'message': 'Semester result added'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>/cgpa/<int:cgpa_id>', methods=['PUT'])
def update_student_cgpa_record(student_id, cgpa_id):
    Student.query.get_or_404(student_id)
    record = CGPA.query.get_or_404(cgpa_id)
    data = request.get_json()
    try:
        if 'semester' in data: record.semester = int(data['semester'])
        if 'sgpa' in data: record.sgpa = float(data['sgpa'])
        if 'cgpa' in data: record.cgpa = float(data['cgpa'])
        db.session.commit()
        return jsonify({'success': True, 'data': record.to_dict(), 'message': 'Semester result updated'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@students_bp.route('/<int:student_id>/cgpa/<int:cgpa_id>', methods=['DELETE'])
def delete_student_cgpa_record(student_id, cgpa_id):
    Student.query.get_or_404(student_id)
    record = CGPA.query.get_or_404(cgpa_id)
    try:
        db.session.delete(record)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Semester result deleted'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400


# --- Sub-resource: Placement Readiness ---
from app.models.placement import PlacementReadiness

@students_bp.route('/<int:student_id>/placement', methods=['GET'])
def get_student_placement(student_id):
    Student.query.get_or_404(student_id)
    placement = PlacementReadiness.query.filter_by(student_id=student_id).first()
    if not placement:
        return jsonify({'success': True, 'data': None})
    return jsonify({'success': True, 'data': placement.to_dict()})

@students_bp.route('/<int:student_id>/placement', methods=['POST', 'PUT'])
def update_student_placement(student_id):
    Student.query.get_or_404(student_id)
    placement = PlacementReadiness.query.filter_by(student_id=student_id).first()
    data = request.get_json()
    try:
        if not placement:
            placement = PlacementReadiness(student_id=student_id)
            db.session.add(placement)
        
        if 'coding_score' in data: placement.coding_score = float(data['coding_score'])
        if 'aptitude_score' in data: placement.aptitude_score = float(data['aptitude_score'])
        if 'communication_score' in data: placement.communication_score = float(data['communication_score'])
        if 'technical_score' in data: placement.technical_score = float(data['technical_score'])
        if 'projects_count' in data: placement.projects_count = int(data['projects_count'])
        if 'internships_count' in data: placement.internships_count = int(data['internships_count'])
        if 'certifications_count' in data: placement.certifications_count = int(data['certifications_count'])
        if 'placement_status' in data: placement.placement_status = data['placement_status']
        if 'company_placed' in data: placement.company_placed = data['company_placed']
        if 'package_lpa' in data: placement.package_lpa = float(data['package_lpa'])
        
        db.session.commit()
        return jsonify({'success': True, 'data': placement.to_dict(), 'message': 'Placement data updated'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400
