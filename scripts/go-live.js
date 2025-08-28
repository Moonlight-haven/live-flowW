// Global variables
let mediaStream = null;
let mediaRecorder = null;
let recordedChunks = [];
let isStreaming = false;

// Initialize the streaming page
document.addEventListener('DOMContentLoaded', function() {
    initializeStreamPage();
});

// Initialize stream page
async function initializeStreamPage() {
    // Set up quality option selection
    const qualityOptions = document.querySelectorAll('.quality-option');
    qualityOptions.forEach(option => {
        option.addEventListener('click', function() {
            qualityOptions.forEach(opt => opt.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
    
    // Set up stream buttons
    document.getElementById('startStreamBtn').addEventListener('click', startStream);
    document.getElementById('stopStreamBtn').addEventListener('click', stopStream);
    document.getElementById('testStreamBtn').addEventListener('click', testStream);
    
    // Load user's previous settings if available
    loadStreamSettings();
    
    // Get available cameras and microphones
    await getMediaDevices();
}

// Get available media devices
async function getMediaDevices() {
    try {
        // Check if browser supports media devices
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
            console.log("Media Devices API not supported");
            return;
        }
        
        // Get all media devices
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cameraSelect = document.getElementById('cameraSelect');
        const microphoneSelect = document.getElementById('microphoneSelect');
        
        // Clear existing options (keep the default ones)
        while (cameraSelect.options.length > 1) {
            cameraSelect.remove(1);
        }
        while (microphoneSelect.options.length > 1) {
            microphoneSelect.remove(1);
        }
        
        // Add devices to select elements
        devices.forEach(device => {
            if (device.kind === 'videoinput') {
                const option = document.createElement('option');
                option.value = device.deviceId;
                option.text = device.label || `Camera ${cameraSelect.length}`;
                cameraSelect.appendChild(option);
            } else if (device.kind === 'audioinput') {
                const option = document.createElement('option');
                option.value = device.deviceId;
                option.text = device.label || `Microphone ${microphoneSelect.length}`;
                microphoneSelect.appendChild(option);
            }
        });
    } catch (error) {
        console.error('Error getting media devices:', error);
    }
}

// Load previous stream settings
function loadStreamSettings() {
    const savedSettings = JSON.parse(localStorage.getItem('liveFlowStreamSettings')) || {};
    
    if (savedSettings.title) {
        document.getElementById('streamTitle').value = savedSettings.title;
    }
    
    if (savedSettings.description) {
        document.getElementById('streamDescription').value = savedSettings.description;
    }
    
    if (savedSettings.quality) {
        document.querySelectorAll('.quality-option').forEach(option => {
            option.classList.remove('selected');
            if (option.dataset.quality === savedSettings.quality) {
                option.classList.add('selected');
            }
        });
    }
    
    if (savedSettings.fps) {
        document.getElementById('fpsSelect').value = savedSettings.fps;
    }
    
    if (savedSettings.category) {
        document.getElementById('streamCategory').value = savedSettings.category;
    }
    
    if (savedSettings.camera) {
        document.getElementById('cameraSelect').value = savedSettings.camera;
    }
    
    if (savedSettings.microphone) {
        document.getElementById('microphoneSelect').value = savedSettings.microphone;
    }
}

// Save stream settings
function saveStreamSettings() {
    const selectedQuality = document.querySelector('.quality-option.selected').dataset.quality;
    const settings = {
        title: document.getElementById('streamTitle').value,
        description: document.getElementById('streamDescription').value,
        quality: selectedQuality,
        fps: document.getElementById('fpsSelect').value,
        category: document.getElementById('streamCategory').value,
        camera: document.getElementById('cameraSelect').value,
        microphone: document.getElementById('microphoneSelect').value
    };
    
    localStorage.setItem('liveFlowStreamSettings', JSON.stringify(settings));
}

// Start streaming
async function startStream() {
    // Save settings first
    saveStreamSettings();
    
    // Get stream details
    const title = document.getElementById('streamTitle').value;
    const description = document.getElementById('streamDescription').value;
    const quality = document.querySelector('.quality-option.selected').dataset.quality;
    const fps = document.getElementById('fpsSelect').value;
    const category = document.getElementById('streamCategory').value;
    
    // Validate inputs
    if (!title.trim()) {
        alert('Please enter a stream title');
        return;
    }
    
    // Show loading state
    const startBtn = document.getElementById('startStreamBtn');
    const originalText = startBtn.innerHTML;
    startBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Starting...';
    startBtn.disabled = true;
    
    try {
        // Request screen capture
        await startScreenCapture();
        
        // Update UI for live state
        startBtn.style.display = 'none';
        document.getElementById('stopStreamBtn').style.display = 'inline-flex';
        document.getElementById('streamStatus').style.display = 'flex';
        
        // Start updating viewer count
        simulateViewers();
        
        // Show success message
        showToast('Your stream is now live!');
        isStreaming = true;
    } catch (error) {
        console.error('Error starting stream:', error);
        startBtn.innerHTML = originalText;
        startBtn.disabled = false;
        alert('Failed to start streaming: ' + error.message);
    }
}

// Start screen capture
async function startScreenCapture() {
    try {
        // Get display media (screen capture)
        const displayMediaOptions = {
            video: {
                cursor: "always",
                // Set resolution based on quality selection
                width: { ideal: getResolutionFromQuality() },
                height: { ideal: getResolutionFromQuality() / (16/9) },
                frameRate: { ideal: parseInt(document.getElementById('fpsSelect').value) }
            },
            audio: document.getElementById('microphoneSelect').value ? {
                deviceId: { exact: document.getElementById('microphoneSelect').value }
            } : false
        };
        
        // Get camera if selected
        const cameraId = document.getElementById('cameraSelect').value;
        let cameraStream = null;
        
        if (cameraId) {
            try {
                cameraStream = await navigator.mediaDevices.getUserMedia({
                    video: { deviceId: { exact: cameraId } },
                    audio: false
                });
            } catch (error) {
                console.error('Error accessing camera:', error);
            }
        }
        
        // Get screen capture
        mediaStream = await navigator.mediaDevices.getDisplayMedia(displayMediaOptions);
        
        // Update preview to show live state
        const preview = document.getElementById('streamPreview');
        preview.innerHTML = `
            <video id="streamVideo" autoplay muted></video>
            ${cameraStream ? '<video id="cameraVideo" autoplay muted class="camera-overlay"></video>' : ''}
            <div class="live-indicator">
                <i class="fas fa-broadcast-tower"></i> LIVE
            </div>
        `;
        
        // Set up the screen video
        const screenVideo = document.getElementById('streamVideo');
        screenVideo.srcObject = mediaStream;
        
        // Set up camera video if available
        if (cameraStream) {
            const cameraVideo = document.getElementById('cameraVideo');
            cameraVideo.srcObject = cameraStream;
        }
        
        // Handle when the user stops sharing their screen
        mediaStream.getVideoTracks()[0].onended = function() {
            if (isStreaming) {
                stopStream();
            }
        };
        
        // For a real implementation, you would now send this stream to a server
        // For demonstration, we'll just record it locally
        setupMediaRecorder(mediaStream);
        
    } catch (error) {
        console.error('Error accessing screen:', error);
        throw new Error('Screen sharing failed or was cancelled');
    }
}

// Get resolution from quality selection
function getResolutionFromQuality() {
    const quality = document.querySelector('.quality-option.selected').dataset.quality;
    switch(quality) {
        case '360p': return 640;
        case '480p': return 854;
        case '720p': return 1280;
        case '1080p': return 1920;
        default: return 1280;
    }
}

// Setup media recorder
function setupMediaRecorder(stream) {
    recordedChunks = [];
    
    try {
        const options = { mimeType: 'video/webm; codecs=vp9' };
        mediaRecorder = new MediaRecorder(stream, options);
        
        mediaRecorder.ondataavailable = function(e) {
            if (e.data.size > 0) {
                recordedChunks.push(e.data);
            }
        };
        
        mediaRecorder.start(1000); // Collect data every second
        
    } catch (error) {
        console.error('MediaRecorder not supported:', error);
    }
}

// Stop streaming
function stopStream() {
    // Show loading state
    const stopBtn = document.getElementById('stopStreamBtn');
    const originalText = stopBtn.innerHTML;
    stopBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Ending...';
    stopBtn.disabled = true;
    
    // Stop media recording
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
    }
    
    // Stop all media tracks
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
    }
    
    // Reset UI
    stopBtn.style.display = 'none';
    document.getElementById('startStreamBtn').style.display = 'inline-flex';
    document.getElementById('streamStatus').style.display = 'none';
    document.getElementById('startStreamBtn').innerHTML = '<i class="fas fa-broadcast-tower"></i> Start Streaming';
    document.getElementById('startStreamBtn').disabled = false;
    stopBtn.innerHTML = '<i class="fas fa-stop"></i> End Stream';
    stopBtn.disabled = false;
    
    // Reset preview
    const preview = document.getElementById('streamPreview');
    preview.innerHTML = `
        <div class="stream-preview-placeholder">
            <i class="fas fa-video"></i>
            <p>Stream preview will appear here</p>
        </div>
    `;
    
    // Stop viewer simulation
    clearInterval(window.viewerInterval);
    
    // Show success message
    showToast('Your stream has ended');
    isStreaming = false;
}

// Test stream
async function testStream() {
    // Save settings first
    saveStreamSettings();
    
    // Show loading state
    const testBtn = document.getElementById('testStreamBtn');
    const originalText = testBtn.innerHTML;
    testBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing...';
    testBtn.disabled = true;
    
    try {
        // Request screen capture for testing
        const displayMediaOptions = {
            video: {
                cursor: "always"
            },
            audio: false
        };
        
        const testStream = await navigator.mediaDevices.getDisplayMedia(displayMediaOptions);
        
        // Update preview to show test state
        const preview = document.getElementById('streamPreview');
        preview.innerHTML = `
            <video id="testVideo" autoplay muted></video>
            <div class="test-indicator">
                <i class="fas fa-video"></i> TEST MODE
            </div>
        `;
        
        // Set up the test video
        const testVideo = document.getElementById('testVideo');
        testVideo.srcObject = testStream;
        
        // Handle when the user stops sharing their screen
        testStream.getVideoTracks()[0].onended = function() {
            testBtn.innerHTML = originalText;
            testBtn.disabled = false;
            
            // Reset preview
            preview.innerHTML = `
                <div class="stream-preview-placeholder">
                    <i class="fas fa-video"></i>
                    <p>Stream preview will appear here</p>
                </div>
            `;
            
            // Show success message
            showToast('Stream test completed successfully');
        };
        
    } catch (error) {
        console.error('Error testing stream:', error);
        testBtn.innerHTML = originalText;
        testBtn.disabled = false;
        alert('Failed to test stream: ' + error.message);
    }
}

// Simulate viewer count
function simulateViewers() {
    let count = 0;
    const viewerElement = document.getElementById('viewerCount');
    
    // Initial viewers
    viewerElement.textContent = count;
    
    // Simulate viewer count increasing
    window.viewerInterval = setInterval(() => {
        // Add random number of viewers
        count += Math.floor(Math.random() * 5);
        viewerElement.textContent = count;
    }, 3000);
}

// Show toast notification
function showToast(message) {
    // Create toast element if it doesn't exist
    if (!document.getElementById('streamToast')) {
        const toast = document.createElement('div');
        toast.id = 'streamToast';
        toast.style.position = 'fixed';
        toast.style.bottom = '100px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.backgroundColor = 'var(--dark-light)';
        toast.style.color = 'var(--text)';
        toast.style.padding = '12px 20px';
        toast.style.borderRadius = '6px';
        toast.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.2)';
        toast.style.zIndex = '1000';
        toast.style.display = 'flex';
        toast.style.alignItems = 'center';
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        document.body.appendChild(toast);
    }
    
    const toast = document.getElementById('streamToast');
    toast.innerHTML = `<i class="fas fa-check-circle" style="margin-right: 10px; color: var(--primary);"></i> ${message}`;
    toast.style.opacity = '1';
    
    setTimeout(() => {
        toast.style.opacity = '0';
    }, 3000);
}