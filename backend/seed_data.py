import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app import create_app, db
import random
from datetime import date, timedelta

app = create_app()

DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT']
SUBJECTS = {
    'CSE': ['Data Structures', 'DBMS', 'Operating Systems', 'Computer Networks', 'Software Engineering', 'Machine Learning'],
    'ECE': ['Digital Electronics', 'Signals & Systems', 'Communication Systems', 'VLSI Design', 'Microprocessors', 'DSP'],
    'EEE': ['Circuit Theory', 'Electrical Machines', 'Power Systems', 'Control Systems', 'Power Electronics', 'Drives'],
    'MECH': ['Thermodynamics', 'Fluid Mechanics', 'Machine Design', 'Manufacturing', 'CAD/CAM', 'Heat Transfer'],
    'CIVIL': ['Structural Analysis', 'Geotechnics', 'Hydraulics', 'Transportation', 'Surveying', 'Environmental Engg'],
    'IT': ['Web Technologies', 'Cloud Computing', 'Cyber Security', 'AI & ML', 'Mobile Applications', 'Big Data']
}
FIRST_NAMES = ['Arjun','Priya','Rahul','Sneha','Vikram','Ananya','Karthik','Divya','Arun','Meera',
               'Suresh','Kavitha','Rajesh','Lakshmi','Sanjay','Nithya','Mohan','Swathi','Vinay','Pooja',
               'Naveen','Deepika','Ravi','Sangeetha','Manoj','Revathi','Ganesh','Shalini','Praveen','Vani',
               'Ashwin','Hema','Bharath','Uma','Chetan','Jayanthi','Dinesh','Nandini','Gopal','Shobha']
LAST_NAMES = ['Kumar','Sharma','Patel','Singh','Reddy','Nair','Rao','Iyer','Gupta','Pillai',
              'Verma','Joshi','Menon','Krishnan','Rajan','Sundar','Murthy','Venkat','Naidu','Subramanian']
COMPANIES = ['TCS','Infosys','Wipro','HCL','Tech Mahindra','Cognizant','Accenture','IBM','Google','Amazon']

def seed():
    with app.app_context():
        from app.models.student import Student
        from app.models.attendance import Attendance
        from app.models.marks import Marks, CGPA
        from app.models.lab import LabPerformance
        from app.models.placement import PlacementReadiness

        if Student.query.count() > 0:
            print("Database already seeded. Skipping.")
            return

        print("Seeding database...")
        students = []
        year_count = {dept: {'21': 0, '22': 0, '23': 0, '24': 0} for dept in DEPARTMENTS}

        for i in range(80):
            dept = DEPARTMENTS[i % len(DEPARTMENTS)]
            year = random.randint(1, 4)
            yr_str = str(21 + (4 - year))
            year_count[dept][yr_str] += 1
            count = year_count[dept][yr_str]
            dept_code = dept[:2]
            sid = f"{yr_str}{dept_code}{count:03d}"
            name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
            email = f"{name.lower().replace(' ','.')}{i}@college.edu"
            s = Student(student_id=sid, name=name, email=email, department=dept,
                        year=year, semester=year*2, phone=f"9{random.randint(100000000,999999999)}")
            db.session.add(s)
            students.append((s, dept, year))

        db.session.flush()

        start_date = date(2024, 1, 1)
        for s, dept, year in students:
            subjects = SUBJECTS.get(dept, SUBJECTS['CSE'])
            # Attendance records
            base_att = random.randint(60, 98)
            for day_offset in range(90):
                d = start_date + timedelta(days=day_offset)
                if d.weekday() >= 5: continue
                for subj in subjects[:4]:
                    roll = random.randint(1, 100)
                    if roll <= base_att:
                        status = 'Present'
                    elif roll <= base_att + 5:
                        status = 'Late'
                    else:
                        status = 'Absent'
                    db.session.add(Attendance(student_id=s.id, subject=subj, date=d, status=status, semester=year*2))

            # Marks records
            base_perf = random.randint(40, 95)
            for sem in range(1, year*2+1):
                for subj in subjects:
                    variance = random.randint(-15, 15)
                    internal = max(0, min(50, round(base_perf/2 + variance * 0.5)))
                    mid = max(0, min(30, round(base_perf * 0.3 + variance * 0.3)))
                    sem_m = max(0, min(100, round(base_perf + variance)))
                    assignment = max(0, min(20, round(base_perf * 0.2)))
                    total = round((internal/50 + mid/30 + sem_m/100 + assignment/20) / 4 * 100)
                    grade = 'O' if total>=90 else 'A+' if total>=80 else 'A' if total>=70 else 'B+' if total>=60 else 'B' if total>=50 else 'C' if total>=40 else 'F'
                    db.session.add(Marks(student_id=s.id, subject=subj, internal_marks=internal, mid_marks=mid,
                                        semester_marks=sem_m, assignment_marks=assignment, total=total, grade=grade,
                                        semester=sem, exam_type='Regular'))

            # CGPA records
            cgpa_val = round(base_perf / 10, 2)
            for sem in range(1, year*2+1):
                sgpa = round(cgpa_val + random.uniform(-0.3, 0.3), 2)
                cgpa_val = round((cgpa_val * sem + sgpa) / (sem + 1), 2)
                db.session.add(CGPA(student_id=s.id, semester=sem, sgpa=max(4,min(10,sgpa)), cgpa=max(4,min(10,cgpa_val))))

            # Lab records
            lab_subjects = subjects[:3]
            experiments = [
                ['Array Operations', 'Linked List', 'Tree Traversal', 'Sorting Algorithms'],
                ['Ohms Law Verification', 'RC Circuit', 'RL Circuit', 'Half Wave Rectifier'],
                ['SQL Queries', 'PL/SQL', 'Joins & Views', 'Triggers']
            ]
            for idx, subj in enumerate(lab_subjects):
                exps = experiments[idx % len(experiments)]
                for exp in exps:
                    max_m = 50
                    practical = random.randint(15, 30)
                    viva = random.randint(5, 20)
                    obtained = practical + viva
                    status = 'Completed' if obtained > 20 else 'Incomplete'
                    db.session.add(LabPerformance(student_id=s.id, subject=subj, experiment_name=exp,
                                                  marks_obtained=obtained, max_marks=max_m,
                                                  completion_status=status, semester=year*2,
                                                  viva_marks=viva, practical_marks=practical))

            # Placement
            placed = random.random() < 0.35 and year == 4
            company = random.choice(COMPANIES) if placed else None
            package = round(random.uniform(3.5, 18.0), 2) if placed else 0
            db.session.add(PlacementReadiness(
                student_id=s.id,
                coding_score=random.randint(30, 95),
                aptitude_score=random.randint(35, 90),
                communication_score=random.randint(40, 95),
                technical_score=random.randint(30, 90),
                projects_count=random.randint(0, 5),
                internships_count=random.randint(0, 3),
                certifications_count=random.randint(0, 6),
                placement_status='Placed' if placed else 'Not Placed',
                company_placed=company,
                package_lpa=package
            ))

        db.session.commit()
        print(f"Seeded {len(students)} students with attendance, marks, CGPA, labs, and placement data.")

if __name__ == '__main__':
    seed()
