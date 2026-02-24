class StudentSystem {
    constructor() {
        this.assignments = JSON.parse(localStorage.getItem('assignments')) || [];
        this.submissions = JSON.parse(localStorage.getItem('submissions')) || [];
        this.currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    }

    getPendingAssignments() {
        return this.assignments.filter(assignment => {
            const submitted = this.submissions.some(
                s => s.assignmentId === assignment.id && s.studentId === this.currentUser.id
            );
            return !submitted;
        });
    }

    getSubmittedAssignments() {
        return this.submissions
            .filter(s => s.studentId === this.currentUser.id)
            .map(submission => {
                const assignment = this.assignments.find(a => a.id === submission.assignmentId);
                return { ...submission, assignment };
            });
    }

    submitAssignment(assignmentId, file) {
        const submission = {
            id: Date.now(),
            assignmentId,
            studentId: this.currentUser.id,
            file: file.name,
            submittedAt: new Date().toISOString(),
            marks: null,
            feedback: null
        };

        this.submissions.push(submission);
        localStorage.setItem('submissions', JSON.stringify(this.submissions));
        
        return { success: true, message: 'Assignment submitted successfully!' };
    }

    getAssignmentStatus(assignmentId) {
        const submission = this.submissions.find(
            s => s.assignmentId === assignmentId && s.studentId === this.currentUser.id
        );
        
        if (submission) {
            return { status: 'submitted', submission };
        }
        
        const assignment = this.assignments.find(a => a.id === assignmentId);
        const now = new Date();
        const dueDate = new Date(assignment.dueDate);
        
        if (now > dueDate) {
            return { status: 'late' };
        }
        
        return { status: 'pending' };
    }

    getDeadlines() {
        return this.assignments.map(assignment => {
            const status = this.getAssignmentStatus(assignment.id);
            const dueDate = new Date(assignment.dueDate);
            const now = new Date();
            const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
            
            return {
                ...assignment,
                status: status.status,
                daysUntilDue,
                isUrgent: daysUntilDue <= 2 && status.status !== 'submitted'
            };
        });
    }
}

const studentSystem = new StudentSystem();

// Load Assignments for Student
if (document.getElementById('assignmentsContainer')) {
    const assignments = studentSystem.getPendingAssignments();
    const container = document.getElementById('assignmentsContainer');
    
    assignments.forEach(assignment => {
        const status = studentSystem.getAssignmentStatus(assignment.id);
        let statusClass = '';
        
        if (status.status === 'submitted') statusClass = 'submitted';
        else if (status.status === 'late') statusClass = 'deadline-soon';
        else statusClass = 'pending';
        
        const card = document.createElement('div');
        card.className = `assignment-card ${statusClass}`;
        card.innerHTML = `
            <h3>${assignment.title}</h3>
            <p>${assignment.description}</p>
            <p>Due: ${new Date(assignment.dueDate).toLocaleDateString()}</p>
            <p>Status: ${status.status}</p>
            ${status.status !== 'submitted' ? 
                `<button onclick="submitAssignment(${assignment.id})" class="btn btn-primary">
                    Submit Assignment
                </button>` : 
                '<span class="status-badge green">Submitted</span>'
            }
        `;
        container.appendChild(card);
    });
}

// Track Deadlines
if (document.getElementById('deadlinesContainer')) {
    const deadlines = studentSystem.getDeadlines();
    const container = document.getElementById('deadlinesContainer');
    
    deadlines.forEach(deadline => {
        let alertClass = '';
        if (deadline.status === 'submitted') alertClass = 'submitted';
        else if (deadline.isUrgent) alertClass = 'deadline-soon';
        else alertClass = 'pending';
        
        const card = document.createElement('div');
        card.className = `assignment-card ${alertClass}`;
        card.innerHTML = `
            <h3>${deadline.title}</h3>
            <p>Due: ${new Date(deadline.dueDate).toLocaleDateString()}</p>
            <p>Days remaining: ${deadline.daysUntilDue}</p>
            <p>Status: 
                <span class="status-badge ${deadline.status === 'submitted' ? 'green' : 
                    (deadline.isUrgent ? 'red' : 'yellow')}">
                    ${deadline.status}
                </span>
            </p>
            ${deadline.isUrgent && deadline.status !== 'submitted' ? 
                '<p class="urgent-warning">⚠️ Due soon! Submit now.</p>' : ''}
        `;
        container.appendChild(card);
    });
}