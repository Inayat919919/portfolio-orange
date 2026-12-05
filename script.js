const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('.primary-nav');
const themeToggle = document.querySelector('.theme-toggle');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

let savedTheme = 'dark';
try {
  const storedTheme = localStorage.getItem('inayat-portfolio-theme');
  if (storedTheme === 'light' || storedTheme === 'dark') savedTheme = storedTheme;
} catch {
  // The theme switch still works when browser storage is unavailable.
}

document.documentElement.dataset.theme = savedTheme;

const sunIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
const moonIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

function updateThemeControl(theme) {
  const lightTheme = theme === 'light';
  const label = lightTheme ? 'Switch to dark theme' : 'Switch to light theme';
  themeToggle.setAttribute('aria-label', label);
  themeToggle.setAttribute('title', label);
  themeToggle.setAttribute('aria-pressed', String(lightTheme));
  themeToggle.innerHTML = lightTheme ? moonIcon : sunIcon;
  themeColorMeta.setAttribute('content', lightTheme ? '#f7f5f2' : '#111111');
}

updateThemeControl(savedTheme);

themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  updateThemeControl(nextTheme);
  try {
    localStorage.setItem('inayat-portfolio-theme', nextTheme);
  } catch {
    // Keep the selected theme for this page view if storage is unavailable.
  }
});

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  primaryNav.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  primaryNav.classList.toggle('is-open', !expanded);
});

primaryNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    closeMenu();
    primaryNav.querySelectorAll('a').forEach((item) => item.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'page');
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

const sections = [...document.querySelectorAll('main section[id]')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      primaryNav.querySelectorAll('a').forEach((link) => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach((section) => observer.observe(section));
}

const caseStudies = {
  ecommerce: {
    category: 'AI · E-COMMERCE · ACADEMIC CONCEPT',
    title: 'AI-Based Smart E-Commerce Platform',
    description: 'An academic project concept for a smart e-commerce platform featuring AI-based product recommendations and product analytics.',
    stack: ['Python', 'JavaScript', 'HTML', 'CSS', 'React', 'Git'],
    note: 'Academic project. The repository link opens the source shared on GitHub.',
  },
  portfolio: {
    category: 'WEB DESIGN · PERSONAL PROJECT',
    title: 'Developer Portfolio',
    description: 'A responsive portfolio for presenting Inayat’s background, technical toolkit, and project work. This version uses a dark palette with orange accents, a mobile navigation menu, and accessible section links.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    note: 'Live at personal-portfolio-i919s.netlify.app and open-sourced on GitHub.',
  },
};

const caseDialog = document.querySelector('.case-dialog');
const caseDialogTitle = document.querySelector('#case-dialog-title');
const caseDialogCategory = document.querySelector('#case-dialog-category');
const caseDialogDescription = document.querySelector('#case-dialog-description');
const caseDialogTags = document.querySelector('#case-dialog-tags');
const caseDialogNote = document.querySelector('#case-dialog-note');

document.querySelectorAll('[data-case-study]').forEach((button) => {
  button.addEventListener('click', () => {
    const project = caseStudies[button.dataset.caseStudy];
    if (!project) return;
    caseDialogCategory.textContent = project.category;
    caseDialogTitle.textContent = project.title;
    caseDialogDescription.textContent = project.description;
    caseDialogNote.textContent = project.note;
    caseDialogTags.replaceChildren(...project.stack.map((technology) => {
      const tag = document.createElement('li');
      tag.textContent = technology;
      return tag;
    }));
    caseDialog.showModal();
  });
});

document.querySelector('.case-close').addEventListener('click', () => caseDialog.close());
caseDialog.addEventListener('click', (event) => {
  if (event.target === caseDialog) caseDialog.close();
});

const chatLauncher = document.querySelector('.chat-launch');
const chatPanel = document.querySelector('#chat-panel');
const chatClose = document.querySelector('.chat-close');
const chatForm = document.querySelector('#chat-form');
const chatInput = document.querySelector('#chat-input');
const chatMessages = document.querySelector('#chat-messages');
const chatSuggestions = document.querySelector('.chat-suggestions');

function setChatOpen(open) {
  chatPanel.hidden = !open;
  chatLauncher.setAttribute('aria-expanded', String(open));
  chatLauncher.setAttribute('aria-label', open ? 'Close portfolio FAQ' : 'Open portfolio FAQ');
  if (open) chatInput.focus();
  else chatLauncher.focus();
}

function addChatMessage(role, text) {
  const message = document.createElement('li');
  message.className = `chat-message chat-message-${role}`;
  message.textContent = text;
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return message;
}

function answerPortfolioQuestion(rawQuestion) {
  const question = rawQuestion.toLowerCase().replace(/[^a-z0-9+#\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = new Set(question.split(' '));
  const has = (...terms) => terms.some((term) => term.includes(' ') ? question.includes(term) : words.has(term));

  if (has('hello', 'hi', 'hey', 'good morning', 'good evening')) {
    return 'Hi! I can answer common questions about the portfolio. Try asking about skills, projects, education, the certificates, recommendation letter, CV, or contact details.';
  }
  if (has('what can you answer', 'what can i ask', 'help', 'topics')) {
    return 'I can answer about Inayat’s public portfolio: background, education, internships, certificates, recommendation letter and scorecard, skills, projects, CV, and contact links.';
  }
  if (has('code alpha', 'codealpha') && has('certificate', 'completion')) {
    return 'The Code Alpha virtual internship was in Full Stack Web Development and ran from November 1 to 30, 2026. Its completion certificate and letter of recommendation are linked in About under Internship.';
  }
  if (has('recommendation letter', 'letter of recommendation', 'lor', 'recommendation')) {
    return 'The Code Alpha letter of recommendation can be viewed in the About section under Internship.';
  }
  if (has('certificate', 'certificates', 'scorecard', 'datheon', 'certification')) {
    return 'The About section links to the Code Alpha completion certificate and recommendation letter, plus the Datheon internship certificate and scorecard.';
  }
  if (has('resume', 'résumé', 'cv', 'curriculum vitae')) {
    return 'You can download Inayat’s CV from the About section using the Download CV button.';
  }
  if (has('education', 'university', 'degree', 'cgpa', 'graduate', 'graduated', 'study', 'studied', 'school')) {
    return 'Inayat has a BS in Software Engineering from the University of Swat. The portfolio lists a 3.00/4.00 CGPA and graduation in October 2026.';
  }
  if (has('skill', 'skills', 'toolkit', 'tool', 'tools', 'tech stack', 'technology', 'technologies', 'python', 'c++', 'javascript', 'html', 'html5', 'css', 'css3', 'react', 'numpy', 'pandas', 'git', 'photoshop', 'office')) {
    return 'The toolkit lists Python, C++, JavaScript, HTML5, CSS3, React, NumPy, Pandas, Git, GitHub, Microsoft Office, and Adobe Photoshop.';
  }
  if (has('project', 'projects', 'portfolio work', 'ecommerce', 'e commerce', 'repository', 'repo', 'github project')) {
    return 'Two projects are featured: an AI-Based Smart E-Commerce Platform (an academic concept) and this Developer Portfolio. The e-commerce project card links to its GitHub repository.';
  }
  if (has('internship', 'internships', 'experience', 'experiences', 'years', 'work history', 'code alpha')) {
    return 'The About section lists an internship at Code Alpha and a Full Stack Web Development Internship at Datheon. The portfolio does not claim a number of years of experience.';
  }
  if (has('service', 'services', 'hire', 'freelance', 'build for me')) {
    return 'The portfolio invites visitors to get in touch about internships, freelance work, and collaborations. Use the Contact section to reach Inayat.';
  }
  if (has('contact', 'email', 'reach', 'get in touch', 'linkedin', 'github profile')) {
    return 'Use the Contact section for Inayat’s email and LinkedIn links. The GitHub profile is linked there too.';
  }
  if (has('who', 'name', 'about', 'role', 'developer')) {
    return 'Inayat Ullah is a Software Engineering graduate from the University of Swat and a full-stack developer. The About section has more background details.';
  }
  if (has('thank', 'thanks')) return 'You’re welcome! Ask me about another part of the portfolio.';

  return 'I’m a free portfolio FAQ, so I only answer common questions about information on this page. Try asking about skills, projects, education, internship certificates, recommendation letter, CV, or contact details.';
}

function sendPortfolioQuestion(rawQuestion) {
  const question = rawQuestion.trim();
  if (!question) return;
  addChatMessage('user', question);
  addChatMessage('assistant', answerPortfolioQuestion(question));
  chatInput.value = '';
  chatSuggestions?.remove();
}

chatLauncher.addEventListener('click', () => setChatOpen(chatPanel.hidden));
chatClose.addEventListener('click', () => setChatOpen(false));

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  sendPortfolioQuestion(chatInput.value);
});

document.querySelectorAll('[data-chat-suggestion]').forEach((button) => {
  button.addEventListener('click', () => sendPortfolioQuestion(button.dataset.chatSuggestion));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !chatPanel.hidden) setChatOpen(false);
});