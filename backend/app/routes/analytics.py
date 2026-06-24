from flask import Blueprint, jsonify
from app import db
from app.models.student import Student
from app.models.marks import Marks, CGPA
from app.models.attendance import Attendance
from app.models.lab import LabPerformance
from collections import defaultdict

analytics_bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')

@analytics_bp.route('/dashboard', methods=['GET'])
def dashboard():
    try:
        total_students = Student.query.count()
        all_marks = Marks.query.all()
        all_att = Attendance.query.all()
        all_cgpa = CGPA.query.all()
        all_labs = LabPerformance.query.all()

        avg_internal = round(sum(m.internal_marks for m in all_marks) / len(all_marks), 1) if all_marks else 0
        att_pct = round(sum(1 for a in all_att if a.status in ('Present','Late')) / len(all_att) * 100, 1) if all_att else 0
        avg_cgpa = round(sum(c.cgpa for c in all_cgpa) / len(all_cgpa), 2) if all_cgpa else 0
        lab_pct = round(sum(l.marks_obtained / l.max_marks * 100 for l in all_labs if l.max_marks > 0) / len(all_labs), 1) if all_labs else 0

        grade_dist = defaultdict(int)
        for m in all_marks:
            grade_dist[m.grade] += 1

        subj_perf = defaultdict(list)
        for m in all_marks:
            subj_perf[m.subject].append(m.total)
        subject_data = [{'subject': s[:12], 'avg': round(sum(v)/len(v),1)} for s, v in subj_perf.items()][:8]

        sem_cgpa = defaultdict(list)
        for c in all_cgpa:
            sem_cgpa[c.semester].append(c.cgpa)
        sem_trend = [{'semester': f'Sem {s}', 'cgpa': round(sum(v)/len(v),2)} for s, v in sorted(sem_cgpa.items())]

        monthly_att = defaultdict(lambda: {'total':0,'present':0})
        months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
        for a in all_att:
            if a.date:
                key = months[a.date.month - 1]
                monthly_att[key]['total'] += 1
                if a.status in ('Present','Late'):
                    monthly_att[key]['present'] += 1
        att_trend = [{'month': m, 'percentage': round(v['present']/v['total']*100,1) if v['total'] > 0 else 0} for m, v in monthly_att.items()]

        return jsonify({'success': True, 'data': {
            'summary': {
                'total_students': total_students,
                'avg_internal_marks': avg_internal,
                'avg_attendance': att_pct,
                'avg_cgpa': avg_cgpa,
                'avg_lab_performance': lab_pct,
                'risk_level': 'Low' if att_pct > 80 else 'Medium' if att_pct > 65 else 'High'
            },
            'grade_distribution': [{'grade': g, 'count': c, 'percentage': round(c/len(all_marks)*100,1)} for g,c in sorted(grade_dist.items())],
            'subject_performance': subject_data,
            'semester_trends': sem_trend,
            'attendance_trend': att_trend[:6]
        }})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@analytics_bp.route('/rankings', methods=['GET'])
def get_rankings():
    students = Student.query.all()
    rankings = []
    for s in students:
        if s.cgpa_records:
            latest = sorted(s.cgpa_records, key=lambda x: x.semester)[-1]
            rankings.append({'id': s.id, 'name': s.name, 'student_id': s.student_id,
                             'department': s.department, 'cgpa': latest.cgpa, 'semester': latest.semester})
    rankings.sort(key=lambda x: x['cgpa'], reverse=True)
    for i, r in enumerate(rankings):
        r['rank'] = i + 1
    return jsonify({'success': True, 'data': rankings[:20]})

@analytics_bp.route('/weak-subjects', methods=['GET'])
def weak_subjects():
    marks = Marks.query.all()
    subj = defaultdict(lambda: {'total': 0, 'count': 0, 'fail_count': 0})
    for m in marks:
        subj[m.subject]['total'] += m.total
        subj[m.subject]['count'] += 1
        if m.grade == 'F':
            subj[m.subject]['fail_count'] += 1
    result = []
    for s, v in subj.items():
        avg = v['total'] / v['count'] if v['count'] > 0 else 0
        fail_rate = v['fail_count'] / v['count'] * 100 if v['count'] > 0 else 0
        if avg < 60 or fail_rate > 20:
            result.append({
                'subject': s, 'avg_marks': round(avg, 1),
                'fail_rate': round(fail_rate, 1), 'total_students': v['count'],
                'risk': 'High' if avg < 45 else 'Medium'
            })
    return jsonify({'success': True, 'data': sorted(result, key=lambda x: x['avg_marks'])})

@analytics_bp.route('/heatmap', methods=['GET'])
def performance_heatmap():
    marks = Marks.query.all()
    subjects = list(set(m.subject for m in marks))[:8]
    semesters = list(range(1, 7))
    heat_data = []
    for sem in semesters:
        sem_marks = [m for m in marks if m.semester == sem]
        for subj in subjects:
            subj_marks = [m.total for m in sem_marks if m.subject == subj]
            avg = round(sum(subj_marks)/len(subj_marks), 1) if subj_marks else 0
            heat_data.append({'semester': f'Sem {sem}', 'subject': subj[:10], 'value': avg})
    return jsonify({'success': True, 'data': heat_data, 'subjects': [s[:10] for s in subjects], 'semesters': [f'Sem {s}' for s in semesters]})
