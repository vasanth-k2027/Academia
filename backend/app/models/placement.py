from app import db

class PlacementReadiness(db.Model):
    __tablename__ = 'placement_readiness'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False, unique=True)
    coding_score = db.Column(db.Float, default=0)
    aptitude_score = db.Column(db.Float, default=0)
    communication_score = db.Column(db.Float, default=0)
    technical_score = db.Column(db.Float, default=0)
    projects_count = db.Column(db.Integer, default=0)
    internships_count = db.Column(db.Integer, default=0)
    certifications_count = db.Column(db.Integer, default=0)
    placement_status = db.Column(db.String(20), default='Not Placed')
    company_placed = db.Column(db.String(100))
    package_lpa = db.Column(db.Float, default=0)

    def to_dict(self):
        readiness_score = round(
            self.coding_score * 0.25 +
            self.aptitude_score * 0.20 +
            self.communication_score * 0.20 +
            self.technical_score * 0.25 +
            min(self.projects_count * 5, 10), 1
        )
        return {
            'id': self.id,
            'student_id': self.student_id,
            'coding_score': self.coding_score,
            'aptitude_score': self.aptitude_score,
            'communication_score': self.communication_score,
            'technical_score': self.technical_score,
            'projects_count': self.projects_count,
            'internships_count': self.internships_count,
            'certifications_count': self.certifications_count,
            'placement_status': self.placement_status,
            'company_placed': self.company_placed,
            'package_lpa': self.package_lpa,
            'readiness_score': readiness_score
        }
