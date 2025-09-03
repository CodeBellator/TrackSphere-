document.addEventListener('DOMContentLoaded', () => {
    // --- AUTHENTICATION CHECK ---
    const loggedInUser = JSON.parse(sessionStorage.getItem('loggedInUser'));
    if (!loggedInUser) {
        // If no user is logged in, redirect to the login page
        window.location.href = 'login.html';
        return; // Stop executing the rest of the script
    }

    // --- MOCK DATA (Simulates a database) ---
    let projects = [
        { id: 1, title: "E-Commerce Platform", teamMembers: ["Alice", "Bob"], languages: ["JavaScript", "Node.js", "React"], category: "Web Development", mentor: "Dr. Smith", completion: 75, startDate: "2025-02-01", endDate: "2025-06-30", submissionDate: null },
        { id: 2, title: "Sentiment Analysis AI", teamMembers: ["Charlie", "Diana"], languages: ["Python", "TensorFlow"], category: "AI", mentor: "Prof. Jones", completion: 100, startDate: "2025-01-15", endDate: "2025-05-30", submissionDate: "2025-05-25" }, // Submitted early
        { id: 3, title: "Mobile Fitness Tracker", teamMembers: ["Eve"], languages: ["Kotlin", "SQLite"], category: "Mobile App", mentor: "Dr. Smith", completion: 40, startDate: "2025-03-10", endDate: "2025-08-15", submissionDate: null },
        { id: 4, title: "Stock Market Predictor", teamMembers: ["Frank", "Grace"], languages: ["Python", "Pandas"], category: "Data Science", mentor: "Prof. Davis", completion: 100, startDate: "2025-02-20", endDate: "2025-07-20", submissionDate: "2025-07-25" } // Submitted late
    ];

    // --- DOM Elements ---
    const projectTableBody = document.querySelector("#projectTable tbody");
    const addEditModal = document.getElementById("projectModal");
    const detailModal = document.getElementById("projectDetailModal");
    const addProjectBtn = document.getElementById("addProjectBtn");
    const closeModalBtns = document.querySelectorAll(".close-btn");
    const projectForm = document.getElementById("projectForm");
    const modalTitle = document.getElementById("modalTitle");
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const completionSlider = document.getElementById("completion");
    const completionValue = document.getElementById("completionValue");
    const logoutBtn = document.getElementById('logoutBtn');
    const welcomeUser = document.getElementById('welcomeUser');

    // --- Global Chart Variable ---
    let completionChart = null;

    // --- Initial Setup ---
    welcomeUser.textContent = `Welcome, ${loggedInUser.username}!`;


    // --- Functions ---

    const calculateStatus = (project) => {
        if (project.completion < 100) return { text: 'In Progress', class: 'status-ontime' };
        if (!project.submissionDate) return { text: 'Completed', class: 'status-success' };
        
        const endDate = new Date(project.endDate);
        const submissionDate = new Date(project.submissionDate);
        const diffTime = endDate - submissionDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return { text: `Submitted ${Math.abs(diffDays)} days late`, class: 'status-late' };
        if (diffDays > 0) return { text: `Submitted ${diffDays} days early`, class: 'status-early' };
        return { text: 'Submitted On Time', class: 'status-ontime' };
    };
    
    const renderProjects = (projectList = projects) => {
        projectTableBody.innerHTML = "";
        
        const filteredList = projectList.filter(p => {
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;
            const matchesSearch = p.title.toLowerCase().includes(searchTerm) || p.teamMembers.join(' ').toLowerCase().includes(searchTerm);
            const matchesCategory = category ? p.category === category : true;
            return matchesSearch && matchesCategory;
        });

        if (filteredList.length === 0) {
            projectTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No projects found.</td></tr>`;
            return;
        }

        filteredList.forEach(project => {
            const status = calculateStatus(project);
            const row = document.createElement("tr");
            row.innerHTML = `
                <td data-label="Project Title"><a href="#" class="project-title-link" onclick="viewDetails(${project.id})">${project.title}</a></td>
                <td data-label="Team Members">${project.teamMembers.join(", ")}</td>
                <td data-label="Category">${project.category}</td>
                <td data-label="Mentor">${project.mentor}</td>
                <td data-label="Completion %">
                    <div class="progress-bar">
                        <div class="progress-bar-fill" style="width: ${project.completion}%;">${project.completion}%</div>
                    </div>
                </td>
                <td data-label="Status"><span class="status-badge ${status.class}">${status.text}</span></td>
                <td data-label="Actions">
                    <button class="btn warning" onclick="editProject(${project.id})">Edit</button>
                    <button class="btn danger" onclick="deleteProject(${project.id})">Delete</button>
                </td>
            `;
            projectTableBody.appendChild(row);
        });
    };

    const openModal = (modalElement) => modalElement.style.display = "block";
    const closeModal = (modalElement) => modalElement.style.display = "none";

    const openAddEditModal = (project = null) => {
        projectForm.reset();
        if (project) {
            modalTitle.textContent = "Edit Project";
            document.getElementById('projectId').value = project.id;
            document.getElementById('title').value = project.title;
            document.getElementById('teamMembers').value = project.teamMembers.join(', ');
            document.getElementById('languages').value = project.languages.join(', ');
            document.getElementById('category').value = project.category;
            document.getElementById('mentor').value = project.mentor;
            completionSlider.value = project.completion;
            completionValue.textContent = `${project.completion}%`;
            document.getElementById('startDate').value = project.startDate;
            document.getElementById('endDate').value = project.endDate;
        } else {
            modalTitle.textContent = "Add New Project";
            completionSlider.value = 0;
            completionValue.textContent = '0%';
        }
        openModal(addEditModal);
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        const id = document.getElementById('projectId').value;
        const newProjectData = {
            title: document.getElementById('title').value,
            teamMembers: document.getElementById('teamMembers').value.split(',').map(s => s.trim()).filter(Boolean),
            languages: document.getElementById('languages').value.split(',').map(s => s.trim()).filter(Boolean),
            category: document.getElementById('category').value,
            mentor: document.getElementById('mentor').value,
            completion: parseInt(completionSlider.value),
            startDate: document.getElementById('startDate').value,
            endDate: document.getElementById('endDate').value,
            submissionDate: parseInt(completionSlider.value) === 100 ? new Date().toISOString().split('T')[0] : null
        };

        if (id) {
            projects = projects.map(p => p.id === parseInt(id) ? { ...p, ...newProjectData, id: parseInt(id) } : p);
        } else {
            newProjectData.id = projects.length > 0 ? Math.max(...projects.map(p => p.id)) + 1 : 1;
            projects.push(newProjectData);
        }

        renderProjects();
        closeModal(addEditModal);
    };

    const createAvatar = (memberName) => {
        const initials = memberName.split(' ').map(n => n[0]).join('').toUpperCase();
        return `
            <div class="avatar" title="${memberName}">
                ${initials}
                <span class="member-name">${memberName}</span>
            </div>
        `;
    };
    
    // --- Global functions for inline HTML onclick ---
    window.viewDetails = (id) => {
        const project = projects.find(p => p.id === id);
        if (!project) return;
        
        const detailContent = document.getElementById('projectDetailContent');
        const status = calculateStatus(project);

        detailContent.innerHTML = `
            <div class="detail-header">
                <h2>${project.title}</h2>
                <span>${project.category}</span>
            </div>
            <div class="detail-grid">
                <div class="detail-section">
                    <h3>Project Progress</h3>
                    <canvas id="completionChart"></canvas>
                </div>
                <div class="detail-section">
                    <h3>Team Members</h3>
                    <div class="team-avatars">
                        ${project.teamMembers.map(createAvatar).join('')}
                    </div>
                </div>
                 <div class="detail-section">
                    <h3>Timeline & Status</h3>
                    <p><strong>Start Date:</strong> ${project.startDate}</p>
                    <p><strong>Due Date:</strong> ${project.endDate}</p>
                    <p><strong>Status:</strong> <span class="status-badge ${status.class}">${status.text}</span></p>
                </div>
                <div class="detail-section">
                    <h3>Tech Stack & Mentor</h3>
                    <p><strong>Technologies:</strong> ${project.languages.join(', ')}</p>
                    <p><strong>Mentor:</strong> ${project.mentor}</p>
                </div>
            </div>
        `;
        
        // Render Chart
        const ctx = document.getElementById('completionChart').getContext('2d');
        if(completionChart) {
            completionChart.destroy(); // Destroy previous chart instance
        }
        completionChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Remaining'],
                datasets: [{
                    data: [project.completion, 100 - project.completion],
                    backgroundColor: ['#4caf50', '#e0e0e0'],
                    borderColor: ['#ffffff', '#ffffff'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top' },
                    tooltip: { callbacks: { label: (context) => `${context.label}: ${context.raw}%` } }
                },
                cutout: '70%'
            }
        });

        openModal(detailModal);
    };

    window.editProject = (id) => {
        const project = projects.find(p => p.id === id);
        if (project) openAddEditModal(project);
    };

    window.deleteProject = (id) => {
        if (confirm("Are you sure you want to delete this project?")) {
            projects = projects.filter(p => p.id !== id);
            renderProjects();
        }
    };

    // --- Event Listeners ---
    addProjectBtn.addEventListener("click", () => openAddEditModal());
    closeModalBtns.forEach(btn => btn.addEventListener("click", (e) => closeModal(e.target.closest('.modal'))));
    
    window.addEventListener("click", (e) => {
        if (e.target === addEditModal) closeModal(addEditModal);
        if (e.target === detailModal) closeModal(detailModal);
    });

    projectForm.addEventListener("submit", handleFormSubmit);
    completionSlider.addEventListener('input', (e) => completionValue.textContent = `${e.target.value}%`);
    searchInput.addEventListener('input', () => renderProjects());
    categoryFilter.addEventListener('change', () => renderProjects());

    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('loggedInUser'); // Clear the session
        window.location.href = 'login.html'; // Redirect to login
    });

    // --- Initial Render ---
    renderProjects();
});