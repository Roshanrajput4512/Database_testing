import sqlite3
import os

def create_sample_db():
    db_path = 'college_test.db'
    if os.path.exists(db_path):
        os.remove(db_path)
        
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # DO NOT enable PRAGMA foreign_keys = ON so we can insert violations.

    # 1. Departments
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS Departments (
            dept_id INTEGER PRIMARY KEY,
            dept_name TEXT,
            office_location TEXT
        )
    """)

    # 2. Students
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS Students (
            student_id INTEGER PRIMARY KEY,
            name TEXT,
            email TEXT,
            dept_id INTEGER,
            hobbies TEXT, -- 1NF Violation: comma separated values
            FOREIGN KEY (dept_id) REFERENCES Departments(dept_id)
        )
    """)

    # 3. Courses
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS Courses (
            course_id INTEGER PRIMARY KEY,
            title TEXT,
            dept_id INTEGER,
            credits INTEGER,
            FOREIGN KEY (dept_id) REFERENCES Departments(dept_id)
        )
    """)

    # 4. Enrollments
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS Enrollments (
            enrollment_id INTEGER PRIMARY KEY,
            student_id INTEGER,
            course_id INTEGER,
            grade TEXT,
            FOREIGN KEY (student_id) REFERENCES Students(student_id),
            FOREIGN KEY (course_id) REFERENCES Courses(course_id)
        )
    """)
    
    # --- Insert Valid Data ---
    cursor.execute("INSERT INTO Departments (dept_id, dept_name, office_location) VALUES (1, 'Computer Science', 'Building A')")
    cursor.execute("INSERT INTO Departments (dept_id, dept_name, office_location) VALUES (2, 'Mathematics', 'Building B')")

    cursor.execute("INSERT INTO Students (student_id, name, email, dept_id, hobbies) VALUES (101, 'Alice Smith', 'alice@college.edu', 1, 'coding,chess,reading')")
    cursor.execute("INSERT INTO Students (student_id, name, email, dept_id, hobbies) VALUES (102, 'Bob Jones', 'bob@college.edu', 2, 'math,soccer')")
    
    cursor.execute("INSERT INTO Courses (course_id, title, dept_id, credits) VALUES (501, 'Intro to CS', 1, 4)")
    cursor.execute("INSERT INTO Courses (course_id, title, dept_id, credits) VALUES (502, 'Calculus I', 2, 4)")

    cursor.execute("INSERT INTO Enrollments (enrollment_id, student_id, course_id, grade) VALUES (1, 101, 501, 'A')")
    cursor.execute("INSERT INTO Enrollments (enrollment_id, student_id, course_id, grade) VALUES (2, 102, 502, 'B')")
    
    # --- Insert Invalid Data (Consistency Violations) ---
    
    # Orphan Student (referencing non-existent Dept ID 99)
    cursor.execute("INSERT INTO Students (student_id, name, email, dept_id, hobbies) VALUES (103, 'Charlie', 'charlie@college.edu', 99, 'swimming')")
    
    # Orphan Enrollment (referencing non-existent Student ID 999)
    cursor.execute("INSERT INTO Enrollments (enrollment_id, student_id, course_id, grade) VALUES (3, 999, 501, 'F')")
    
    conn.commit()
    conn.close()
    print(f"Sample database '{db_path}' created with College theme and intentional errors.")

if __name__ == "__main__":
    create_sample_db()
