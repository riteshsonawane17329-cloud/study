// Data for all subjects and chapters shown on the page.
const subjects = [
  {
    name: "Maths",
    type: "multi-step",
    stages: ["Revised", "Concept", "Formulas", "20+ PYQs", "All Done"],
    chapters: [
      "Limit, Continuity and Differentiability",
      "Differentiation",
      "A.O.D",
      "Indefinite Integration",
      "Definite Integration",
      "Area Under the Curve",
      "Vectors",
      "3D Geometry",
      "Matrices and Determinants",
      "Trigonometry"
    ]
  },
  {
    name: "Physics",
    type: "multi-step",
    stages: ["Revised", "Concept", "Formulas", "20+ PYQs", "All Done"],
    chapters: [
      "Units and Measurements",
      "Laws of Motion",
      "Work, Energy and Power",
      "Current Electricity",
      "Optics"
    ]
  },
  {
    name: "Chemistry",
    type: "single",
    chapters: [
      "Atomic Structure",
      "Chemical Bonding",
      "Thermodynamics",
      "Equilibrium",
      "Organic Chemistry Basics"
    ]
  }
];

const storageKey = "study-preparation-tracker-progress";

const subjectsContainer = document.getElementById("subjectsContainer");
const totalChaptersElement = document.getElementById("totalChapters");
const completedChaptersElement = document.getElementById("completedChapters");
const remainingChaptersElement = document.getElementById("remainingChapters");
const progressPercentElement = document.getElementById("progressPercent");
const progressStatusElement = document.getElementById("progressStatus");
const progressFillElement = document.getElementById("progressFill");
const resetButton = document.getElementById("resetButton");
const examCountdownElement = document.getElementById("examCountdown");
const studyNowButton = document.getElementById("studyNowButton");
const studySuggestionElement = document.getElementById("studySuggestion");

// Set the MHT CET exam date here in YYYY-MM-DD format.
const examDate = new Date("2026-05-12T00:00:00");

// Read saved checkbox states from localStorage.
function loadSavedProgress() {
  const savedProgress = localStorage.getItem(storageKey);
  return savedProgress ? JSON.parse(savedProgress) : {};
}

// Save checkbox states to localStorage.
function saveProgress(progress) {
  localStorage.setItem(storageKey, JSON.stringify(progress));
}


// Show how many days are left until the exam.
function updateExamCountdown() {
  if (!examCountdownElement) {
    return;
  }

  const today = new Date();
  const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const targetDate = new Date(examDate.getFullYear(), examDate.getMonth(), examDate.getDate());
  const differenceInTime = targetDate - currentDate;
  const daysLeft = Math.ceil(differenceInTime / (1000 * 60 * 60 * 24));

  if (daysLeft > 0) {
    examCountdownElement.textContent = `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`;
  } else if (daysLeft === 0) {
    examCountdownElement.textContent = "Exam is today";
  } else {
    examCountdownElement.textContent = "Exam is over";
  }
}

// Count total and completed checkboxes for one subject.
function getSubjectProgress(subjectIndex) {
  const subject = subjects[subjectIndex];
  let total = 0;
  let completed = 0;

  if (subject.type === "multi-step") {
    subject.chapters.forEach((_, chapterIndex) => {
      subject.stages.forEach((_, stageIndex) => {
        const checkbox = document.getElementById(`subject-${subjectIndex}-chapter-${chapterIndex}-stage-${stageIndex}`);

        if (checkbox) {
          total += 1;

          if (checkbox.checked) {
            completed += 1;
          }
        }
      });
    });
  } else {
    subject.chapters.forEach((_, chapterIndex) => {
      const checkbox = document.getElementById(`subject-${subjectIndex}-chapter-${chapterIndex}`);

      if (checkbox) {
        total += 1;

        if (checkbox.checked) {
          completed += 1;
        }
      }
    });
  }

  return { total, completed };
}

// Build a list of chapters that are not fully completed yet.
function getPendingChapters() {
  const pendingChapters = [];

  subjects.forEach((subject, subjectIndex) => {
    subject.chapters.forEach((chapter, chapterIndex) => {
      if (subject.type === "multi-step") {
        const allDoneId = `subject-${subjectIndex}-chapter-${chapterIndex}-stage-4`;
        const allDoneCheckbox = document.getElementById(allDoneId);

        if (allDoneCheckbox && !allDoneCheckbox.checked) {
          pendingChapters.push({
            subject: subject.name,
            chapter
          });
        }
      } else {
        const checkboxId = `subject-${subjectIndex}-chapter-${chapterIndex}`;
        const checkbox = document.getElementById(checkboxId);

        if (checkbox && !checkbox.checked) {
          pendingChapters.push({
            subject: subject.name,
            chapter
          });
        }
      }
    });
  });

  return pendingChapters;
}

// Randomly suggest one unfinished chapter to study next.
function suggestNextChapter() {
  if (!studySuggestionElement) {
    return;
  }

  const pendingChapters = getPendingChapters();

  if (pendingChapters.length === 0) {
    studySuggestionElement.textContent = "Everything is completed. Great work.";
    return;
  }

  const randomIndex = Math.floor(Math.random() * pendingChapters.length);
  const selectedChapter = pendingChapters[randomIndex];
  studySuggestionElement.textContent = `${selectedChapter.subject}: ${selectedChapter.chapter}`;
}

// Build stage ids for one Maths chapter row.
function getStageIds(subjectIndex, chapterIndex, stageCount) {
  return Array.from({ length: stageCount }, (_, stageIndex) =>
    `subject-${subjectIndex}-chapter-${chapterIndex}-stage-${stageIndex}`
  );
}

// Automatically tick "All Done" when the first four stages are completed.
function syncAllDoneStage(subjectIndex, chapterIndex, savedProgress) {
  const subject = subjects[subjectIndex];

  if (subject.type !== "multi-step") {
    return;
  }

  const stageIds = getStageIds(subjectIndex, chapterIndex, subject.stages.length);
  const requiredStageIds = stageIds.slice(0, 4);
  const allDoneId = stageIds[4];

  savedProgress[allDoneId] = requiredStageIds.every((stageId) => Boolean(savedProgress[stageId]));
}

// Build the subject cards and chapter checkboxes.
function renderSubjects() {
  const savedProgress = loadSavedProgress();

  subjects.forEach((subject, subjectIndex) => {
    if (subject.type === "multi-step") {
      subject.chapters.forEach((_, chapterIndex) => {
        syncAllDoneStage(subjectIndex, chapterIndex, savedProgress);
      });
    }
  });

  saveProgress(savedProgress);
  subjectsContainer.innerHTML = "";

  subjects.forEach((subject, subjectIndex) => {
    const subjectCard = document.createElement("article");
    subjectCard.className = "subject-card card";

    let subjectContent = "";

    if (subject.type === "multi-step") {
      const mathsProgressMarkup = subjectIndex === 0
        ? `
          <div class="subject-progress-card">
            <div class="subject-progress-top">
              <div>
                <h4>Maths Overall Progress</h4>
                <p id="mathsProgressLabel" class="subject-progress-label">0% completed</p>
              </div>
              <div
                id="mathsProgressCircle"
                class="progress-circle"
                style="--progress: 0;"
                aria-label="Maths progress circle"
              >
                <div class="progress-circle-inner">
                  <strong id="mathsProgressPercent">0%</strong>
                </div>
              </div>
            </div>
            <div class="subject-progress-stats">
              <span>Total: <strong id="mathsTotalCount">0</strong></span>
              <span>Completed: <strong id="mathsCompletedCount">0</strong></span>
              <span>Remaining: <strong id="mathsRemainingCount">0</strong></span>
            </div>
            <div class="subject-progress-bar">
              <div id="mathsProgressFill" class="subject-progress-fill"></div>
            </div>
          </div>
        `
        : "";

      const tableHeader = subject.stages
        .map((stage, stageIndex) => `
          <span class="${stageIndex === subject.stages.length - 1 ? "all-done-column" : ""}">${stage}</span>
        `)
        .join("");

      const tableRows = subject.chapters
        .map((chapter, chapterIndex) => {
          const stageCheckboxes = subject.stages
            .map((stage, stageIndex) => {
              const checkboxId = `subject-${subjectIndex}-chapter-${chapterIndex}-stage-${stageIndex}`;
              const isChecked = Boolean(savedProgress[checkboxId]);
              const isAutoColumn = stageIndex === 4;

              return `
                <label class="maths-check ${isAutoColumn ? "all-done-column" : ""}">
                  <input
                    type="checkbox"
                    id="${checkboxId}"
                    ${isChecked ? "checked" : ""}
                    ${isAutoColumn ? "disabled" : ""}
                  >
                </label>
              `;
            })
            .join("");

          return `
            <div class="maths-row">
              <div class="maths-chapter">${chapter}</div>
              <div class="maths-stages">
                ${stageCheckboxes}
              </div>
            </div>
          `;
        })
        .join("");

      subjectContent = `
        ${mathsProgressMarkup}
        <div class="maths-table">
          <div class="maths-table-header">
            <span>Chapter</span>
            <div class="maths-stage-headings">
              ${tableHeader}
            </div>
          </div>
          <div class="maths-table-body">
            ${tableRows}
          </div>
        </div>
      `;
    } else {
      const chapterItems = subject.chapters
        .map((chapter, chapterIndex) => {
          const chapterId = `subject-${subjectIndex}-chapter-${chapterIndex}`;
          const isChecked = Boolean(savedProgress[chapterId]);

          return `
            <li class="chapter-item ${isChecked ? "completed" : ""}">
              <input
                type="checkbox"
                id="${chapterId}"
                ${isChecked ? "checked" : ""}
              >
              <label for="${chapterId}">${chapter}</label>
            </li>
          `;
        })
        .join("");

      subjectContent = `
        <ul class="chapter-list">
          ${chapterItems}
        </ul>
      `;
    }

    subjectCard.innerHTML = `
      <div class="subject-header">
        <h3>${subject.name}</h3>
        <span class="chapter-count">${subject.chapters.length} Chapters</span>
      </div>
      ${subjectContent}
    `;

    subjectsContainer.appendChild(subjectCard);
  });
}

// Update dashboard values and the progress bar.
function updateSummary() {
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');
  const totalChapters = checkboxes.length;
  const completedChapters = document.querySelectorAll('input[type="checkbox"]:checked').length;
  const remainingChapters = totalChapters - completedChapters;
  const progressPercent = totalChapters === 0
    ? 0
    : Math.round((completedChapters / totalChapters) * 100);

  totalChaptersElement.textContent = totalChapters;
  completedChaptersElement.textContent = completedChapters;
  remainingChaptersElement.textContent = remainingChapters;
  progressPercentElement.textContent = `${progressPercent}%`;
  progressStatusElement.textContent = `${progressPercent}% completed`;
  progressFillElement.style.width = `${progressPercent}%`;

  const mathsProgressPercentElement = document.getElementById("mathsProgressPercent");
  const mathsProgressLabelElement = document.getElementById("mathsProgressLabel");
  const mathsTotalCountElement = document.getElementById("mathsTotalCount");
  const mathsCompletedCountElement = document.getElementById("mathsCompletedCount");
  const mathsRemainingCountElement = document.getElementById("mathsRemainingCount");
  const mathsProgressFillElement = document.getElementById("mathsProgressFill");
  const mathsProgressCircleElement = document.getElementById("mathsProgressCircle");

  if (
    mathsProgressPercentElement &&
    mathsProgressLabelElement &&
    mathsTotalCountElement &&
    mathsCompletedCountElement &&
    mathsRemainingCountElement &&
    mathsProgressFillElement &&
    mathsProgressCircleElement
  ) {
    const mathsProgress = getSubjectProgress(0);
    const mathsRemaining = mathsProgress.total - mathsProgress.completed;
    const mathsPercent = mathsProgress.total === 0
      ? 0
      : Math.round((mathsProgress.completed / mathsProgress.total) * 100);

    mathsProgressPercentElement.textContent = `${mathsPercent}%`;
    mathsProgressLabelElement.textContent = `${mathsPercent}% completed`;
    mathsTotalCountElement.textContent = mathsProgress.total;
    mathsCompletedCountElement.textContent = mathsProgress.completed;
    mathsRemainingCountElement.textContent = mathsRemaining;
    mathsProgressFillElement.style.width = `${mathsPercent}%`;
    mathsProgressCircleElement.style.setProperty("--progress", mathsPercent);
  }
}

// Save the changed checkbox state and refresh the summary.
function handleCheckboxChange(event) {
  const checkbox = event.target;

  if (checkbox.matches('input[type="checkbox"]')) {
    const savedProgress = loadSavedProgress();
    savedProgress[checkbox.id] = checkbox.checked;

    const mathsStageMatch = checkbox.id.match(/^subject-(\d+)-chapter-(\d+)-stage-(\d+)$/);

    if (mathsStageMatch) {
      const subjectIndex = Number(mathsStageMatch[1]);
      const chapterIndex = Number(mathsStageMatch[2]);
      const stageIndex = Number(mathsStageMatch[3]);

      if (stageIndex < 4) {
        syncAllDoneStage(subjectIndex, chapterIndex, savedProgress);
      }
    }

    saveProgress(savedProgress);
    const chapterItem = checkbox.closest(".chapter-item");

    if (chapterItem) {
      chapterItem.classList.toggle("completed", checkbox.checked);
    }

    renderSubjects();
    updateSummary();
  }
}

// Reset all checkbox states and clear localStorage.
function resetProgress() {
  const shouldReset = window.confirm("Do you want to reset all study progress?");

  if (!shouldReset) {
    return;
  }

  localStorage.removeItem(storageKey);
  renderSubjects();
  updateSummary();
}

// Initial page setup.
renderSubjects();
updateSummary();
updateExamCountdown();

subjectsContainer.addEventListener("change", handleCheckboxChange);
resetButton.addEventListener("click", resetProgress);
studyNowButton.addEventListener("click", suggestNextChapter);
