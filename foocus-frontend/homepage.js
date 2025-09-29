// YouTube Player Variables
let ytPlayer = null;
let isMusicPlaying = false;

// YouTube Player Functions
function onYouTubeIframeAPIReady() {
    console.log("YouTube API ready");
    initializeYouTubePlayer();
}

function initializeYouTubePlayer() {
    // Check if YouTube API is loaded
    if (typeof YT === 'undefined' || typeof YT.Player === 'undefined') {
        console.error("YouTube API not loaded");
        setTimeout(initializeYouTubePlayer, 100);
        return;
    }
    
    // Create player if it doesn't exist
    if (!ytPlayer && document.getElementById('yt-player')) {
        try {
            ytPlayer = new YT.Player('yt-player', {
                height: '0', 
                width: '0',
                videoId: 'Pqi9c27D6vQ', // Lofi study music
                playerVars: {
                    autoplay: 0, 
                    controls: 0, 
                    loop: 1,
                    playlist: 'PLNTmaibl-e1y3JVC2jqfb2BH0l2vA6rCu',
                    modestbranding: 1,
                    rel: 0
                },
                events: {
                    'onReady': function(event) {
                        console.log("YouTube Player Ready");
                        setupMusicControls();
                    },
                    'onStateChange': function(event) {
                        // Handle player state changes
                        switch(event.data) {
                            case YT.PlayerState.PLAYING:
                                isMusicPlaying = true;
                                updateMusicButtons();
                                console.log("Music started playing");
                                break;
                            case YT.PlayerState.PAUSED:
                                isMusicPlaying = false;
                                updateMusicButtons();
                                console.log("Music paused");
                                break;
                            case YT.PlayerState.ENDED:
                                // Video ended, but should loop due to playlist setting
                                break;
                        }
                    },
                    'onError': function(event) {
                        console.error("YouTube Player Error:", event.data);
                        // Try alternative video if this one fails
                        if (event.data === 2 || event.data === 100 || event.data === 101 || event.data === 150) {
                            console.log("Trying alternative video...");
                            loadAlternativeVideo();
                        }
                    }
                }
            });
        } catch (error) {
            console.error("Error creating YouTube player:", error);
        }
    }
}

function setupMusicControls() {
    const playBtn = document.getElementById('play-music');
    const pauseBtn = document.getElementById('pause-music');
    
    if (playBtn && pauseBtn) {
        // Remove any existing event listeners
        playBtn.replaceWith(playBtn.cloneNode(true));
        pauseBtn.replaceWith(pauseBtn.cloneNode(true));
        
        // Get new references
        const newPlayBtn = document.getElementById('play-music');
        const newPauseBtn = document.getElementById('pause-music');
        
        newPlayBtn.addEventListener('click', () => {
            if (ytPlayer && ytPlayer.playVideo) {
                ytPlayer.playVideo();
                isMusicPlaying = true;
                updateMusicButtons();
            }
        });

        newPauseBtn.addEventListener('click', () => {
            if (ytPlayer && ytPlayer.pauseVideo) {
                ytPlayer.pauseVideo();
                isMusicPlaying = false;
                updateMusicButtons();
            }
        });
        
        updateMusicButtons();
        console.log("Music controls setup successfully");
    } else {
        console.error("Music buttons not found");
    }
}

function updateMusicButtons() {
    const playBtn = document.getElementById('play-music');
    const pauseBtn = document.getElementById('pause-music');
    
    if (playBtn && pauseBtn) {
        if (isMusicPlaying) {
            playBtn.style.display = 'none';
            pauseBtn.style.display = 'inline-block';
        } else {
            playBtn.style.display = 'inline-block';
            pauseBtn.style.display = 'none';
        }
    }
}

function loadAlternativeVideo() {
    // Alternative lofi music video IDs
    const alternativeVideos = [
        'jfKfPfyJRdk', // Another popular lofi stream
        'rUxyKA_-grg', // Lofi hip hop
        'DWcJFNfaw9c'  // Chill lofi
    ];
    
    const randomVideo = alternativeVideos[Math.floor(Math.random() * alternativeVideos.length)];
    
    if (ytPlayer && ytPlayer.loadVideoById) {
        ytPlayer.loadVideoById({
            videoId: randomVideo,
            suggestedQuality: 'small'
        });
    }
}

function setupMusicPlayer() {
    // Ensure YouTube player container exists
    if (!document.getElementById('yt-player')) {
        const playerDiv = document.createElement('div');
        playerDiv.id = 'yt-player';
        playerDiv.style.width = '0';
        playerDiv.style.height = '0';
        playerDiv.style.position = 'absolute';
        playerDiv.style.top = '-1000px';
        playerDiv.style.left = '-1000px';
        document.body.appendChild(playerDiv);
    }
    
    // Initialize YouTube player
    if (typeof YT !== 'undefined' && typeof YT.Player !== 'undefined') {
        initializeYouTubePlayer();
    } else {
        console.log("Waiting for YouTube API to load...");
        setTimeout(setupMusicPlayer, 500);
    }
}

// Search Engine Functions
function isUrl(input) {
    // Check if input looks like a URL
    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    const domainPattern = /^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/;
    
    return urlPattern.test(input) || domainPattern.test(input);
}

function buildSearchUrl(query) {
    // Encode the query for URL safety
    const encodedQuery = encodeURIComponent(query);
    return `https://www.google.com/search?q=${encodedQuery}`;
}

function buildDirectUrl(input) {
    // If it doesn't have http:// or https://, add https://
    if (!input.startsWith('http://') && !input.startsWith('https://')) {
        return 'https://' + input;
    }
    return input;
}

function isBlocked(domain) {
    // Strip subdomains (e.g. www.) for accurate matching
    const baseDomain = domain.toLowerCase().replace(/^(www\.)/i, "");

    return blockedSites.some(site =>
        baseDomain === site || baseDomain.endsWith("." + site)
    );
}

// Main application code
document.addEventListener('DOMContentLoaded', function() {
    // Timer variables
    let timerInterval;
    let totalSeconds = 120 * 60; // Default 2 hours in seconds
    let isRunning = false;
    let strictMode = false;
    let selectedFriends = [];
    let approvalResponses = {};
    let emergencyTimer;
    let blockedSites = ['facebook.com', 'twitter.com', 'instagram.com', 'youtube.com', 'tiktok.com', 'netflix.com'];
    
    // DOM elements
    const timerDisplay = document.getElementById('timer-display');
    const focusTimerDisplay = document.getElementById('focus-timer-display');
    const mainTimerBtn = document.getElementById('main-timer-btn');
    const customTimeInput = document.getElementById('custom-time');
    const strictModeToggle = document.getElementById('strict-mode-toggle');
    const strictModeIndicator = document.getElementById('strict-mode-indicator');
    const timerButtons = document.querySelectorAll('.timer-btn');
    const dashboard = document.getElementById('dashboard');
    const focusMode = document.getElementById('focus-mode');
    const exitFocusBtn = document.getElementById('exit-focus-btn');
    const webviewContent = document.getElementById('webviewContent');
    const webviewUrl = document.getElementById('webview-url');
    const goBtn = document.getElementById('go-btn');
    const backBtn = document.getElementById('back-btn');
    const forwardBtn = document.getElementById('forward-btn');
    const friendsSelection = document.getElementById('friends-selection');
    const selectFriendsBtn = document.getElementById('select-friends-btn');
    const selectedFriendsList = document.getElementById('selected-friends-list');
    const friendsModal = document.getElementById('friends-modal');
    const closeModal = document.getElementById('close-modal');
    const cancelFriends = document.getElementById('cancel-friends');
    const confirmFriends = document.getElementById('confirm-friends');
    const friendsList = document.getElementById('friends-list');
    const sitesModal = document.getElementById('sites-modal');
    const manageSitesBtn = document.getElementById('manage-sites-btn');
    const closeSitesModal = document.getElementById('close-sites-modal');
    const blockedSitesList = document.getElementById('blocked-sites-list');
    const addSiteInput = document.getElementById('add-site-input');
    const addSiteBtn = document.getElementById('add-site-btn');
    const cancelSites = document.getElementById('cancel-sites');
    const saveSites = document.getElementById('save-sites');
    const approvalModal = document.getElementById('approval-modal');
    const approvalFriends = document.getElementById('approval-friends');
    const approvalStatus = document.getElementById('approval-status');
    const cancelApproval = document.getElementById('cancel-approval');
    const emergencyExit = document.getElementById('emergency-exit');
    
    // Sample friends data
    const friendsData = [
        { id: 1, name: "Alex Johnson", status: "online" },
        { id: 2, name: "Sam Wilson", status: "online" },
        { id: 3, name: "Taylor Smith", status: "offline" },
        { id: 4, name: "Jordan Lee", status: "online" },
        { id: 5, name: "Casey Brown", status: "offline" },
        { id: 6, name: "Morgan Davis", status: "online" }
    ];
    
    // Initialize timer display
    updateTimerDisplay();
    renderFriendsList();
    renderBlockedSitesList();
    
    // Timer button interactions
    timerButtons.forEach(button => {
        button.addEventListener('click', function() {
            timerButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            const minutes = parseInt(this.getAttribute('data-minutes'));
            setTimer(minutes);
            
            // Update custom time input if custom button is selected
            if (this.textContent === 'Custom') {
                customTimeInput.value = minutes;
            }
        });
    });
    
    // Custom time input
    customTimeInput.addEventListener('change', function() {
        const minutes = parseInt(this.value);
        if (minutes && minutes > 0 && minutes <= 480) {
            setTimer(minutes);
            
            // Activate custom button
            timerButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelector('.timer-btn[data-minutes="120"]').classList.add('active');
        } else {
            alert('Please enter a valid time between 1 and 480 minutes.');
            this.value = 120;
        }
    });
    
    // Strict mode toggle
    strictModeToggle.addEventListener('change', function() {
        strictMode = this.checked;
        if (strictMode) {
            strictModeIndicator.textContent = 'Strict Mode: ON';
            strictModeIndicator.style.color = 'var(--danger)';
            dashboard.classList.add('strict-mode-active');
            friendsSelection.style.display = 'block';
            
            if (isRunning) {
                alert('Strict Mode Enabled: You will need approval to exit this session early.');
            }
        } else {
            strictModeIndicator.textContent = 'Strict Mode: OFF';
            strictModeIndicator.style.color = '';
            dashboard.classList.remove('strict-mode-active');
            friendsSelection.style.display = 'none';
            selectedFriends = [];
            updateSelectedFriendsList();
        }
    });
    
    // Main timer button (Start/Stop)
    mainTimerBtn.addEventListener('click', function() {
        if (!isRunning) {
            // Check if strict mode is enabled and friends are selected
            if (strictMode && selectedFriends.length === 0) {
                alert('Please select 1-2 friends for accountability in Strict Mode.');
                return;
            }
            
            startTimer();
            enterFocusMode();
        } else {
            // If in strict mode, require approval to stop
            if (strictMode) {
                requestApproval();
            } else {
                stopTimer();
                exitFocusMode();
            }
        }
    });
    
    // Exit focus mode button
    exitFocusBtn.addEventListener('click', function() {
        // If in strict mode, require approval to stop
        if (strictMode) {
            requestApproval();
        } else {
            stopTimer();
            exitFocusMode();
        }
    });
    
    // Web viewer navigation
    goBtn.addEventListener('click', function() {
        navigateToUrl();
    });
    
    webviewUrl.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            navigateToUrl();
        }
    });
    
    backBtn.addEventListener('click', function() {
        if (webviewContent.contentWindow && webviewContent.contentWindow.history) {
            webviewContent.contentWindow.history.back();
        }
    });
    
    forwardBtn.addEventListener('click', function() {
        if (webviewContent.contentWindow && webviewContent.contentWindow.history) {
            webviewContent.contentWindow.history.forward();
        }
    });
    
    // Friends selection modal
    selectFriendsBtn.addEventListener('click', function() {
        friendsModal.style.display = 'flex';
    });
    
    closeModal.addEventListener('click', function() {
        friendsModal.style.display = 'none';
    });
    
    cancelFriends.addEventListener('click', function() {
        friendsModal.style.display = 'none';
    });
    
    confirmFriends.addEventListener('click', function() {
        if (selectedFriends.length === 0) {
            alert('Please select at least one friend for accountability.');
            return;
        }
        
        friendsModal.style.display = 'none';
        updateSelectedFriendsList();
    });
    
    // Site blocking modal
    manageSitesBtn.addEventListener('click', function() {
        sitesModal.style.display = 'flex';
    });
    
    closeSitesModal.addEventListener('click', function() {
        sitesModal.style.display = 'none';
    });
    
    cancelSites.addEventListener('click', function() {
        sitesModal.style.display = 'none';
    });
    
    saveSites.addEventListener('click', function() {
        sitesModal.style.display = 'none';
    });
    
    addSiteBtn.addEventListener('click', function() {
        const site = addSiteInput.value.trim().toLowerCase();
        if (site && !blockedSites.includes(site)) {
            blockedSites.push(site);
            renderBlockedSitesList();
            addSiteInput.value = '';
        }
    });
    
    // Approval modal actions
    cancelApproval.addEventListener('click', function() {
        approvalModal.style.display = 'none';
        clearTimeout(emergencyTimer);
    });
    
    emergencyExit.addEventListener('click', function() {
        approvalModal.style.display = 'none';
        stopTimer();
        exitFocusMode();
        alert('Emergency exit activated. Your friends have been notified.');
    });
    
    // Timer functions
    function setTimer(minutes) {
        if (!isRunning) {
            totalSeconds = minutes * 60;
            updateTimerDisplay();
        } else {
            if (confirm('Changing the timer will reset your current session. Are you sure?')) {
                stopTimer();
                totalSeconds = minutes * 60;
                updateTimerDisplay();
            }
        }
    }
    
    function startTimer() {
        if (totalSeconds <= 0) return;
        
        isRunning = true;
        mainTimerBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Session';
        mainTimerBtn.className = 'action-btn stop-btn';
        
        timerInterval = setInterval(function() {
            if (totalSeconds > 0) {
                totalSeconds--;
                updateTimerDisplay();
                updateFocusTimerDisplay();
            } else {
                clearInterval(timerInterval);
                isRunning = false;
                mainTimerBtn.innerHTML = '<i class="fas fa-play"></i> Start Session';
                mainTimerBtn.className = 'action-btn start-btn';
                exitFocusMode();
                alert('Focus session completed! Great job!');
            }
        }, 1000);
    }
    
    function stopTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        mainTimerBtn.innerHTML = '<i class="fas fa-play"></i> Start Session';
        mainTimerBtn.className = 'action-btn start-btn';
    }
    
    function updateTimerDisplay() {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        timerDisplay.textContent = 
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    function updateFocusTimerDisplay() {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        focusTimerDisplay.textContent = 
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    function enterFocusMode() {
        focusMode.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Setup music player
        setTimeout(setupMusicPlayer, 100);
        
        // Load Google search as default page
        loadSite('https://www.google.com');
        webviewUrl.value = '';
        webviewUrl.placeholder = 'Search Google or enter website address...';
    }
    
    function exitFocusMode() {
        // Stop music when exiting focus mode
        if (ytPlayer && ytPlayer.pauseVideo) {
            ytPlayer.pauseVideo();
            isMusicPlaying = false;
            updateMusicButtons();
        }
        focusMode.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    function navigateToUrl() {
        const input = webviewUrl.value.trim();
        
        if (!input) {
            // If empty, load Google homepage
            loadSite('https://www.google.com');
            return;
        }
        
        // Check if input is a URL or domain name
        if (isUrl(input)) {
            const url = buildDirectUrl(input);
            try {
                const parsedUrl = new URL(url);
                const domain = parsedUrl.hostname;
                
                if (isBlocked(domain)) {
                    showBlockedPage(domain);
                } else {
                    loadSite(url);
                }
            } catch (e) {
                // If URL parsing fails, treat it as a search query
                const searchUrl = buildSearchUrl(input);
                loadSite(searchUrl);
            }
        } else {
            // Treat as search query
            const searchUrl = buildSearchUrl(input);
            loadSite(searchUrl);
        }
    }
    
    function loadSite(url) {
        webviewContent.src = "about:blank"; // Clear previous page
        setTimeout(() => {
            webviewContent.src = url;
        }, 100);
    }

    function showBlockedPage(domain) {
        webviewContent.srcdoc = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;
                        height: 100vh;
                        background: #f8f9fa;
                        text-align: center;
                        margin: 0;
                        padding: 20px;
                    }
                    .blocked-icon {
                        font-size: 4rem;
                        margin-bottom: 20px;
                    }
                    h1 { 
                        color: #e63946; 
                        margin-bottom: 15px;
                        font-size: 2rem;
                    }
                    p { 
                        color: #555; 
                        max-width: 400px; 
                        line-height: 1.6;
                        margin-bottom: 20px;
                    }
                    .search-suggestion {
                        background: white;
                        padding: 15px;
                        border-radius: 8px;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                        margin-top: 20px;
                    }
                </style>
            </head>
            <body>
                <div class="blocked-icon">🚫</div>
                <h1>Website Blocked</h1>
                <p>The site <b>${domain}</b> is blocked during focus sessions to help you stay productive.</p>
                <div class="search-suggestion">
                    <p>Try searching for educational resources instead:</p>
                    <p style="color: #666; font-style: italic;">"study techniques", "online courses", "academic research"</p>
                </div>
            </body>
            </html>
        `;
    }
    
    function renderFriendsList() {
        friendsList.innerHTML = '';
        
        friendsData.forEach(friend => {
            const friendItem = document.createElement('div');
            friendItem.className = 'friend-item';
            friendItem.dataset.id = friend.id;
            
            friendItem.innerHTML = `
                <div class="friend-avatar-large">
                    <i class="fas fa-user"></i>
                </div>
                <div class="friend-info">
                    <div class="friend-name">${friend.name}</div>
                    <div class="friend-status ${friend.status}">${friend.status === 'online' ? 'Online' : 'Offline'}</div>
                </div>
                <input type="checkbox" class="friend-checkbox" ${selectedFriends.includes(friend.id) ? 'checked' : ''}>
            `;
            
            friendItem.addEventListener('click', function(e) {
                if (e.target.type !== 'checkbox') {
                    const checkbox = this.querySelector('.friend-checkbox');
                    checkbox.checked = !checkbox.checked;
                }
                
                const checkbox = this.querySelector('.friend-checkbox');
                const friendId = parseInt(this.dataset.id);
                
                if (checkbox.checked) {
                    if (selectedFriends.length >= 2) {
                        alert('You can only select up to 2 friends for accountability.');
                        checkbox.checked = false;
                        return;
                    }
                    selectedFriends.push(friendId);
                    this.classList.add('selected');
                } else {
                    selectedFriends = selectedFriends.filter(id => id !== friendId);
                    this.classList.remove('selected');
                }
            });
            
            // Initialize selected state
            if (selectedFriends.includes(friend.id)) {
                friendItem.classList.add('selected');
            }
            
            friendsList.appendChild(friendItem);
        });
    }
    
    function updateSelectedFriendsList() {
        selectedFriendsList.innerHTML = '';
        
        if (selectedFriends.length === 0) {
            selectedFriendsList.innerHTML = '<p style="color: var(--gray); font-size: 0.9rem;">No friends selected</p>';
            return;
        }
        
        selectedFriends.forEach(friendId => {
            const friend = friendsData.find(f => f.id === friendId);
            if (friend) {
                const selectedFriend = document.createElement('div');
                selectedFriend.className = 'selected-friend';
                selectedFriend.innerHTML = `
                    <span>${friend.name}</span>
                    <button class="remove-friend" data-id="${friend.id}">&times;</button>
                `;
                
                selectedFriendsList.appendChild(selectedFriend);
            }
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-friend').forEach(button => {
            button.addEventListener('click', function() {
                const friendId = parseInt(this.dataset.id);
                selectedFriends = selectedFriends.filter(id => id !== friendId);
                updateSelectedFriendsList();
                renderFriendsList(); // Update checkboxes in modal
            });
        });
    }
    
    function renderBlockedSitesList() {
        blockedSitesList.innerHTML = '';
        
        if (blockedSites.length === 0) {
            blockedSitesList.innerHTML = '<p style="color: var(--gray); text-align: center; padding: 20px;">No sites blocked</p>';
            return;
        }
        
        blockedSites.forEach((site, index) => {
            const siteItem = document.createElement('div');
            siteItem.className = 'blocked-site-item';
            siteItem.innerHTML = `
                <span>${site}</span>
                <button class="remove-site" data-index="${index}">&times;</button>
            `;
            
            blockedSitesList.appendChild(siteItem);
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-site').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                blockedSites.splice(index, 1);
                renderBlockedSitesList();
            });
        });
    }
    
    function requestApproval() {
        // Reset approval responses
        approvalResponses = {};
        selectedFriends.forEach(id => {
            approvalResponses[id] = 'pending';
        });
        
        // Show approval modal
        approvalModal.style.display = 'flex';
        updateApprovalDisplay();
        
        // Simulate friend responses after a delay
        setTimeout(simulateFriendResponses, 2000);
        
        // Show emergency exit after 30 seconds
        emergencyTimer = setTimeout(() => {
            emergencyExit.style.display = 'block';
            approvalStatus.textContent = 'Emergency exit available after 30 seconds of waiting';
        }, 30000);
    }
    
    function updateApprovalDisplay() {
        approvalFriends.innerHTML = '';
        
        selectedFriends.forEach(friendId => {
            const friend = friendsData.find(f => f.id === friendId);
            if (friend) {
                const approvalFriend = document.createElement('div');
                approvalFriend.className = 'approval-friend';
                
                const status = approvalResponses[friendId];
                approvalFriend.innerHTML = `
                    <div class="friend-avatar-large">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="friend-name">${friend.name}</div>
                    <div class="approval-status ${status}">${status.charAt(0).toUpperCase() + status.slice(1)}</div>
                `;
                
                approvalFriends.appendChild(approvalFriend);
            }
        });
        
        // Check if all friends have approved
        const allApproved = selectedFriends.every(id => approvalResponses[id] === 'approved');
        const anyDenied = selectedFriends.some(id => approvalResponses[id] === 'denied');
        
        if (allApproved) {
            approvalStatus.textContent = 'All friends approved! Ending session...';
            setTimeout(() => {
                approvalModal.style.display = 'none';
                stopTimer();
                exitFocusMode();
            }, 1500);
        } else if (anyDenied) {
            approvalStatus.textContent = 'Some friends denied your request. You cannot end the session yet.';
        }
    }
    
    function simulateFriendResponses() {
        selectedFriends.forEach(friendId => {
            // Simulate random responses after a delay
            setTimeout(() => {
                // 70% chance of approval, 30% chance of denial
                const response = Math.random() < 0.7 ? 'approved' : 'denied';
                approvalResponses[friendId] = response;
                updateApprovalDisplay();
            }, Math.random() * 5000 + 1000); // Random delay between 1-6 seconds
        });
    }
    
    // Animation for elements when they come into view
    const fadeElements = document.querySelectorAll('.fade-in');
    
    const fadeInObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = 1;
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });
    
    fadeElements.forEach(el => {
        el.style.opacity = 0;
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        fadeInObserver.observe(el);
    });
});