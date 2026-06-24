from app import db

class Marks(db.Model):
    __tablename__ = 'marks'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    subject = db.Column(db.String(100), nullable=False)
    internal_marks = db.Column(db.Float, default=0)
    mid_marks = db.Column(db.Float, default=0)
    semester_marks = db.Column(db.Float, default=0)
    assignment_marks = db.Column(db.Float, default=0)
    total = db.Column(db.Float, default=0)
    grade = db.Column(db.String(2), default='F')
    semester = db.Column(db.Integer, default=1)
    exam_type = db.Column(db.String(20), default='Regular')

    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'subject': self.subject,
            'internal_marks': self.internal_marks,
            'mid_marks': self.mid_marks,
            'semester_marks': self.semester_marks,
            'assignment_marks': self.assignment_marks,
            'total': self.total,
            'grade': self.grade,
            'semester': self.semester,
            'exam_type': self.exam_type
        }

class CGPA(db.Model):
    __tablename__ = 'cgpa'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    semester = db.Column(db.Integer, nullable=False)
    sgpa = db.Column(db.Float, default=0)
    cgpa = db.Column(db.Float, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'semester': self.semester,
            'sgpa': self.sgpa,
            'cgpa': self.cgpa
        }
