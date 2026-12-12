const menuToggle = document.getElementById('menuToggle');
const menuClose = document.getElementById('menuClose');
const sideNavigation = document.getElementById('sideNavigation');
const navBackdrop = document.getElementById('navBackdrop');

// Open Navigation
function openNavigation() {
    sideNavigation.classList.add('active');
    navBackdrop.classList.add('active');
    document.body.classList.add('nav-open');
}

// Close Navigation
function closeNavigation() {
    sideNavigation.classList.remove('active');
    navBackdrop.classList.remove('active');
    document.body.classList.remove('nav-open');
}

// Button Events
menuToggle.addEventListener('click', openNavigation);
menuClose.addEventListener('click', closeNavigation);
navBackdrop.addEventListener('click', closeNavigation);

// Close Navigation after selecting a link
sideNavigation.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeNavigation);
});

// Close Navigation with Escape Key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeNavigation();
    }
});