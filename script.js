// Stopwatch Application
class Stopwatch {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.isRunning = false;
        this.laps = [];
        
        // DOM elements
        this.minutesDisplay = document.getElementById('minutes');
        this.secondsDisplay = document.getElementById('seconds');
        this.millisecondsDisplay = document.getElementById('milliseconds');
        this.startBtn = document.getElementById('start-btn');
        this.lapBtn = document.getElementById('lap-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.lapList = document.getElementById('lap-list');
        this.lapCount = document.getElementById('lap-count');
        this.progressCircle = document.getElementById('progress-circle');
        this.stopwatchWrapper = document.querySelector('.stopwatch-wrapper');
        
        // Event listeners
        this.startBtn.addEventListener('click', () => this.toggleStopwatch());
        this.lapBtn.addEventListener('click', () => this.recordLap());
        this.resetBtn.addEventListener('click', () => this.reset());
        
        // Initialize display
        this.updateDisplay();
        this.updateLapDisplay();
    }
    
    toggleStopwatch() {
        if (this.isRunning) {
            this.pause();
        } else {
            this.start();
        }
    }
    
    start() {
        this.startTime = Date.now() - this.elapsedTime;
        this.timerInterval = setInterval(() => this.updateTimer(), 10);
        this.isRunning = true;
        
        // Update UI
        this.startBtn.innerHTML = '<span class="btn-text">Pause</span>';
        this.startBtn.classList.remove('primary');
        this.startBtn.classList.add('secondary');
        this.lapBtn.disabled = false;
        this.stopwatchWrapper.classList.add('active');
        
        // Add visual feedback
        this.addPulseEffect();
    }
    
    pause() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        
        // Update UI
        this.startBtn.innerHTML = '<span class="btn-text">Start</span>';
        this.startBtn.classList.remove('secondary');
        this.startBtn.classList.add('primary');
        this.lapBtn.disabled = true;
        this.stopwatchWrapper.classList.remove('active');
        
        // Remove visual feedback
        this.removePulseEffect();
    }
    
    reset() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        this.elapsedTime = 0;
        this.laps = [];
        
        // Reset UI
        this.startBtn.innerHTML = '<span class="btn-text">Start</span>';
        this.startBtn.classList.remove('secondary');
        this.startBtn.classList.add('primary');
        this.lapBtn.disabled = true;
        this.stopwatchWrapper.classList.remove('active');
        
        // Update displays
        this.updateDisplay();
        this.updateLapDisplay();
        this.updateProgressRing(0);
        
        // Remove visual feedback
        this.removePulseEffect();
    }
    
    updateTimer() {
        this.elapsedTime = Date.now() - this.startTime;
        this.updateDisplay();
        this.updateProgressRing(this.elapsedTime);
    }
    
    updateDisplay() {
        const time = this.formatTime(this.elapsedTime);
        this.minutesDisplay.textContent = time.minutes;
        this.secondsDisplay.textContent = time.seconds;
        this.millisecondsDisplay.textContent = time.milliseconds;
    }
    
    formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = Math.floor((ms % 1000) / 10);
        
        return {
            minutes: minutes.toString().padStart(2, '0'),
            seconds: seconds.toString().padStart(2, '0'),
            milliseconds: milliseconds.toString().padStart(2, '0')
        };
    }
    
    recordLap() {
        if (!this.isRunning) return;
        
        const lapTime = this.elapsedTime;
        const lapData = {
            number: this.laps.length + 1,
            time: lapTime,
            formattedTime: this.formatTimeString(lapTime)
        };
        
        this.laps.unshift(lapData); // Add to beginning of array
        this.updateLapDisplay();
        
        // Add visual feedback
        this.addLapRecordedEffect();
    }
    
    formatTimeString(ms) {
        const time = this.formatTime(ms);
        return `${time.minutes}:${time.seconds}:${time.milliseconds}`;
    }
    
    updateLapDisplay() {
        this.lapCount.textContent = `${this.laps.length} lap${this.laps.length !== 1 ? 's' : ''}`;
        
        if (this.laps.length === 0) {
            this.lapList.innerHTML = '<div class="no-laps">No laps recorded yet</div>';
            return;
        }
        
        // Find fastest and slowest laps
        const lapTimes = this.laps.map(lap => lap.time);
        const fastestTime = Math.min(...lapTimes);
        const slowestTime = Math.max(...lapTimes);
        
        // Generate lap items HTML
        const lapItemsHTML = this.laps.map(lap => {
            let extraClass = '';
            if (this.laps.length > 1) {
                if (lap.time === fastestTime) extraClass = ' fastest';
                if (lap.time === slowestTime) extraClass = ' slowest';
            }
            
            return `
                <div class="lap-item${extraClass}">
                    <span class="lap-number">Lap ${lap.number}</span>
                    <span class="lap-time">${lap.formattedTime}</span>
                </div>
            `;
        }).join('');
        
        this.lapList.innerHTML = lapItemsHTML;
    }
    
    updateProgressRing(ms) {
        const circumference = 2 * Math.PI * 130; // radius is 130
        const progress = (ms / 60000) % 1; // Reset every minute
        const offset = circumference - (progress * circumference);
        
        this.progressCircle.style.strokeDashoffset = offset;
    }
    
    addPulseEffect() {
        // Add subtle animation effects when running
        this.progressCircle.style.filter = 'drop-shadow(0 0 10px rgba(0, 212, 255, 0.5))';
    }
    
    removePulseEffect() {
        this.progressCircle.style.filter = 'none';
    }
    
    addLapRecordedEffect() {
        // Brief flash effect when lap is recorded
        this.lapBtn.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.lapBtn.style.transform = 'scale(1)';
        }, 200);
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        stopwatch.toggleStopwatch();
    } else if (e.code === 'KeyL' && stopwatch.isRunning) {
        e.preventDefault();
        stopwatch.recordLap();
    } else if (e.code === 'KeyR') {
        e.preventDefault();
        stopwatch.reset();
    }
});

// Initialize the stopwatch when the page loads
let stopwatch;
document.addEventListener('DOMContentLoaded', () => {
    stopwatch = new Stopwatch();
    
    // Add keyboard shortcuts info (optional)
    console.log('Keyboard shortcuts:');
    console.log('Space - Start/Pause');
    console.log('L - Record Lap (when running)');
    console.log('R - Reset');
});

// Add smooth scrolling for lap list
document.addEventListener('DOMContentLoaded', () => {
    const lapList = document.getElementById('lap-list');
    
    // Auto-scroll to top when new lap is added
    const observer = new MutationObserver(() => {
        if (lapList.children.length > 1) {
            lapList.scrollTop = 0;
        }
    });
    
    observer.observe(lapList, { childList: true });
});

// Add touch support for mobile devices
document.addEventListener('touchstart', (e) => {
    // Prevent zoom on double-tap for buttons
    if (e.target.classList.contains('btn')) {
        e.preventDefault();
    }
});

// Performance optimization: Use requestAnimationFrame for smooth updates
class PerformanceOptimizer {
    constructor() {
        this.lastUpdate = 0;
        this.updateInterval = 16; // ~60fps
    }
    
    shouldUpdate(currentTime) {
        if (currentTime - this.lastUpdate >= this.updateInterval) {
            this.lastUpdate = currentTime;
            return true;
        }
        return false;
    }
}

// Add visual feedback for button interactions
document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('mousedown', () => {
            button.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('mouseup', () => {
            button.style.transform = '';
        });
        
        button.addEventListener('mouseleave', () => {
            button.style.transform = '';
        });
    });
});
