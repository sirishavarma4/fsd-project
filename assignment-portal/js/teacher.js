class TeacherSystem {
    constructor() {
        this.assignments = JSON.parse(localStorage.getItem('assignments')) || [];
        this.submissions = JSON.parse(localStorage.getItem('submissions')) || [];
        this.currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    }

    uploadAssignment(title, description, dueDate, file) {
        const assignment = {
            id: Date.now(),
            title,
            description,
            dueDate,
            file: file ? file.name : null,
            createdBy: this.currentUser.id,
            createdAt: new Date().toISOString()
        };

        this.assignments.push(assignment);
        localStorage.setItem('assignments', JSON.stringify(this.assignments));
        
        return { success: true, message: 'Assignment uploaded successfully!' };
    }

    getAssignments() {
        return this.assignments.filter(a => a.createdBy === this.currentUser.id);
    }

    getSubmissionsForAssignment(assignmentId) {
        return this.submissions.filter(s => s.assignmentId === assignmentId);
    }

    gradeSubmission(submissionId, marks, feedback) {
        const submission = this.submissions.find(s => s.id === submissionId);
        if (submission) {
            submission.marks = marks;
            submission.feedback = feedback;
            submission.gradedAt = new Date().toISOString();
            localStorage.setItem('submissions', JSON.stringify(this.submissions));
            return { success: true, message: 'Graded successfully!' };
        }
        return { success: false, message: 'Submission not found!' };
    }
}

const teacherSystem = new TeacherSystem();

// Handle Assignment Upload
if (document.getElementById('uploadAssignmentForm')) {
    document.getElementById('uploadAssignmentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const dueDate = document.getElementById('dueDate').value;
        const file = document.getElementById('file').files[0];

        const result = teacherSystem.uploadAssignment(title, description, dueDate, file);
        
        if (result.success) {
            alert(result.message);
            window.location.href = 'dashboard.html';
        }
    });
}

// Load Assignments for View Submissions
if (document.getElementById('assignmentsList')) {
    const assignments = teacherSystem.getAssignments();
    const container = document.getElementById('assignmentsList');
    
    assignments.forEach(assignment => {
        const card = document.createElement('div');
        card.className = 'assignment-card';
        card.innerHTML = `
            <h3>${assignment.title}</h3>
            <p>Due: ${new Date(assignment.dueDate).toLocaleDateString()}</p>
            <button onclick="viewSubmissions(${assignment.id})" class="btn btn-primary">
                View Submissions
            </button>
        `;
        container.appendChild(card);
    });
}