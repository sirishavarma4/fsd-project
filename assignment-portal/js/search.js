class SearchSystem {
    constructor() {
        this.assignments = JSON.parse(localStorage.getItem('assignments')) || [];
    }

    searchAssignments(query, filters = {}) {
        let results = this.assignments;

        // Text search
        if (query) {
            const lowercaseQuery = query.toLowerCase();
            results = results.filter(a => 
                a.title.toLowerCase().includes(lowercaseQuery) ||
                a.description.toLowerCase().includes(lowercaseQuery)
            );
        }

        // Filter by date range
        if (filters.fromDate) {
            results = results.filter(a => new Date(a.dueDate) >= new Date(filters.fromDate));
        }
        if (filters.toDate) {
            results = results.filter(a => new Date(a.dueDate) <= new Date(filters.toDate));
        }

        return results;
    }
}