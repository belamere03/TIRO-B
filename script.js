// Enhanced Tiro Task Manager - Premium Task Management Application
// Features: Advanced UI, Enhanced Animations, Scroll Effects, Magnetic Interactions, 
// Particle Systems, Advanced State Management, Accessibility, Performance Optimizations

class EnhancedTaskManager {
    constructor() {
        this.tasks = [];
        this.taskIdCounter = 1;
        this.taskToRemove = null;
        this.currentTheme = localStorage.getItem('tiro-theme') || 'light';
        this.sortOrder = 'priority'; // priority, date, alphabetical
        this.isLoading = false;
        this.animationSpeed = parseFloat(localStorage.getItem('tiro-animation-speed')) || 1;
        this.reducedMotion = localStorage.getItem('tiro-reduced-motion') === 'true';
        this.autoTheme = localStorage.getItem('tiro-auto-theme') === 'true';
        this.magneticElements = [];
        this.scrollObserver = null;
        this.intersectionObserver = null;
        this.cursorPosition = { x: 0, y: 0 };
        this.isMouseActive = false;
        this.notificationQueue = [];
        this.tips = [
            "Focus on high priority tasks first! 💪",
            "Take breaks between tasks for better productivity 🌟",
            "Organize your tasks by deadline ⏰",
            "Celebrate small wins along the way 🎉",
            "Use the quick templates for faster task creation ⚡",
            "Review your completed tasks for motivation 📈"
        ];
        this.currentTipIndex = 0;
        this.quickActionsVisible = true;
        
        this.init();
    }

    init() {
        this.showLoadingOverlay();
        
        // Initialize with delay for dramatic effect
        setTimeout(() => {
            this.loadTasks();
            this.setupTheme();
            this.setupCursor();
            this.setupScrollAnimations();
            this.setupIntersectionObserver();
            this.setupMagneticElements();
            this.setupEventListeners();
            this.setupKeyboardShortcuts();
            this.setupAnimations();
            this.setupAutoTheme();
            this.renderTasks();
            this.updateStats();
            this.startTipRotation();
            this.hideLoadingOverlay();
        }, 1200);
    }

    setupEventListeners() {
        // Enhanced input handling
        const taskInput = document.getElementById('task-name');
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        // Input animations
        taskInput.addEventListener('focus', () => {
            this.animateInputFocus(taskInput);
        });

        taskInput.addEventListener('blur', () => {
            this.animateInputBlur(taskInput);
        });

        // Priority selector handling with animations
        const priorityInputs = document.querySelectorAll('input[name="priority"]');
        priorityInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.updatePriorityUI();
                this.animatePrioritySelection(input);
            });
        });

        // Due date input enhancements
        const dueDateInput = document.getElementById('due-date');
        dueDateInput.addEventListener('change', () => {
            this.animateDateSelection(dueDateInput);
        });

        // Auto-focus task input with enhanced animation
        setTimeout(() => {
            taskInput.focus();
            this.pulseElement(taskInput);
        }, 100);

        // Add ripple effect to buttons
        this.addRippleEffects();
        
        // Mouse movement tracking for cursor and magnetic effects
        document.addEventListener('mousemove', (e) => {
            this.cursorPosition = { x: e.clientX, y: e.clientY };
            this.updateCursor(e);
            this.updateMagneticElements(e);
            this.isMouseActive = true;
        });

        // Mouse leave detection
        document.addEventListener('mouseleave', () => {
            this.hideCursor();
            this.isMouseActive = false;
        });

        document.addEventListener('mouseenter', () => {
            this.showCursor();
            this.isMouseActive = true;
        });

        // Settings controls
        this.setupSettingsControls();

        // Resize handler
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Visibility change for performance
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'n':
                        e.preventDefault();
                        this.focusTaskInput();
                        break;
                    case 't':
                        e.preventDefault();
                        this.toggleTheme();
                        break;
                    case 's':
                        e.preventDefault();
                        this.sortTasks();
                        break;
                    case ',':
                        e.preventDefault();
                        this.openSettings();
                        break;
                }
            }
            
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            
            if (e.key === '?') {
                this.showKeyboardShortcuts();
            }
        });
    }

    setupCursor() {
        if (window.innerWidth <= 768) return; // Skip on mobile
        
        const cursor = document.querySelector('.cursor');
        const cursorFollower = document.querySelector('.cursor-follower');
        
        if (!cursor || !cursorFollower) return;
        
        // Show cursor
        cursor.style.opacity = '1';
        cursorFollower.style.opacity = '1';
    }

    updateCursor(e) {
        if (window.innerWidth <= 768) return;
        
        const cursor = document.querySelector('.cursor');
        const cursorFollower = document.querySelector('.cursor-follower');
        
        if (!cursor || !cursorFollower) return;
        
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        
        // Delayed follower
        setTimeout(() => {
            cursorFollower.style.left = e.clientX + 'px';
            cursorFollower.style.top = e.clientY + 'px';
        }, 100);
        
        // Interactive cursor changes
        const interactive = e.target.closest('button, a, .task-item, .magnetic-btn');
        if (interactive) {
            cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
            cursorFollower.style.transform = 'translate(-50%, -50%) scale(1.2)';
        } else {
            cursor.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorFollower.style.transform = 'translate(-50%, -50%) scale(1)';
        }
    }

    hideCursor() {
        const cursor = document.querySelector('.cursor');
        const cursorFollower = document.querySelector('.cursor-follower');
        
        if (cursor) cursor.classList.add('hidden');
        if (cursorFollower) cursorFollower.classList.add('hidden');
    }

    showCursor() {
        const cursor = document.querySelector('.cursor');
        const cursorFollower = document.querySelector('.cursor-follower');
        
        if (cursor) cursor.classList.remove('hidden');
        if (cursorFollower) cursorFollower.classList.remove('hidden');
    }

    setupScrollAnimations() {
        // Parallax effect for background elements
        window.addEventListener('scroll', () => {
            if (this.reducedMotion) return;
            
            const scrolled = window.pageYOffset;
            const orbs = document.querySelectorAll('.floating-orb');
            const grid = document.querySelector('.grid-overlay');
            
            orbs.forEach((orb, index) => {
                const speed = 0.5 - (index * 0.1);
                orb.style.transform = `translateY(${scrolled * speed}px)`;
            });
            
            if (grid) {
                grid.style.transform = `translateY(${scrolled * 0.2}px)`;
            }
        });
    }

    setupIntersectionObserver() {
        const options = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        this.intersectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    this.animateElementIn(entry.target);
                }
            });
        }, options);

        // Observe elements with scroll trigger
        document.querySelectorAll('[data-scroll-trigger]').forEach(el => {
            this.intersectionObserver.observe(el);
        });
    }

    setupMagneticElements() {
        this.magneticElements = document.querySelectorAll('.magnetic-btn');
        
        this.magneticElements.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.startMagneticEffect(element);
            });
            
            element.addEventListener('mouseleave', (e) => {
                this.stopMagneticEffect(element);
            });
            
            element.addEventListener('mousemove', (e) => {
                this.updateMagneticEffect(element, e);
            });
        });
    }

    updateMagneticElements(e) {
        if (this.reducedMotion) return;
        
        this.magneticElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const distance = Math.sqrt(
                Math.pow(e.clientX - centerX, 2) + Math.pow(e.clientY - centerY, 2)
            );
            
            if (distance < 100) {
                const strength = Math.max(0, 1 - distance / 100);
                const deltaX = (e.clientX - centerX) * strength * 0.2;
                const deltaY = (e.clientY - centerY) * strength * 0.2;
                
                element.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${1 + strength * 0.05})`;
            } else {
                element.style.transform = '';
            }
        });
    }

    startMagneticEffect(element) {
        element.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    }

    stopMagneticEffect(element) {
        element.style.transform = '';
        element.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    }

    updateMagneticEffect(element, e) {
        if (this.reducedMotion) return;
        
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const deltaX = (e.clientX - centerX) * 0.3;
        const deltaY = (e.clientY - centerY) * 0.3;
        
        element.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.05)`;
    }

    animateElementIn(element) {
        if (this.reducedMotion) return;
        
        const animationType = element.dataset.animation || 'slideUp';
        
        switch (animationType) {
            case 'slideUp':
                this.slideUpAnimation(element);
                break;
            case 'fadeIn':
                this.fadeInAnimation(element);
                break;
            case 'scaleIn':
                this.scaleInAnimation(element);
                break;
            default:
                this.slideUpAnimation(element);
        }
    }

    slideUpAnimation(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            element.style.transition = `all ${0.6 / this.animationSpeed}s cubic-bezier(0.34, 1.56, 0.64, 1)`;
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 100);
    }

    fadeInAnimation(element) {
        element.style.opacity = '0';
        
        setTimeout(() => {
            element.style.transition = `opacity ${0.6 / this.animationSpeed}s ease`;
            element.style.opacity = '1';
        }, 100);
    }

    scaleInAnimation(element) {
        element.style.opacity = '0';
        element.style.transform = 'scale(0.8)';
        
        setTimeout(() => {
            element.style.transition = `all ${0.6 / this.animationSpeed}s cubic-bezier(0.34, 1.56, 0.64, 1)`;
            element.style.opacity = '1';
            element.style.transform = 'scale(1)';
        }, 100);
    }

    setupAnimations() {
        // Set CSS animation speed
        document.documentElement.style.setProperty('--speed-multiplier', this.animationSpeed.toString());
        
        // Add staggered animations to existing tasks
        const taskItems = document.querySelectorAll('.task-item');
        taskItems.forEach((item, index) => {
            if (!this.reducedMotion) {
                item.style.animationDelay = `${(index * 0.1) / this.animationSpeed}s`;
            }
        });

        // Animate stats on load
        setTimeout(() => {
            this.animateStatsCards();
        }, 500);
    }

    animateStatsCards() {
        const statCards = document.querySelectorAll('.stat-card, .stat-card-mini');
        statCards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('animate-in');
                this.pulseElement(card);
            }, index * 200);
        });
    }

    animateInputFocus(input) {
        if (this.reducedMotion) return;
        
        const container = input.closest('.input-group');
        container.style.transform = 'translateY(-2px) scale(1.01)';
        
        // Add glow effect
        const glow = container.querySelector('.input-glow');
        if (glow) {
            glow.style.opacity = '0.15';
        }
    }

    animateInputBlur(input) {
        if (this.reducedMotion) return;
        
        const container = input.closest('.input-group');
        container.style.transform = '';
        
        // Remove glow effect
        const glow = container.querySelector('.input-glow');
        if (glow) {
            glow.style.opacity = '0';
        }
    }

    animatePrioritySelection(input) {
        if (this.reducedMotion) return;
        
        const label = input.nextElementSibling;
        const dot = label.querySelector('.animated-dot');
        
        // Ripple effect
        this.createPriorityRipple(label);
        
        // Bounce animation
        label.style.transform = 'translateX(12px) scale(1.05)';
        
        setTimeout(() => {
            label.style.transform = 'translateX(12px) scale(1)';
        }, 200);
    }

    animateDateSelection(input) {
        if (this.reducedMotion) return;
        
        const container = input.closest('.input-group');
        this.pulseElement(container);
        
        // Show success animation
        this.showMiniNotification('📅 Date set!', input);
    }

    createPriorityRipple(element) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            background: currentColor;
            border-radius: 50%;
            opacity: 0.3;
            transform: translate(-50%, -50%);
            animation: ripple ${0.6 / this.animationSpeed}s ease-out;
            pointer-events: none;
            z-index: 1;
        `;
        
        element.style.position = 'relative';
        element.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    showMiniNotification(text, element) {
        const notification = document.createElement('div');
        notification.textContent = text;
        notification.style.cssText = `
            position: absolute;
            top: -30px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--glass-bg);
            backdrop-filter: blur(10px);
            border: 1px solid var(--glass-border);
            border-radius: 8px;
            padding: 4px 12px;
            font-size: 12px;
            color: var(--text-primary);
            z-index: 1000;
            opacity: 0;
            animation: miniNotificationSlide ${0.5 / this.animationSpeed}s ease-out;
        `;
        
        element.style.position = 'relative';
        element.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(-50%) translateY(-5px)';
        }, 10);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(-50%) translateY(-10px)';
        }, 1500);
        
        setTimeout(() => {
            notification.remove();
        }, 2000);
    }

    pulseElement(element) {
        if (this.reducedMotion) return;
        
        element.style.animation = `elementPulse ${0.3 / this.animationSpeed}s ease-in-out`;
        
        setTimeout(() => {
            element.style.animation = '';
        }, 300);
    }

    shakeElement(element) {
        if (this.reducedMotion) return;
        
        element.style.animation = `shake ${0.5 / this.animationSpeed}s ease-in-out`;
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    }

    setupSettingsControls() {
        // Animation speed control
        const speedSlider = document.getElementById('animation-speed');
        const speedValue = document.querySelector('.setting-value');
        
        if (speedSlider && speedValue) {
            speedSlider.value = this.animationSpeed;
            speedValue.textContent = `${this.animationSpeed}x`;
            
            speedSlider.addEventListener('input', (e) => {
                this.animationSpeed = parseFloat(e.target.value);
                speedValue.textContent = `${this.animationSpeed}x`;
                document.documentElement.style.setProperty('--speed-multiplier', this.animationSpeed.toString());
                localStorage.setItem('tiro-animation-speed', this.animationSpeed.toString());
            });
        }
        
        // Reduced motion toggle
        const reducedMotionToggle = document.getElementById('reduced-motion');
        if (reducedMotionToggle) {
            reducedMotionToggle.checked = this.reducedMotion;
            reducedMotionToggle.addEventListener('change', (e) => {
                this.reducedMotion = e.target.checked;
                localStorage.setItem('tiro-reduced-motion', this.reducedMotion.toString());
                
                if (this.reducedMotion) {
                    document.documentElement.style.setProperty('--speed-multiplier', '0.01');
                } else {
                    document.documentElement.style.setProperty('--speed-multiplier', this.animationSpeed.toString());
                }
            });
        }
        
        // Auto theme toggle
        const autoThemeToggle = document.getElementById('auto-theme');
        if (autoThemeToggle) {
            autoThemeToggle.checked = this.autoTheme;
            autoThemeToggle.addEventListener('change', (e) => {
                this.autoTheme = e.target.checked;
                localStorage.setItem('tiro-auto-theme', this.autoTheme.toString());
                
                if (this.autoTheme) {
                    this.setupAutoTheme();
                }
            });
        }
    }

    setupAutoTheme() {
        if (!this.autoTheme) return;
        
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        const updateTheme = (e) => {
            this.currentTheme = e.matches ? 'dark' : 'light';
            this.setupTheme();
        };
        
        updateTheme(mediaQuery);
        mediaQuery.addEventListener('change', updateTheme);
    }

    updatePriorityUI() {
        // Visual feedback for priority selection
        const selectedPriority = document.querySelector('input[name="priority"]:checked').value;
        const priorityOptions = document.querySelectorAll('.priority-option');
        
        priorityOptions.forEach(option => {
            option.style.transform = 'translateX(0)';
        });
        
        const selectedOption = document.querySelector(`#priority-${selectedPriority}`).nextElementSibling;
        selectedOption.style.transform = 'translateX(8px)';
        
        // Animate the selection
        this.animatePrioritySelection(document.querySelector(`#priority-${selectedPriority}`));
    }

    showLoadingOverlay() {
        const overlay = document.getElementById('loading-overlay');
        overlay.classList.add('show');
        
        // Animate loading text
        const loadingText = overlay.querySelector('.animated-loading-text');
        if (loadingText) {
            this.typewriterEffect(loadingText, 'Loading your premium experience...');
        }
    }

    hideLoadingOverlay() {
        const overlay = document.getElementById('loading-overlay');
        overlay.classList.remove('show');
    }

    typewriterEffect(element, text) {
        element.textContent = '';
        let i = 0;
        
        const typeInterval = setInterval(() => {
            element.textContent += text.charAt(i);
            i++;
            
            if (i > text.length) {
                clearInterval(typeInterval);
            }
        }, 50);
    }

    setupTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = this.currentTheme === 'dark' ? '☀️' : '🌙';
        }
        
        // Animate theme transition
        if (!this.reducedMotion) {
            document.body.style.transition = `all ${0.3 / this.animationSpeed}s ease`;
            setTimeout(() => {
                document.body.style.transition = '';
            }, 300);
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setupTheme();
        localStorage.setItem('tiro-theme', this.currentTheme);
        
        // Show theme change notification
        this.showNotification(`Switched to ${this.currentTheme} theme! ${this.currentTheme === 'dark' ? '🌙' : '☀️'}`, 'info');
        
        // Add sparkle effect
        this.createThemeSparkles();
    }

    createThemeSparkles() {
        if (this.reducedMotion) return;
        
        const themeBtn = document.querySelector('.theme-toggle');
        const rect = themeBtn.getBoundingClientRect();
        
        for (let i = 0; i < 6; i++) {
            const sparkle = document.createElement('div');
            sparkle.textContent = '✨';
            sparkle.style.cssText = `
                position: fixed;
                left: ${rect.left + rect.width / 2}px;
                top: ${rect.top + rect.height / 2}px;
                font-size: 12px;
                pointer-events: none;
                z-index: 3000;
                animation: sparkleExplode ${1 / this.animationSpeed}s ease-out;
                animation-delay: ${i * 0.1 / this.animationSpeed}s;
            `;
            
            document.body.appendChild(sparkle);
            
            setTimeout(() => {
                sparkle.remove();
            }, 1000);
        }
    }

    addTask() {
        const taskName = document.getElementById('task-name').value.trim();
        const priority = document.querySelector('input[name="priority"]:checked').value;
        const dueDate = document.getElementById('due-date').value;

        if (!taskName) {
            this.showNotification('Please enter a task name', 'error');
            this.shakeElement(document.getElementById('task-name'));
            return;
        }

        // Enhanced loading state with particles
        const addBtn = document.querySelector('.premium-cta');
        const originalContent = addBtn.innerHTML;
        
        addBtn.innerHTML = `
            <div class="loading-spinner-small"></div>
            <span>Creating...</span>
        `;
        addBtn.disabled = true;
        addBtn.style.transform = 'scale(0.95)';

        // Create task creation particles
        this.createTaskParticles(addBtn);

        setTimeout(() => {
            const task = {
                id: this.taskIdCounter++,
                name: taskName,
                priority: priority,
                dueDate: dueDate,
                completed: false,
                createdAt: new Date().toISOString()
            };

            this.tasks.push(task);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.clearForm();
            
            // Enhanced success feedback
            this.showNotification(`Task "${taskName}" created successfully! ✨`, 'success');
            this.celebrateTaskCreation();
            
            // Restore button with animation
            addBtn.innerHTML = originalContent;
            addBtn.disabled = false;
            addBtn.style.transform = '';
            
            // Focus back to input with animation
            setTimeout(() => {
                const taskInput = document.getElementById('task-name');
                taskInput.focus();
                this.pulseElement(taskInput);
            }, 100);
        }, 800);
    }

    createTaskParticles(element) {
        if (this.reducedMotion) return;
        
        const rect = element.getBoundingClientRect();
        const colors = ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981'];
        
        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                left: ${rect.left + rect.width / 2}px;
                top: ${rect.top + rect.height / 2}px;
                width: 4px;
                height: 4px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                border-radius: 50%;
                pointer-events: none;
                z-index: 3000;
                animation: taskParticleExplode ${1.2 / this.animationSpeed}s ease-out;
                animation-delay: ${i * 0.05 / this.animationSpeed}s;
            `;
            
            document.body.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 1200);
        }
    }

    celebrateTaskCreation() {
        if (this.reducedMotion) return;
        
        // Update stats with celebration animation
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach((card, index) => {
            setTimeout(() => {
                this.pulseElement(card);
                
                // Add temporary glow
                const glow = document.createElement('div');
                glow.style.cssText = `
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
                    opacity: 0.1;
                    border-radius: inherit;
                    pointer-events: none;
                    animation: celebrationGlow ${0.8 / this.animationSpeed}s ease-out;
                `;
                
                card.style.position = 'relative';
                card.appendChild(glow);
                
                setTimeout(() => {
                    glow.remove();
                }, 800);
            }, index * 100);
        });
    }

    addQuickTask(taskName) {
        const task = {
            id: this.taskIdCounter++,
            name: taskName,
            priority: 'medium',
            dueDate: '',
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.showNotification(`Quick task "${taskName}" added! 🚀`, 'success');
        
        // Animate the quick button
        const quickButtons = document.querySelectorAll('.enhanced-quick-btn');
        quickButtons.forEach(btn => {
            if (btn.textContent.includes(taskName.split(' ')[0])) {
                this.pulseElement(btn);
            }
        });
    }

    sortTasks() {
        const orders = ['priority', 'date', 'alphabetical'];
        const currentIndex = orders.indexOf(this.sortOrder);
        this.sortOrder = orders[(currentIndex + 1) % orders.length];
        
        // Animate sort button
        const sortBtn = document.querySelector('.sort-icon').parentElement;
        this.pulseElement(sortBtn);
        
        this.renderTasks();
        this.showNotification(`Sorted by ${this.sortOrder} 📊`, 'info');
    }

    clearCompleted() {
        const completedCount = this.tasks.filter(task => task.completed).length;
        
        if (completedCount === 0) {
            this.showNotification('No completed tasks to clear', 'info');
            return;
        }
        
        this.tasks = this.tasks.filter(task => !task.completed);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        
        this.showNotification(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}! 🧹`, 'success');
    }

    removeTask(taskId) {
        this.taskToRemove = taskId;
        this.showRemoveModal();
    }

    removeTaskConfirmed() {
        if (this.taskToRemove) {
            const task = this.tasks.find(t => t.id === this.taskToRemove);
            const taskName = task ? task.name : 'Task';
            
            this.tasks = this.tasks.filter(task => task.id !== this.taskToRemove);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.closeRemoveModal();
            this.showNotification(`"${taskName}" removed successfully`, 'info');
            this.taskToRemove = null;
        }
    }

    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            
            const action = task.completed ? 'completed' : 'reopened';
            const emoji = task.completed ? '🎉' : '🔄';
            this.showNotification(`Task ${action}! ${emoji}`, 'success');
            
            if (task.completed) {
                this.celebrateTaskCompletion(taskId);
            }
        }
    }

    celebrateTaskCompletion(taskId) {
        if (this.reducedMotion) return;
        
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (!taskElement) return;
        
        // Create celebration particles
        const rect = taskElement.getBoundingClientRect();
        const colors = ['#10B981', '#F59E0B', '#3B82F6', '#8B5CF6'];
        
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.textContent = ['🎉', '✨', '🌟', '💫'][Math.floor(Math.random() * 4)];
            particle.style.cssText = `
                position: fixed;
                left: ${rect.left + Math.random() * rect.width}px;
                top: ${rect.top + Math.random() * rect.height}px;
                font-size: 16px;
                pointer-events: none;
                z-index: 2000;
                animation: completionCelebration ${1.5 / this.animationSpeed}s ease-out;
                animation-delay: ${i * 0.1 / this.animationSpeed}s;
            `;
            
            document.body.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 1500);
        }
    }

    showTaskDetails(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const modal = document.getElementById('task-details-modal');
        const content = document.getElementById('modal-content');
        
        const formatDate = (dateStr) => {
            if (!dateStr) return 'Not set';
            return new Date(dateStr).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        };

        const priorityEmoji = {
            high: '🔴',
            medium: '🟡',
            low: '🟢'
        };

        const taskAge = Math.floor((new Date() - new Date(task.createdAt)) / (1000 * 60 * 60 * 24));

        content.innerHTML = `
            <div class="task-detail-item">
                <strong>Task Name:</strong>
                <span>${task.name}</span>
            </div>
            <div class="task-detail-item">
                <strong>Priority:</strong>
                <span>${priorityEmoji[task.priority]} ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
            </div>
            <div class="task-detail-item">
                <strong>Due Date:</strong>
                <span>${formatDate(task.dueDate)}</span>
            </div>
            <div class="task-detail-item">
                <strong>Status:</strong>
                <span class="${task.completed ? 'completed' : 'pending'}">${task.completed ? '✅ Completed' : '⏳ Pending'}</span>
            </div>
            <div class="task-detail-item">
                <strong>Created:</strong>
                <span>${formatDate(task.createdAt)} ${taskAge > 0 ? `(${taskAge} day${taskAge > 1 ? 's' : ''} ago)` : ''}</span>
            </div>
            <div class="task-detail-item">
                <strong>Progress:</strong>
                <span>${task.completed ? '100%' : '0%'}</span>
            </div>
        `;

        this.showModal(modal);
    }

    renderTasks() {
        const tasksList = document.getElementById('tasks');
        const activeCount = document.getElementById('active-count');
        
        // Update active count
        const activeTasks = this.tasks.filter(task => !task.completed).length;
        if (activeCount) {
            this.animateCounter(activeCount, activeTasks);
        }
        
        // Clear existing tasks with animation
        const existingTasks = tasksList.querySelectorAll('.task-item');
        existingTasks.forEach((task, index) => {
            setTimeout(() => {
                task.style.animation = `slideOut ${0.3 / this.animationSpeed}s ease-in`;
                setTimeout(() => {
                    task.remove();
                }, 300);
            }, index * 50);
        });

        // Wait for exit animations to complete
        setTimeout(() => {
            if (this.tasks.length === 0) {
                tasksList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">📝</div>
                        <h3>No tasks yet</h3>
                        <p>Create your first task to begin your productive journey!</p>
                    </div>
                `;
                return;
            }

            // Enhanced sorting logic
            const sortedTasks = [...this.tasks].sort((a, b) => {
                // Always show incomplete tasks first
                if (a.completed !== b.completed) {
                    return a.completed ? 1 : -1;
                }
                
                // Apply selected sort order
                switch (this.sortOrder) {
                    case 'priority':
                        const priorityOrder = { high: 3, medium: 2, low: 1 };
                        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                            return priorityOrder[b.priority] - priorityOrder[a.priority];
                        }
                        break;
                        
                    case 'date':
                        if (a.dueDate && b.dueDate) {
                            return new Date(a.dueDate) - new Date(b.dueDate);
                        }
                        if (a.dueDate && !b.dueDate) return -1;
                        if (!a.dueDate && b.dueDate) return 1;
                        break;
                        
                    case 'alphabetical':
                        return a.name.localeCompare(b.name);
                }
                
                // Secondary sort by creation date
                return new Date(b.createdAt) - new Date(a.createdAt);
            });

            // Render tasks with enhanced staggered animation
            sortedTasks.forEach((task, index) => {
                setTimeout(() => {
                    const taskElement = this.createTaskElement(task);
                    taskElement.style.animationDelay = `${(index * 0.1) / this.animationSpeed}s`;
                    tasksList.appendChild(taskElement);
                    
                    // Observe task for scroll animations
                    if (this.intersectionObserver) {
                        this.intersectionObserver.observe(taskElement);
                    }
                }, index * 100);
            });
        }, existingTasks.length * 50 + 300);
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item priority-${task.priority} ${task.completed ? 'completed' : ''} magnetic-btn`;
        li.draggable = true;
        li.dataset.taskId = task.id;

        const formatDate = (dateStr) => {
            if (!dateStr) return '';
            const date = new Date(dateStr);
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            let dateLabel = date.toLocaleDateString();
            let dateClass = 'task-date';
            
            // Enhanced date formatting
            if (date.toDateString() === today.toDateString()) {
                dateLabel = '📅 Today';
                dateClass += ' today';
            } else if (date.toDateString() === tomorrow.toDateString()) {
                dateLabel = '📅 Tomorrow';
                dateClass += ' tomorrow';
            } else if (date < today && !task.completed) {
                dateClass += ' overdue';
                dateLabel = '⚠️ Overdue';
            }
            
            return `<span class="${dateClass}">${dateLabel}</span>`;
        };

        const priorityLabels = {
            high: 'URGENT',
            medium: 'IMPORTANT', 
            low: 'NORMAL'
        };

        const priorityEmojis = {
            high: '🔥',
            medium: '⚡', 
            low: '💚'
        };

        // Calculate task age
        const createdDate = new Date(task.createdAt);
        const daysSinceCreated = Math.floor((new Date() - createdDate) / (1000 * 60 * 60 * 24));
        
        li.innerHTML = `
            <div class="task-content">
                <div class="task-header">
                    <div class="task-name">${task.name}</div>
                    <div class="task-priority">
                        ${priorityEmojis[task.priority]} ${priorityLabels[task.priority]}
                    </div>
                </div>
                <div class="task-meta">
                    <div class="task-info">
                        ${formatDate(task.dueDate)}
                        ${daysSinceCreated > 0 ? `<span class="task-age">${daysSinceCreated}d ago</span>` : ''}
                    </div>
                    <div class="task-actions">
                        <button class="task-btn btn-complete magnetic-btn" onclick="taskManager.toggleTaskCompletion(${task.id})" title="${task.completed ? 'Mark as pending' : 'Mark as completed'}">
                            ${task.completed ? '🔄' : '✅'}
                        </button>
                        <button class="task-btn btn-details magnetic-btn" onclick="taskManager.showTaskDetails(${task.id})" title="View details">
                            📋
                        </button>
                        <button class="task-btn btn-remove magnetic-btn" onclick="taskManager.removeTask(${task.id})" title="Remove task">
                            🗑️
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Enhanced drag event listeners
        li.addEventListener('dragstart', (e) => {
            li.classList.add('dragging');
            e.dataTransfer.setData('text/plain', task.id);
            e.dataTransfer.effectAllowed = 'move';
        });

        li.addEventListener('dragend', () => {
            li.classList.remove('dragging');
        });

        // Add hover effects with enhanced animations
        li.addEventListener('mouseenter', () => {
            if (!this.reducedMotion) {
                li.style.setProperty('--priority-glow', `var(--priority-${task.priority}-glow)`);
                this.createHoverParticles(li);
            }
        });

        li.addEventListener('mouseleave', () => {
            li.style.transform = '';
        });

        return li;
    }

    createHoverParticles(element) {
        if (this.reducedMotion) return;
        
        const rect = element.getBoundingClientRect();
        const particle = document.createElement('div');
        
        particle.style.cssText = `
            position: fixed;
            left: ${rect.left + Math.random() * rect.width}px;
            top: ${rect.top + Math.random() * rect.height}px;
            width: 3px;
            height: 3px;
            background: var(--primary-color);
            border-radius: 50%;
            pointer-events: none;
            z-index: 1000;
            animation: hoverParticle ${0.8 / this.animationSpeed}s ease-out;
        `;
        
        document.body.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 800);
    }

    updateStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
        
        // Animate counter updates with enhanced effects
        this.animateCounter('total-tasks', totalTasks);
        this.animateCounter('completed-tasks', completedTasks);
        this.animateCounter('header-total', totalTasks);
        this.animateCounter('header-completed', completedTasks);
        
        // Update completion percentage
        const completionPercentage = document.getElementById('completion-percentage');
        if (completionPercentage) {
            completionPercentage.textContent = `${Math.round(completionRate)}%`;
        }
        
        // Update progress bar with enhanced animation
        const progressBar = document.getElementById('progress-bar');
        if (progressBar) {
            setTimeout(() => {
                progressBar.style.width = `${completionRate}%`;
                
                // Add shimmer effect
                if (completionRate > 0 && !this.reducedMotion) {
                    progressBar.style.background = `
                        linear-gradient(90deg, var(--primary-color), var(--accent-color)),
                        linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)
                    `;
                    progressBar.style.backgroundSize = '100% 100%, 50px 100%';
                    progressBar.style.animation = `progressShimmer ${2 / this.animationSpeed}s ease-in-out infinite`;
                }
            }, 300);
        }
        
        // Update circular progress with enhanced animation
        const completionCircle = document.getElementById('completion-circle');
        if (completionCircle) {
            const circumference = 100;
            const offset = circumference - (completionRate / 100) * circumference;
            completionCircle.style.strokeDasharray = `${completionRate}, 100`;
            
            // Add pulsing effect when completed
            if (completionRate === 100 && !this.reducedMotion) {
                completionCircle.style.animation = `completionPulse ${1 / this.animationSpeed}s ease-in-out infinite`;
            } else {
                completionCircle.style.animation = '';
            }
        }
    }

    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const startValue = parseInt(element.textContent) || 0;
        const duration = 800 / this.animationSpeed;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Enhanced easing function
            const easeOut = 1 - Math.pow(1 - progress, 4);
            const currentValue = Math.round(startValue + (targetValue - startValue) * easeOut);
            
            element.textContent = currentValue;
            
            // Add scaling effect during animation
            if (!this.reducedMotion) {
                const scale = 1 + Math.sin(progress * Math.PI) * 0.1;
                element.style.transform = `scale(${scale})`;
            }
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else if (!this.reducedMotion) {
                element.style.transform = '';
            }
        };
        
        requestAnimationFrame(animate);
    }

    clearForm() {
        document.getElementById('task-name').value = '';
        document.querySelector('input[name="priority"][value="low"]').checked = true;
        document.getElementById('due-date').value = '';
        
        // Reset priority UI
        this.updatePriorityUI();
        
        // Focus with animation
        const taskInput = document.getElementById('task-name');
        setTimeout(() => {
            taskInput.focus();
            this.pulseElement(taskInput);
        }, 100);
    }

    startTipRotation() {
        const tipElement = document.getElementById('dynamic-tip');
        if (!tipElement) return;
        
        const rotateTip = () => {
            this.currentTipIndex = (this.currentTipIndex + 1) % this.tips.length;
            
            if (!this.reducedMotion) {
                tipElement.style.opacity = '0';
                tipElement.style.transform = 'translateY(10px)';
                
                setTimeout(() => {
                    tipElement.textContent = this.tips[this.currentTipIndex];
                    tipElement.style.opacity = '1';
                    tipElement.style.transform = 'translateY(0)';
                }, 300);
            } else {
                tipElement.textContent = this.tips[this.currentTipIndex];
            }
        };
        
        // Initial tip
        tipElement.textContent = this.tips[this.currentTipIndex];
        
        // Rotate tips every 10 seconds
        setInterval(rotateTip, 10000);
    }

    // Modal Functions
    showModal(modal) {
        modal.classList.add('show');
        modal.style.display = 'flex';
        
        // Add show animation
        const content = modal.querySelector('.modal-content');
        if (content && !this.reducedMotion) {
            content.style.transform = 'translateY(-20px) scale(0.95)';
            content.style.opacity = '0';
            
            setTimeout(() => {
                content.style.transition = `all ${0.3 / this.animationSpeed}s cubic-bezier(0.34, 1.56, 0.64, 1)`;
                content.style.transform = 'translateY(0) scale(1)';
                content.style.opacity = '1';
            }, 50);
        }
    }

    closeModal() {
        const modal = document.getElementById('task-details-modal');
        this.hideModal(modal);
    }

    showRemoveModal() {
        const modal = document.getElementById('remove-task-modal');
        this.showModal(modal);
    }

    closeRemoveModal() {
        const modal = document.getElementById('remove-task-modal');
        this.hideModal(modal);
        this.taskToRemove = null;
    }

    hideModal(modal) {
        const content = modal.querySelector('.modal-content');
        
        if (content && !this.reducedMotion) {
            content.style.transition = `all ${0.2 / this.animationSpeed}s ease`;
            content.style.transform = 'translateY(-10px) scale(0.98)';
            content.style.opacity = '0';
            
            setTimeout(() => {
                modal.classList.remove('show');
                modal.style.display = 'none';
                content.style.transform = '';
                content.style.opacity = '';
                content.style.transition = '';
            }, 200);
        } else {
            modal.classList.remove('show');
            modal.style.display = 'none';
        }
    }

    closeAllModals() {
        const modals = document.querySelectorAll('.modal.show');
        modals.forEach(modal => {
            this.hideModal(modal);
        });
        this.taskToRemove = null;
    }

    // Settings Functions
    openSettings() {
        const modal = document.getElementById('settings-modal');
        this.showModal(modal);
    }

    closeSettings() {
        const modal = document.getElementById('settings-modal');
        this.hideModal(modal);
    }

    // Utility Functions
    focusTaskInput() {
        const taskInput = document.getElementById('task-name');
        taskInput.focus();
        this.pulseElement(taskInput);
        
        // Show floating notification
        this.showNotification('Ready to create a new task! ✨', 'info');
    }

    toggleQuickActions() {
        const quickActions = document.getElementById('quick-actions');
        const toggleBtn = document.querySelector('.quick-actions-toggle .toggle-btn');
        
        this.quickActionsVisible = !this.quickActionsVisible;
        
        if (this.quickActionsVisible) {
            quickActions.style.display = 'block';
            toggleBtn.innerHTML = '<span class="toggle-icon">🎯</span>';
            
            if (!this.reducedMotion) {
                quickActions.style.opacity = '0';
                quickActions.style.transform = 'translateY(-20px)';
                
                setTimeout(() => {
                    quickActions.style.transition = `all ${0.3 / this.animationSpeed}s ease`;
                    quickActions.style.opacity = '1';
                    quickActions.style.transform = 'translateY(0)';
                }, 50);
            }
        } else {
            if (!this.reducedMotion) {
                quickActions.style.transition = `all ${0.3 / this.animationSpeed}s ease`;
                quickActions.style.opacity = '0';
                quickActions.style.transform = 'translateY(-20px)';
                
                setTimeout(() => {
                    quickActions.style.display = 'none';
                }, 300);
            } else {
                quickActions.style.display = 'none';
            }
            
            toggleBtn.innerHTML = '<span class="toggle-icon">➕</span>';
        }
    }

    showKeyboardShortcuts() {
        const shortcuts = [
            '⌘/Ctrl + N - New Task',
            '⌘/Ctrl + T - Toggle Theme', 
            '⌘/Ctrl + S - Sort Tasks',
            '⌘/Ctrl + , - Settings',
            'Esc - Close Modals',
            '? - Show Shortcuts'
        ];
        
        const shortcutText = shortcuts.join('\n');
        this.showNotification(`Keyboard Shortcuts:\n${shortcutText}`, 'info');
    }

    handleResize() {
        // Reinitialize responsive elements
        if (window.innerWidth <= 768) {
            this.hideCursor();
        } else {
            this.setupCursor();
        }
        
        // Update magnetic elements
        this.setupMagneticElements();
    }

    handleVisibilityChange() {
        if (document.hidden) {
            // Pause animations when tab is not visible
            if (this.reducedMotion) return;
            
            document.querySelectorAll('*').forEach(el => {
                el.style.animationPlayState = 'paused';
            });
        } else {
            // Resume animations
            document.querySelectorAll('*').forEach(el => {
                el.style.animationPlayState = 'running';
            });
        }
    }

    // Enhanced notification system
    showNotification(message, type = 'info') {
        const notification = this.createNotificationElement(message, type);
        const container = document.getElementById('notification-container');
        
        if (!container) {
            // Fallback to body if container doesn't exist
            document.body.appendChild(notification);
        } else {
            container.appendChild(notification);
        }

        // Animate in
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Auto remove
        setTimeout(() => {
            this.removeNotification(notification);
        }, type === 'error' ? 5000 : 3000);
    }

    createNotificationElement(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const isMultiline = message.includes('\n');
        const content = isMultiline ? 
            message.split('\n').map(line => `<div>${line}</div>`).join('') : 
            message;
        
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getNotificationIcon(type)}</span>
                <div class="notification-message">${content}</div>
                <button class="notification-close" onclick="taskManager.removeNotification(this.closest('.notification'))">&times;</button>
            </div>
        `;

        // Add click to dismiss
        notification.addEventListener('click', () => {
            this.removeNotification(notification);
        });

        return notification;
    }

    removeNotification(notification) {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    getNotificationIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️'
        };
        return icons[type] || 'ℹ️';
    }

    // Enhanced ripple effects
    addRippleEffects() {
        const buttons = document.querySelectorAll('.premium-btn, .premium-cta, .task-btn, .enhanced-quick-btn');
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.createRipple(e, button);
            });
        });
    }

    createRipple(event, element) {
        const rippleContainer = element.querySelector('.btn-ripple') || element;

        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        const rippleElement = document.createElement('div');
        rippleElement.style.cssText = `
            position: absolute;
            top: ${y}px;
            left: ${x}px;
            width: ${size}px;
            height: ${size}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple ${0.6 / this.animationSpeed}s ease-out;
            pointer-events: none;
            z-index: 2;
        `;

        rippleContainer.appendChild(rippleElement);

        setTimeout(() => {
            rippleElement.remove();
        }, 600);
    }

    // Data persistence
    saveTasks() {
        localStorage.setItem('tiro-tasks', JSON.stringify(this.tasks));
        localStorage.setItem('tiro-counter', this.taskIdCounter.toString());
    }

    loadTasks() {
        const savedTasks = localStorage.getItem('tiro-tasks');
        const savedCounter = localStorage.getItem('tiro-counter');
        
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }
        
        if (savedCounter) {
            this.taskIdCounter = parseInt(savedCounter);
        }
    }
}

// Drag and Drop Functions Enhanced
function allowDrop(event) {
    event.preventDefault();
    const taskList = document.getElementById('task-list');
    taskList.classList.add('drag-over');
}

function drop(event) {
    event.preventDefault();
    const taskList = document.getElementById('task-list');
    taskList.classList.remove('drag-over');
    
    const taskId = parseInt(event.dataTransfer.getData('text/plain'));
    console.log('Task dropped:', taskId);
    
    // Create drop success effect
    if (taskManager && !taskManager.reducedMotion) {
        taskManager.createDropEffect(event);
    }
}

// Global function wrappers for onclick handlers
function addTask() {
    taskManager.addTask();
}

function addQuickTask(taskName) {
    taskManager.addQuickTask(taskName);
}

function sortTasks() {
    taskManager.sortTasks();
}

function clearCompleted() {
    taskManager.clearCompleted();
}

function toggleTheme() {
    taskManager.toggleTheme();
}

function closeModal() {
    taskManager.closeModal();
}

function closeRemoveModal() {
    taskManager.closeRemoveModal();
}

function removeTaskConfirmed() {
    taskManager.removeTaskConfirmed();
}

function openSettings() {
    taskManager.openSettings();
}

function closeSettings() {
    taskManager.closeSettings();
}

function focusTaskInput() {
    taskManager.focusTaskInput();
}

function toggleQuickActions() {
    taskManager.toggleQuickActions();
}

// Initialize the enhanced app
let taskManager;

document.addEventListener('DOMContentLoaded', () => {
    taskManager = new EnhancedTaskManager();
});

// Enhanced CSS animations injected via JavaScript
const enhancedAnimationsCSS = `
/* Additional enhanced animations */
@keyframes elementPulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
}

@keyframes miniNotificationSlide {
    0% { opacity: 0; transform: translateY(10px) scale(0.9); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes sparkleExplode {
    0% { transform: scale(0) rotate(0deg); opacity: 1; }
    100% { transform: scale(1.5) rotate(180deg) translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px); opacity: 0; }
}

@keyframes taskParticleExplode {
    0% { transform: scale(0) translate(0, 0); opacity: 1; }
    100% { transform: scale(1) translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px); opacity: 0; }
}

@keyframes celebrationGlow {
    0%, 100% { opacity: 0; }
    50% { opacity: 0.2; }
}

@keyframes completionCelebration {
    0% { transform: scale(0) translateY(0); opacity: 1; }
    50% { transform: scale(1.2) translateY(-20px); opacity: 0.8; }
    100% { transform: scale(0.5) translateY(-40px); opacity: 0; }
}

@keyframes progressShimmer {
    0% { background-position: -50px 0, 0 0; }
    100% { background-position: calc(100% + 50px) 0, 0 0; }
}

@keyframes completionPulse {
    0%, 100% { stroke-width: 3; }
    50% { stroke-width: 5; }
}

@keyframes slideOut {
    0% { opacity: 1; transform: translateX(0) scale(1); }
    100% { opacity: 0; transform: translateX(-30px) scale(0.9); }
}

@keyframes hoverParticle {
    0% { opacity: 0; transform: scale(0) translateY(0); }
    50% { opacity: 1; transform: scale(1) translateY(-10px); }
    100% { opacity: 0; transform: scale(0.5) translateY(-20px); }
}

/* Notification animations */
.notification {
    transform: translateX(400px) scale(0.9);
    opacity: 0;
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    pointer-events: auto;
    cursor: pointer;
    position: relative;
    margin-bottom: 1rem;
    background: var(--glass-bg);
    backdrop-filter: blur(var(--premium-blur));
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-xl);
    padding: var(--spacing-lg);
    box-shadow: var(--shadow-xl);
    max-width: 400px;
    min-width: 300px;
}

.notification.show {
    transform: translateX(0) scale(1);
    opacity: 1;
}

.notification-content {
    display: flex;
    align-items: flex-start;
    gap: var(--spacing-md);
}

.notification-icon {
    font-size: var(--text-xl);
    flex-shrink: 0;
    margin-top: 2px;
}

.notification-message {
    color: var(--text-primary);
    font-weight: 600;
    font-size: var(--text-base);
    line-height: 1.4;
    flex: 1;
}

.notification-close {
    background: none;
    border: none;
    color: var(--text-tertiary);
    font-size: var(--text-xl);
    cursor: pointer;
    padding: 0;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: all 0.2s ease;
    flex-shrink: 0;
}

.notification-close:hover {
    background: rgba(255, 255, 255, 0.1);
    color: var(--text-primary);
}

.notification-success {
    border-left: 4px solid var(--success-color);
    background: linear-gradient(135deg, var(--glass-bg), rgba(16, 185, 129, 0.05));
}

.notification-error {
    border-left: 4px solid var(--error-color);
    background: linear-gradient(135deg, var(--glass-bg), rgba(239, 68, 68, 0.05));
}

.notification-info {
    border-left: 4px solid var(--info-color);
    background: linear-gradient(135deg, var(--glass-bg), rgba(59, 130, 246, 0.05));
}

.notification-warning {
    border-left: 4px solid var(--warning-color);
    background: linear-gradient(135deg, var(--glass-bg), rgba(245, 158, 11, 0.05));
}

/* Mobile optimizations */
@media (max-width: 768px) {
    .notification {
        margin: 0 0 var(--spacing-md) 0;
        max-width: none;
        min-width: 0;
    }
    
    .notification-container {
        left: var(--spacing-md);
        right: var(--spacing-md);
        max-width: none;
    }
}
`;

// Inject enhanced animations CSS
const enhancedStyleSheet = document.createElement('style');
enhancedStyleSheet.textContent = enhancedAnimationsCSS;
document.head.appendChild(enhancedStyleSheet);

// Add utility methods to taskManager after initialization
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (taskManager) {
            taskManager.createDropEffect = function(event) {
                if (this.reducedMotion) return;
                
                const colors = ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981'];
                
                for (let i = 0; i < 6; i++) {
                    const particle = document.createElement('div');
                    particle.style.cssText = `
                        position: fixed;
                        left: ${event.clientX}px;
                        top: ${event.clientY}px;
                        width: 6px;
                        height: 6px;
                        background: ${colors[Math.floor(Math.random() * colors.length)]};
                        border-radius: 50%;
                        pointer-events: none;
                        z-index: 2000;
                        animation: dropParticle ${1 / this.animationSpeed}s ease-out;
                        animation-delay: ${i * 0.1 / this.animationSpeed}s;
                    `;
                    
                    document.body.appendChild(particle);
                    
                    setTimeout(() => {
                        particle.remove();
                    }, 1000);
                }
            };
        }
    }, 100);
});

// Add drop particle animation
const dropParticleCSS = `
@keyframes dropParticle {
    0% { 
        transform: scale(0) translate(0, 0); 
        opacity: 1; 
    }
    100% { 
        transform: scale(1) translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px); 
        opacity: 0; 
    }
}
`;

const dropStyleSheet = document.createElement('style');
dropStyleSheet.textContent = dropParticleCSS;
document.head.appendChild(dropStyleSheet);