// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializePrivacySecurityPage();
    setupEventListeners();
});

// Initialize privacy & security page
function initializePrivacySecurityPage() {
    // Load saved settings
    loadPrivacySecuritySettings();
}

// Setup event listeners
function setupEventListeners() {
    // Mobile menu
    document.getElementById('mobileMenuBtn').addEventListener('click', openMobileMenu);
    document.getElementById('mobileNavClose').addEventListener('click', closeMobileMenu);
    document.getElementById('overlay').addEventListener('click', closeMobileMenu);
    
    // Save buttons
    const saveButtons = document.querySelectorAll('.btn-primary');
    saveButtons.forEach(button => {
        button.addEventListener('click', function() {
            saveSettings(this.closest('.settings-card'));
        });
    });
}

// Mobile menu functions
function openMobileMenu() {
    document.getElementById('mobileNav').classList.add('open');
    document.getElementById('overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    document.getElementById('mobileNav').classList.remove('open');
    document.getElementById('overlay').classList.remove('open');
    document.body.style.overflow = 'auto';
}

// Load privacy & security settings
function loadPrivacySecuritySettings() {
    const settings = JSON.parse(localStorage.getItem('privacySecuritySettings')) || {};
    
    // Load checkbox values
    const checkboxes = document.querySelectorAll('.form-check-input');
    checkboxes.forEach(checkbox => {
        const id = checkbox.id;
        if (settings[id] !== undefined) {
            checkbox.checked = settings[id];
        }
    });
    
    // Load select values
    const selects = document.querySelectorAll('select');
    selects.forEach(select => {
        if (settings[select.id] !== undefined) {
            select.value = settings[select.id];
        }
    });
}

// Save settings
function saveSettings(card) {
    const settings = JSON.parse(localStorage.getItem('privacySecuritySettings')) || {};
    
    // Save checkbox values
    const checkboxes = card.querySelectorAll('.form-check-input');
    checkboxes.forEach(checkbox => {
        settings[checkbox.id] = checkbox.checked;
    });
    
    // Save select values
    const selects = card.querySelectorAll('select');
    selects.forEach(select => {
        settings[select.id] = select.value;
    });
    
    localStorage.setItem('privacySecuritySettings', JSON.stringify(settings));
    
    showToast('Settings saved successfully!');
}

// Show toast notification
function showToast(message) {
    // Create toast element if it doesn't exist
    let toast = document.getElementById('toast');
    
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
        
        // Add styles if they don't exist
        if (!document.querySelector('#toast-styles')) {
            const styles = document.createElement('style');
            styles.id = 'toast-styles';
            styles.textContent = `
                .toast {
                    position: fixed;
                    bottom: 100px;
                    left: 50%;
                    transform: translateX(-50%);
                    background-color: var(--dark-light);
                    color: var(--text);
                    padding: 12px 20px;
                    border-radius: 6px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
                    z-index: 1000;
                    display: flex;
                    align-items: center;
                    opacity: 0;
                    transition: opacity 0.3s;
                }
                
                .toast.show {
                    opacity: 1;
                }
                
                .toast i {
                    margin-right: 10px;
                    color: var(--primary);
                }
            `;
            document.head.appendChild(styles);
        }
    }
    
    toast.innerHTML = `<i class="fas fa-check-circle"></i><span>${message}</span>`;
    
    // Show toast
    toast.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Logout function
function logout() {
    localStorage.removeItem('liveFlowUserLoggedIn');
    localStorage.removeItem('liveFlowUserEmail');
    window.location.href = 'index.html';
}