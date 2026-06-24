from flask import Blueprint, jsonify
from app.models.student import Student
from app.models.marks import Marks, CGPA
from app.models.attendance import Attendance
from app.models.lab import LabPerformance
from app.models.placement import PlacementReadiness
from collections import defaultdict

predictions_bp = Blueprint('predictions', __name__, url_prefix='/api/predictions')

def _get_risk(att_pct, internal_avg, cgpa):
    score = 0
    if att_pct < 60: score += 3
    elif att_pct < 75: score += 2
    else: score += 0
    if internal_avg < 35: score += 3
    elif internal_avg < 50: score += 2
    else: score += 0
    if cgpa < 5.0: score += 2
    elif cgpa < 6.5: score += 1
    if score >= 5: return 'High', round(85 + score, 0)
    if score >= 2: return 'Medium', round(70 + score * 2, 0)
    return 'Low', round(90 + score, 0)

@predictions_bp.route('/risk/<int:student_id>', methods=['GET'])
def risk_prediction(student_id):
    student = Student.query.get_or_404(student_id)
    att_records = student.attendance
    marks_records = student.marks
    cgpa_records = student.cgpa_records

    att_pct = round(sum(1 for a in att_records if a.status in ('Present','Late')) / len(att_records) * 100, 1) if att_records else 0
    internal_avg = round(sum(m.internal_marks for m in marks_records) / len(marks_records), 1) if marks_records else 0
    cgpa = sorted(cgpa_records, key=lambda x: x.semester)[-1].cgpa if cgpa_records else 0

    risk_level, confidence = _get_risk(att_pct, internal_avg, cgpa)
    factors = []
    if att_pct < 75: factors.append(f'Attendance {att_pct}% is below 75% threshold')
    if internal_avg < 50: factors.append(f'Internal marks avg {internal_avg} needs improvement')
    if cgpa < 6.5: factors.append(f'CGPA {cgpa} below target 6.5')

    return jsonify({'success': True, 'data': {
        'student': student.to_dict(),
        'risk_level': risk_level, 'confidence': confidence,
        'attendance_percentage': att_pct, 'internal_avg': internal_avg, 'cgpa': cgpa,
        'risk_factors': factors,
        'message': f'Students with attendance {att_pct:.0f}% and internal marks {internal_avg:.0f} are at {risk_level.lower()} risk.'
    }})

@predictions_bp.route('/risk-overview', methods=['GET'])
def risk_overview():
    students = Student.query.all()
    low, medium, high = 0, 0, 0
    student_risks = []
    for s in students:
        att_pct = round(sum(1 for a in s.attendance if a.status in ('Present','Late')) / len(s.attendance) * 100, 1) if s.attendance else 0
        internal_avg = round(sum(m.internal_marks for m in s.marks) / len(s.marks), 1) if s.marks else 0
        cgpa = sorted(s.cgpa_records, key=lambda x: x.semester)[-1].cgpa if s.cgpa_records else 0
        risk, conf = _get_risk(att_pct, internal_avg, cgpa)
        if risk == 'Low': low += 1
        elif risk == 'Medium': medium += 1
        else: high += 1
        student_risks.append({'id': s.id, 'name': s.name, 'student_id': s.student_id,
                              'department': s.department, 'risk_level': risk, 'confidence': conf,
                              'attendance': att_pct, 'internal_avg': internal_avg})
    return jsonify({'success': True, 'data': {
        'distribution': [{'risk': 'Low', 'count': low}, {'risk': 'Medium', 'count': medium}, {'risk': 'High', 'count': high}],
        'students': sorted(student_risks, key=lambda x: ['Low','Medium','High'].index(x['risk_level']), reverse=True)[:30]
    }})

@predictions_bp.route('/placement-readiness/<int:student_id>', methods=['GET'])
def placement_readiness(student_id):
    student = Student.query.get_or_404(student_id)
    placement = student.placement
    cgpa_records = sorted(student.cgpa_records, key=lambda x: x.semester)
    cgpa = cgpa_records[-1].cgpa if cgpa_records else 0
    att_pct = round(sum(1 for a in student.attendance if a.status in ('Present','Late')) / len(student.attendance) * 100, 1) if student.attendance else 0

    if placement:
        data = placement.to_dict()
        data['cgpa'] = cgpa
        data['attendance'] = att_pct
    else:
        data = {'coding_score': 0, 'aptitude_score': 0, 'technical_score': 0, 'communication_score': 0,
                'readiness_score': 0, 'cgpa': cgpa, 'attendance': att_pct}

    suggestions = []
    if data.get('coding_score', 0) < 60: suggestions.append({'area': 'Coding', 'tip': 'Practice DSA on LeetCode daily'})
    if att_pct < 75: suggestions.append({'area': 'Attendance', 'tip': 'Improve attendance to 75%+'})
    if cgpa < 7.0: suggestions.append({'area': 'Academics', 'tip': 'Focus on CGPA improvement'})
    data['improvement_suggestions'] = suggestions
    return jsonify({'success': True, 'data': data})

@predictions_bp.route('/recommendations/<int:student_id>', methods=['GET'])
def recommendations(student_id):
    student = Student.query.get_or_404(student_id)
    att_pct = round(sum(1 for a in student.attendance if a.status in ('Present','Late')) / len(student.attendance) * 100, 1) if student.attendance else 0
    internal_avg = round(sum(m.internal_marks for m in student.marks) / len(student.marks), 1) if student.marks else 0
    lab_avg = round(sum(l.marks_obtained/l.max_marks*100 for l in student.lab_records if l.max_marks > 0) / len(student.lab_records), 1) if student.lab_records else 0

    recs = []
    if att_pct < 75:
        recs.append({'title': 'Improve Attendance', 'description': f'Your attendance is {att_pct}%. Maintain above 75% to avoid detention.', 'priority': 'high', 'category': 'Attendance', 'icon': 'clock', 'actions': ['Attend all theory classes', 'Inform faculty before absence', 'Review attendance tracker weekly']})
    if internal_avg < 60:
        recs.append({'title': 'Focus on Weak Subjects', 'description': f'Internal average is {internal_avg}. Dedicate extra study hours.', 'priority': 'high', 'category': 'Academics', 'icon': 'book', 'actions': ['Identify lowest scoring subjects', 'Join study groups', 'Consult faculty during office hours']})
    if lab_avg < 70:
        recs.append({'title': 'Practice More Labs', 'description': 'Improve practical performance through regular lab exercises.', 'priority': 'medium', 'category': 'Labs', 'icon': 'flask', 'actions': ['Complete all lab experiments', 'Prepare viva questions', 'Practice coding problems']})
    recs.append({'title': 'Enhance Placement Skills', 'description': 'Develop coding and communication skills for placements.', 'priority': 'medium', 'category': 'Placement', 'icon': 'briefcase', 'actions': ['Solve 2 problems daily on LeetCode', 'Attend mock interviews', 'Build 1 project per semester']})
    recs.append({'title': 'Attend Remedial Classes', 'description': 'Join supplementary sessions to strengthen weak areas.', 'priority': 'low', 'category': 'General', 'icon': 'users', 'actions': ['Check class schedule', 'Register for remedial sessions', 'Form peer study groups']})
    return jsonify({'success': True, 'data': recs})
