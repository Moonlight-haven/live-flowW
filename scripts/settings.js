// settings.js

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Get all navigation buttons
    const navButtons = document.querySelectorAll('.settings-nav-item');
    
    // Get all sections
    const sections = document.querySelectorAll('.settings-section');
    
    // Add click event listeners to each navigation button
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Get the target section from data attribute
            const targetId = this.getAttribute('data-target');
            
            // Remove active class from all buttons and sections
            navButtons.forEach(btn => btn.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Show the target section
            document.getElementById(`${targetId}-section`).classList.add('active');
        });
    });
    
    // Mobile menu functionality
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    const overlay = document.getElementById('overlay');
    const mobileNavClose = document.getElementById('mobileNavClose');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileNav.classList.add('open');
            overlay.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    }
    
    if (mobileNavClose) {
        mobileNavClose.addEventListener('click', function() {
            mobileNav.classList.remove('open');
            overlay.classList.remove('open');
            document.body.style.overflow = 'auto';
        });
    }
    
    if (overlay) {
        overlay.addEventListener('click', function() {
            mobileNav.classList.remove('open');
            overlay.classList.remove('open');
            document.body.style.overflow = 'auto';
        });
    }
    
    // Stream key visibility toggle
    const showStreamKeyBtn = document.getElementById('showStreamKey');
    const streamKeyInput = document.getElementById('streamKey');
    
    if (showStreamKeyBtn && streamKeyInput) {
        showStreamKeyBtn.addEventListener('click', function() {
            if (streamKeyInput.type === 'password') {
                streamKeyInput.type = 'text';
                showStreamKeyBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                streamKeyInput.type = 'password';
                showStreamKeyBtn.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });
    }
    
    // Copy stream key functionality
    const copyStreamKeyBtn = document.getElementById('copyStreamKey');
    
    if (copyStreamKeyBtn && streamKeyInput) {
        copyStreamKeyBtn.addEventListener('click', function() {
            streamKeyInput.select();
            document.execCommand('copy');
            showToast('Stream key copied to clipboard!');
        });
    }
    
    // Reset stream key functionality
    const resetStreamKeyBtn = document.getElementById('resetStreamKey');
    
    if (resetStreamKeyBtn) {
        resetStreamKeyBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to reset your stream key? This will invalidate your current key.')) {
                // Generate a new random stream key (simulated)
                const newKey = 'live_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                streamKeyInput.value = newKey;
                showToast('Stream key reset successfully!');
            }
        });
    }
    
    // Stream delay slider
    const streamDelayInput = document.getElementById('streamDelay');
    const delayValue = document.getElementById('delayValue');
    
    if (streamDelayInput && delayValue) {
        streamDelayInput.addEventListener('input', function() {
            delayValue.textContent = this.value + 's';
        });
    }
    
    // Delete account functionality
    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    const deleteAccountModal = document.getElementById('deleteAccountModal');
    const confirmDeleteInput = document.getElementById('confirmDelete');
    const understandDeleteCheckbox = document.getElementById('understandDelete');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', function() {
            deleteAccountModal.classList.add('show');
        });
    }
    
    if (confirmDeleteInput && understandDeleteCheckbox && confirmDeleteBtn) {
        const validateDeleteConfirmation = function() {
            const isTextCorrect = confirmDeleteInput.value === 'delete my account';
            const isCheckboxChecked = understandDeleteCheckbox.checked;
            confirmDeleteBtn.disabled = !(isTextCorrect && isCheckboxChecked);
        };
        
        confirmDeleteInput.addEventListener('input', validateDeleteConfirmation);
        understandDeleteCheckbox.addEventListener('change', validateDeleteConfirmation);
        
        confirmDeleteBtn.addEventListener('click', function() {
            // Show verification modal first
            closeModal();
            showVerificationModal('delete');
        });
    }
    
    // Email update functionality
    const updateEmailBtn = document.querySelector('.btn-primary[onclick*="email"]');
    
    if (updateEmailBtn) {
        updateEmailBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const emailInput = document.getElementById('email');
            const confirmEmailInput = document.getElementById('confirmEmail');
            
            if (emailInput.value !== confirmEmailInput.value) {
                showToast('Email addresses do not match!');
                return;
            }
            
            if (!isValidEmail(emailInput.value)) {
                showToast('Please enter a valid email address!');
                return;
            }
            
            // Show verification modal
            showVerificationModal('email');
        });
    }
    
    // Password change functionality
    const changePasswordBtn = document.querySelector('.btn-primary[onclick*="password"]');
    
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (!currentPassword) {
                showToast('Please enter your current password!');
                return;
            }
            
            if (newPassword !== confirmPassword) {
                showToast('New passwords do not match!');
                return;
            }
            
            if (newPassword.length < 8) {
                showToast('New password must be at least 8 characters long!');
                return;
            }
            
            // Show verification modal
            showVerificationModal('password');
        });
    }
    
    // Password strength indicator
    const newPasswordInput = document.getElementById('newPassword');
    const strengthFill = document.querySelector('.strength-fill');
    const strengthText = document.querySelector('.strength-text');
    
    if (newPasswordInput && strengthFill && strengthText) {
        newPasswordInput.addEventListener('input', function() {
            const strength = calculatePasswordStrength(this.value);
            strengthFill.style.width = strength.percentage + '%';
            strengthFill.setAttribute('data-strength', strength.score);
            strengthText.textContent = strength.text;
            
            // Update color based on strength
            if (strength.score === 0) {
                strengthFill.style.backgroundColor = '#eb0400'; // Weak - red
            } else if (strength.score === 1) {
                strengthFill.style.backgroundColor = '#eab300'; // Medium - yellow
            } else {
                strengthFill.style.backgroundColor = '#00d084'; // Strong - green
            }
        });
    }
    
    // Theme selection
    const themeOptions = document.querySelectorAll('.theme-option');
    
    themeOptions.forEach(option => {
        option.addEventListener('click', function() {
            const theme = this.getAttribute('data-theme');
            
            // Remove active class from all options
            themeOptions.forEach(opt => opt.classList.remove('active'));
            
            // Add active class to selected option
            this.classList.add('active');
            
            // Apply theme (in a real app, this would save to preferences)
            document.body.setAttribute('data-theme', theme);
            localStorage.setItem('selectedTheme', theme);
            
            showToast('Theme changed to ' + (theme === 'dark' ? 'Dark Mode' : theme === 'light' ? 'Light Mode' : 'System Default'));
        });
    });
    
    // Load saved theme
    const savedTheme = localStorage.getItem('selectedTheme') || 'dark';
    document.body.setAttribute('data-theme', savedTheme);
    
    // Activate the correct theme option
    const activeThemeOption = document.querySelector(`.theme-option[data-theme="${savedTheme}"]`);
    if (activeThemeOption) {
        themeOptions.forEach(opt => opt.classList.remove('active'));
        activeThemeOption.classList.add('active');
    }
    
    // Check for updates
    const checkUpdatesBtn = document.getElementById('checkUpdates');
    
    if (checkUpdatesBtn) {
        checkUpdatesBtn.addEventListener('click', function() {
            showToast('Checking for updates...');
            
            // Simulate update check
            setTimeout(() => {
                showToast('You are using the latest version!');
            }, 1500);
        });
    }
    
    // Export data functionality
    const exportDataBtn = document.getElementById('exportDataBtn');
    
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', function() {
            showToast('Preparing your data for export...');
            
            // Simulate export process
            setTimeout(() => {
                // In a real app, this would generate and download a file
                showToast('Data exported successfully!');
            }, 2000);
        });
    }
});

// Show verification modal
function showVerificationModal(type) {
    // Create verification modal if it doesn't exist
    if (!document.getElementById('verificationModal')) {
        const modalHTML = `
            <div class="modal" id="verificationModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Verify Your Identity</h2>
                        <button class="modal-close" onclick="closeModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p>We've sent a verification code to your email. Please enter it below.</p>
                        <div class="form-group">
                            <label for="verificationCode">Verification Code</label>
                            <input type="text" id="verificationCode" class="form-control" placeholder="Enter 6-digit code">
                        </div>
                        <p id="verificationTimer">Resend code in <span id="countdown">60</span> seconds</p>
                        <a href="#" id="resendCode" style="display: none;">Resend code</a>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
                        <button class="btn btn-primary" id="verifyBtn">Verify</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Add event listeners
        const verifyBtn = document.getElementById('verifyBtn');
        const resendCode = document.getElementById('resendCode');
        
        verifyBtn.addEventListener('click', function() {
            const code = document.getElementById('verificationCode').value;
            
            if (!code || code.length !== 6) {
                showToast('Please enter a valid 6-digit code!');
                return;
            }
            
            // Simulate verification
            setTimeout(() => {
                closeModal();
                
                if (type === 'email') {
                    showToast('Email updated successfully!');
                    // In a real app, you would update the email in your database
                } else if (type === 'password') {
                    showToast('Password changed successfully!');
                    // Clear password fields
                    document.getElementById('currentPassword').value = '';
                    document.getElementById('newPassword').value = '';
                    document.getElementById('confirmPassword').value = '';
                } else if (type === 'delete') {
                    // Actually delete the account
                    logout();
                    showToast('Your account has been deleted successfully.');
                }
            }, 1000);
        });
        
        resendCode.addEventListener('click', function(e) {
            e.preventDefault();
            startVerificationTimer();
            showToast('Verification code sent again!');
        });
    }
    
    // Show modal and start timer
    document.getElementById('verificationModal').classList.add('show');
    startVerificationTimer();
}

// Start verification timer
function startVerificationTimer() {
    const countdownEl = document.getElementById('countdown');
    const resendCode = document.getElementById('resendCode');
    let timeLeft = 60;
    
    resendCode.style.display = 'none';
    
    const timer = setInterval(() => {
        timeLeft--;
        countdownEl.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            resendCode.style.display = 'block';
        }
    }, 1000);
}

// Close modal
function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('show');
    });
}

// Show toast notification
function showToast(message) {
    // Create toast if it doesn't exist
    if (!document.getElementById('toast')) {
        const toastHTML = `
            <div class="toast" id="toast">
                <i class="fas fa-check-circle"></i>
                <span id="toastMessage"></span>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', toastHTML);
    }
    
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Calculate password strength
function calculatePasswordStrength(password) {
    let strength = 0;
    let text = 'Password strength';
    
    if (password.length > 0) {
        if (password.length >= 8) strength++;
        if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
        if (password.match(/\d/)) strength++;
        if (password.match(/[^a-zA-Z\d]/)) strength++;
        
        const percentage = (strength / 4) * 100;
        
        if (strength < 2) {
            text = 'Weak password';
        } else if (strength < 4) {
            text = 'Medium password';
        } else {
            text = 'Strong password';
        }
        
        return { score: strength, percentage: percentage, text: text };
    }
    
    return { score: 0, percentage: 0, text: text };
}

// Validate email format
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Logout function
function logout() {
    localStorage.removeItem('liveFlowUserLoggedIn');
    localStorage.removeItem('liveFlowUserEmail');
    window.location.href = 'index.html';
}