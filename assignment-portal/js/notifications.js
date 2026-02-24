class NotificationSystem {
    constructor() {
        this.checkInterval = 24 * 60 * 60 * 1000; // Check every 24 hours
    }

    startDeadlineChecker() {
        setInterval(() => {
            this.checkDeadlines();
        }, this.checkInterval);
    }

    checkDeadlines() {
        const assignments = JSON.parse(localStorage.getItem('assignments')) || [];
        const submissions = JSON.parse(localStorage.getItem('submissions')) || [];
        const users = JSON.parse(localStorage.getItem('users')) || [];

        assignments.forEach(assignment => {
            const dueDate = new Date(assignment.dueDate);
            const now = new Date();
            const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));

            // Send notification 2 days before deadline
            if (daysUntilDue === 2) {
                const students = users.filter(u => u.role === 'student');
                students.forEach(student => {
                    const hasSubmitted = submissions.some(
                        s => s.assignmentId === assignment.id && s.studentId === student.id
                    );
                    
                    if (!hasSubmitted) {
                        this.sendEmailNotification(student.email, assignment);
                    }
                });
            }
        });
    }

    sendEmailNotification(email, assignment) {
        // In production, integrate with email service like SendGrid
        console.log(`Sending deadline reminder to ${email} for assignment: ${assignment.title}`);
        
        // Store notification in localStorage for demo
        const notifications = JSON.parse(localStorage.getItem('notifications')) || [];
        notifications.push({
            email,
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            sentAt: new Date().toISOString(),
            type: 'deadline_reminder'
        });
        localStorage.setItem('notifications', JSON.stringify(notifications));
    }
}