import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app import create_app, db

app = create_app()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        print("Tables created.")
        
        # Auto-seed if empty
        from app.models.student import Student
        if Student.query.count() == 0:
            print("Seeding initial data...")
            import seed_data
            seed_data.seed()
    
    app.run(debug=True, port=5000, host='0.0.0.0')
