from app import db
from datetime import datetime

class Student(db.Model):
    __tablename__ = 'students'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.String(20), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    department = db.Column(db.String(50), nullable=False)
    year = db.Column(db.Integer, nullable=False, default=1)
    semester = db.Column(db.Integer, nullable=False, default=1)
    phone = db.Column(db.String(15))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    attendance = db.relationship('Attendance', backref='student', lazy=True, cascade='all, delete-orphan')
    marks = db.relationship('Marks', backref='student', lazy=True, cascade='all, delete-orphan')
    cgpa_records = db.relationship('CGPA', backref='student', lazy=True, cascade='all, delete-orphan')
    lab_records = db.relationship('LabPerformance', backref='student', lazy=True, cascade='all, delete-orphan')
    placement = db.relationship('PlacementReadiness', backref='student', uselist=False, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'name': self.name,
            'email': self.email,
            'department': self.department,
            'year': self.year,
            'semester': self.semester,
            'phone': self.phone,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
