// Shared by every page. Each init function sets up one feature, and
// stops early if the current page doesn't have that feature's HTML.

// level is "learning", "practicing" or "confident"
const skills = [
  { name: "B2B sales", level: "confident" },
  { name: "Startup leadership", level: "confident" },
  { name: "Product planning", level: "practicing" },
  { name: "AI prompting", level: "practicing" },
  { name: "HTML basics", level: "learning" }
];

// Home: time-of-day greeting
function initGreeting() {
  const greeting = document.getElementById("greeting");
  if (!greeting) return; // not on this page

  const hour = new Date().getHours(); // 0-23, in the visitor's local time

  if (hour < 12) {
    greeting.textContent = "Good morning";
  } else if (hour < 17) {
    greeting.textContent = "Good afternoon";
  } else {
    greeting.textContent = "Good evening";
  }
}

// About: skills list, add form, filters and show/hide toggle
function initSkills() {
  const skillsList = document.getElementById("skills-list");
  if (!skillsList) return; // not on this page

  const skillsToggle = document.getElementById("skills-toggle");
  const skillsToggleText = document.getElementById("skills-toggle-text");
  const skillsPanel = document.getElementById("skills-panel");
  const skillsCount = document.getElementById("skills-count");
  const filterButtons = document.querySelectorAll("#skill-filters button");

  function setSkillsHidden(hidden) {
    skillsPanel.hidden = hidden;
    skillsToggleText.textContent = hidden ? "Show Skills" : "Hide Skills";
    skillsToggle.setAttribute("aria-expanded", String(!hidden)); // also turns the chevron (styles.css)
  }

  skillsToggle.addEventListener("click", () => {
    setSkillsHidden(!skillsPanel.hidden);
  });

  const skillForm = document.getElementById("skill-form");
  const skillName = document.getElementById("skill-name");
  const skillLevel = document.getElementById("skill-level");

  let activeFilter = "all"; // "all" or one of the levels

  // Clears the list, then builds one <li> per skill that matches the filter
  function renderSkills() {
    skillsList.innerHTML = "";

    // filter() returns a new array, so the full skills array is never changed
    const visibleSkills = skills.filter((skill) => activeFilter === "all" || skill.level === activeFilter);

    visibleSkills.forEach((skill) => {
      const item = document.createElement("li");

      // textContent (not innerHTML) so typed text is never run as code
      const name = document.createElement("span");
      name.textContent = skill.name;

      const level = document.createElement("span");
      level.className = "skill-level";
      level.textContent = skill.level;

      item.append(name, level);
      skillsList.append(item);
    });

    skillsCount.textContent = `Showing ${visibleSkills.length} of ${skills.length} skills`;
  }

  function setFilter(level) {
    activeFilter = level;
    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.level === level)); // also sets the highlight (styles.css)
    });
    renderSkills();
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.level));
  });

  skillForm.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading

    const newSkill = {
      name: skillName.value.trim(),
      level: skillLevel.value
    };
    if (!newSkill.name) return; // only spaces typed

    skills.push(newSkill);
    if (activeFilter !== newSkill.level) {
      setFilter("all"); // the current filter would hide the new skill
    } else {
      renderSkills();
    }
    setSkillsHidden(false); // if the list was hidden, open it to show the new skill
    skillForm.reset();
    skillName.focus();
  });

  renderSkills();
}

// Home: live character count under the contact message
function initMessageCounter() {
  const message = document.getElementById("message");
  if (!message) return; // not on this page

  const messageCount = document.getElementById("message-count");

  const updateCount = () => {
    const count = message.value.length;
    messageCount.textContent = count === 1 ? "1 character" : `${count} characters`;
  };

  message.addEventListener("input", updateCount); // runs on typing, pasting and deleting
  updateCount(); // in case the browser refilled the field on reload
}

// Projects: add, delete and save project cards
function initProjects() {
  const projectsList = document.getElementById("projects-list");
  if (!projectsList) return; // not on this page

  // Shown on a first visit, before anything has been saved
  const defaultProjects = [
    {
      name: "Reslink",
      description: "A video-pitch platform that helps job seekers stand out."
    },
    {
      name: "AI Field Notes",
      description: "A weekly write-up of what I'm learning in my AI program."
    }
  ];

  // Reads the saved projects, or uses the defaults if there are none
  function loadProjects() {
    try {
      const saved = JSON.parse(localStorage.getItem("projects"));
      return Array.isArray(saved) ? saved : defaultProjects;
    } catch {
      return defaultProjects; // saved data is unreadable or storage is blocked
    }
  }

  // localStorage only holds text, so the array is stored as JSON
  function saveProjects() {
    try {
      localStorage.setItem("projects", JSON.stringify(projects));
    } catch {
      // storage is full or blocked: the page still works, it just won't save
    }
  }

  const projects = loadProjects();

  const projectForm = document.getElementById("project-form");
  const projectName = document.getElementById("project-name");
  const projectDescription = document.getElementById("project-description");

  // Clears the list, then builds one card per project in the array
  function renderProjects() {
    projectsList.innerHTML = "";

    projects.forEach((project, index) => {
      const card = document.createElement("li");

      // textContent (not innerHTML) so typed text is never run as code
      const title = document.createElement("h3");
      title.textContent = project.name;

      const description = document.createElement("p");
      description.textContent = project.description;

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-project";
      deleteButton.textContent = "×";
      deleteButton.setAttribute("aria-label", `Delete ${project.name}`);
      deleteButton.addEventListener("click", () => {
        projects.splice(index, 1);
        saveProjects();
        renderProjects();
      });

      card.append(title, description, deleteButton);
      projectsList.append(card);
    });
  }

  projectForm.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading

    const newProject = {
      name: projectName.value.trim(),
      description: projectDescription.value.trim()
    };
    if (!newProject.name || !newProject.description) return; // only spaces typed

    projects.push(newProject);
    saveProjects();
    renderProjects();
    projectForm.reset();
    projectName.focus();
  });

  renderProjects();
}

initGreeting();
initSkills();
initMessageCounter();
initProjects();
