from flask import Blueprint, jsonify

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')

@reports_bp.route('/student/<int:student_id>', methods=['GET'])
def student_report(student_id):
    from app.models.student import Student
    student = Student.query.get_or_404(student_id)
    att_records = student.attendance
    marks_records = student.marks
    cgpa_records = sorted(student.cgpa_records, key=lambda x: x.semester)
    att_pct = round(sum(1 for a in att_records if a.status in ('Present','Late')) / len(att_records) * 100, 1) if att_records else 0
    internal_avg = round(sum(m.internal_marks for m in marks_records) / len(marks_records), 1) if marks_records else 0
    cgpa = cgpa_records[-1].cgpa if cgpa_records else 0
    return jsonify({'success': True, 'data': {
        'student': student.to_dict(),
        'attendance_percentage': att_pct,
        'internal_avg': internal_avg,
        'cgpa': cgpa,
        'total_marks_records': len(marks_records),
        'cgpa_trend': [r.to_dict() for r in cgpa_records]
    }})

@reports_bp.route('/attendance-report', methods=['GET'])
def attendance_report():
    from app.models.student import Student
    students = Student.query.all()
    report = []
    for s in students:
        att = s.attendance
        pct = round(sum(1 for a in att if a.status in ('Present','Late')) / len(att) * 100, 1) if att else 0
        report.append({'student_id': s.student_id, 'name': s.name, 'department': s.department, 'attendance_percentage': pct, 'status': 'Good' if pct >= 75 else 'Low'})
    return jsonify({'success': True, 'data': sorted(report, key=lambda x: x['attendance_percentage'])})

@reports_bp.route('/semester-report', methods=['GET'])
def semester_report():
    from app.models.marks import CGPA
    from collections import defaultdict
    records = CGPA.query.all()
    sem_data = defaultdict(list)
    for r in records:
        sem_data[r.semester].append(r.cgpa)
    result = [{'semester': sem, 'avg_cgpa': round(sum(v)/len(v),2), 'students': len(v)} for sem, v in sorted(sem_data.items())]
    return jsonify({'success': True, 'data': result})

@reports_bp.route('/placement-report', methods=['GET'])
def placement_report():
    from app.models.placement import PlacementReadiness
    records = PlacementReadiness.query.all()
    placed = [r for r in records if r.placement_status == 'Placed']
    total = len(records)
    return jsonify({'success': True, 'data': {
        'total_students': total,
        'placed': len(placed),
        'placement_percentage': round(len(placed)/total*100, 1) if total else 0,
        'avg_package': round(sum(r.package_lpa for r in placed) / len(placed), 2) if placed else 0,
        'top_package': max((r.package_lpa for r in placed), default=0),
        'records': [r.to_dict() for r in records[:20]]
    }})
