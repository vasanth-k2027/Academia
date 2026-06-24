from app import db

class LabPerformance(db.Model):
    __tablename__ = 'lab_performance'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    subject = db.Column(db.String(100), nullable=False)
    experiment_name = db.Column(db.String(200))
    marks_obtained = db.Column(db.Float, default=0)
    max_marks = db.Column(db.Float, default=50)
    completion_status = db.Column(db.String(20), default='Completed')
    semester = db.Column(db.Integer, default=1)
    viva_marks = db.Column(db.Float, default=0)
    practical_marks = db.Column(db.Float, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'subject': self.subject,
            'experiment_name': self.experiment_name,
            'marks_obtained': self.marks_obtained,
            'max_marks': self.max_marks,
            'completion_status': self.completion_status,
            'semester': self.semester,
            'viva_marks': self.viva_marks,
            'practical_marks': self.practical_marks,
            'percentage': round((self.marks_obtained / self.max_marks * 100), 1) if self.max_marks > 0 else 0
        }
