document.addEventListener('DOMContentLoaded', () => {
    // ── STATE ──────────────────────────────────────────────────
    let state = {
        theme: 'dark',
        courses: [],
        major: '',
        credits: 18,
        term: 'Fall',
        isFetching: false   // prevents double-send
    };

    // ── ELEMENTS ──────────────────────────────────────────────
    const themeToggle       = document.getElementById('themeToggle');
    const courseTagInput    = document.getElementById('courseTagInput');
    const tagsContainer     = document.getElementById('tagsContainer');
    const majorSelect       = document.getElementById('majorSelect');
    const maxCreditsInput   = document.getElementById('maxCredits');
    const creditsMinus      = document.getElementById('creditsMinus');
    const creditsPlus       = document.getElementById('creditsPlus');
    const termToggle        = document.getElementById('termToggle');
    const applyProfileBtn   = document.getElementById('applyProfile');
    const chatInput         = document.getElementById('chatInput');
    const sendBtn           = document.getElementById('sendBtn');
    const messagesList      = document.getElementById('messagesList');
    const welcomeSplash     = document.getElementById('welcomeSplash');
    const sidebar           = document.getElementById('sidebar');
    const sidebarToggle     = document.getElementById('sidebarToggle');
    const sidebarOverlay    = document.getElementById('sidebarOverlay');

    // Profile summary elements
    const summaryCoursesCount = document.getElementById('summaryCoursesCount');
    const summaryMajor        = document.getElementById('summaryMajor');
    const summaryCredits      = document.getElementById('summaryCredits');
    const summaryTerm         = document.getElementById('summaryTerm');

    // ── THEME ──────────────────────────────────────────────────
    themeToggle.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem('theme', state.theme);
    });

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        state.theme = savedTheme;
        document.documentElement.setAttribute('data-theme', state.theme);
    }

    // ── TAG INPUT ──────────────────────────────────────────────
    function renderTags() {
        tagsContainer.innerHTML = '';
        state.courses.forEach((course, index) => {
            const tag = document.createElement('div');
            tag.className = 'tag-chip';
            tag.innerHTML = `
                ${course}
                <i class="fa-solid fa-xmark tag-remove" data-index="${index}"></i>
            `;
            tagsContainer.appendChild(tag);
        });
        summaryCoursesCount.textContent = state.courses.length;
    }

    courseTagInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const value = courseTagInput.value.trim().toUpperCase();
            if (value && !state.courses.includes(value)) {
                state.courses.push(value);
                renderTags();
                courseTagInput.value = '';
            }
        }
    });

    tagsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('tag-remove')) {
            // FIX #3: cast to Number — getAttribute returns string, splice needs integer
            const index = Number(e.target.getAttribute('data-index'));
            state.courses.splice(index, 1);
            renderTags();
        }
    });

    // ── CREDITS ──────────────────────────────────────────────
    function updateCredits(val) {
        state.credits = Math.min(24, Math.max(1, val));
        maxCreditsInput.value = state.credits;
        summaryCredits.textContent = state.credits;
    }

    creditsMinus.addEventListener('click', () => updateCredits(state.credits - 1));
    creditsPlus.addEventListener('click',  () => updateCredits(state.credits + 1));
    maxCreditsInput.addEventListener('change', (e) => updateCredits(parseInt(e.target.value) || 1));

    // ── TERM TOGGLE ──────────────────────────────────────────
    termToggle.addEventListener('click', (e) => {
        const btn = e.target.closest('.term-btn');
        if (!btn) return;
        termToggle.querySelectorAll('.term-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.term = btn.getAttribute('data-term');
        summaryTerm.textContent = state.term;
    });

    // ── MAJOR SELECT ─────────────────────────────────────────
    majorSelect.addEventListener('change', (e) => {
        state.major = e.target.options[e.target.selectedIndex].text;
        summaryMajor.textContent = state.major || '—';
    });

    // ── SIDEBAR INTERACTION ──────────────────────────────────
    applyProfileBtn.addEventListener('click', () => {
        applyProfileBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Applying...';
        setTimeout(() => {
            applyProfileBtn.innerHTML = '<i class="fa-solid fa-check"></i> Applied';
            setTimeout(() => {
                applyProfileBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Apply Profile';
            }, 2000);
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('open');
                sidebarOverlay.classList.remove('active');
            }
        }, 800);
    });

    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        sidebarOverlay.classList.toggle('active');
    });

    sidebarOverlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('active');
    });

    // ── HELPERS ──────────────────────────────────────────────

    function hideSplash() {
        if (welcomeSplash) welcomeSplash.style.display = 'none';
    }

    function scrollToBottom() {
        messagesList.scrollTop = messagesList.scrollHeight;
    }

    // Elapsed timer for loading card
    let _loadingTimerInterval = null;
    let _loadingStartTime     = 0;

    /** FIX #4: Show a "Thinking…" loading card while awaiting backend */
    function showLoadingCard() {
        hideSplash();
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message ai';
        msgDiv.id = 'loadingCard';

        const avatar = document.createElement('div');
        avatar.className = 'msg-avatar';
        avatar.innerHTML = '<i class="fa-solid fa-robot"></i>';

        const card = document.createElement('div');
        card.className = 'response-card loading-card';
        card.innerHTML = `
            <div class="loading-dots">
                <span></span><span></span><span></span>
            </div>
            <p class="loading-label">AI Advice Engine is thinking… <span class="loading-time" id="loadingTimer">0s</span></p>
            <p class="loading-hint">Analyzing with Cloud AI — getting your answer now.</p>
        `;

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(card);
        messagesList.appendChild(msgDiv);
        scrollToBottom();

        // Start elapsed timer
        _loadingStartTime = Date.now();
        _loadingTimerInterval = setInterval(() => {
            const el = document.getElementById('loadingTimer');
            if (el) el.textContent = Math.floor((Date.now() - _loadingStartTime) / 1000) + 's';
        }, 1000);
    }

    function hideLoadingCard() {
        clearInterval(_loadingTimerInterval);
        _loadingTimerInterval = null;
        const card = document.getElementById('loadingCard');
        if (card) card.remove();
    }

    /** Append a plain message bubble (used for user messages) */
    function appendMessage(text, role) {
        hideSplash();
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role}`;

        const avatar = document.createElement('div');
        avatar.className = 'msg-avatar';
        avatar.innerHTML = role === 'ai'
            ? '<i class="fa-solid fa-robot"></i>'
            : '<i class="fa-solid fa-user"></i>';

        const bubble = document.createElement('div');
        bubble.className = 'msg-bubble';
        bubble.textContent = text;

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bubble);
        messagesList.appendChild(msgDiv);
        scrollToBottom();
    }

    /** FIX #6: Unified card renderer — handles both success and error data */
    function appendAICard(data) {
        hideSplash();

        const msgDiv = document.createElement('div');
        msgDiv.className = 'message ai';

        const avatar = document.createElement('div');
        avatar.className = 'msg-avatar';
        avatar.innerHTML = '<i class="fa-solid fa-robot"></i>';

        const card = document.createElement('div');
        card.className = 'response-card';

        const isError = !!data._error;

        const sections = isError
            ? [
                {
                    html: `<h3><i class="fa-solid fa-circle-exclamation"></i> Connection Error</h3>
                           <p>${data._error}</p>`,
                    cls: 'reveal-1 error-section'
                },
                {
                    html: `<h4><i class="fa-solid fa-lightbulb"></i> What to do</h4>
                           <p>Make sure the backend server is running: <code>uvicorn backend.main:app --reload</code></p>`,
                    cls: 'reveal-2'
                }
            ]
            : [
                {
                    html: `<h3><i class="fa-solid fa-star"></i> Answer</h3>
                           <p>${data.answer || 'No answer provided.'}</p>`,
                    cls: 'reveal-1'
                },
                {
                    html: `<h4><i class="fa-solid fa-book-open"></i> Why</h4>
                           <p>${data.why || 'Based on your academic profile and course catalog.'}</p>`,
                    cls: 'reveal-2'
                },
                {
                    html: `<h4><i class="fa-solid fa-link"></i> Sources & Citations</h4>
                           <p>${
                               Array.isArray(data.citations) && data.citations.length
                               ? data.citations.map(c => `<span class="citation-chip">${c}</span>`).join('')
                               : 'General Knowledge'
                           }</p>`,
                    cls: 'reveal-3'
                },
                {
                    html: `<h4><i class="fa-solid fa-triangle-exclamation"></i> Assumptions</h4>
                           <p>${data.assumptions || 'None identified.'}</p>`,
                    cls: 'reveal-4'
                }
            ];

        sections.forEach(sec => {
            const secDiv = document.createElement('div');
            secDiv.className = `card-section ${sec.cls}`;
            secDiv.innerHTML = sec.html;
            card.appendChild(secDiv);
        });

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(card);
        messagesList.appendChild(msgDiv);

        // Auto-scroll during staggered reveal
        const scrollInterval = setInterval(scrollToBottom, 100);
        setTimeout(() => clearInterval(scrollInterval), 2200);
    }

    // ── SEND LOGIC ───────────────────────────────────────────
    /** FIX #4 & #5: Disable controls while fetching, show loader */
    function setFetchingState(isFetching) {
        state.isFetching = isFetching;
        sendBtn.disabled = isFetching;
        chatInput.disabled = isFetching;
        sendBtn.style.opacity = isFetching ? '0.5' : '1';
    }

    async function handleSend() {
        const text = chatInput.value.trim();
        if (!text || state.isFetching) return;

        console.log('Sending question:', text);
        appendMessage(text, 'user');
        
        // 🚀 STEP 3: Clear input immediately after send
        chatInput.value = '';
        chatInput.style.height = 'auto';
        
        setFetchingState(true);
        showLoadingCard();

        const profile = {
            courses: state.courses,
            major: state.major,
            credits: state.credits,
            term: state.term
        };

        try {
            const res = await fetch('http://127.0.0.1:8000/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: text, profile })
            });

            console.log('Response status:', res.status);
            
            // Check if response is valid JSON
            const data = await res.json();
            console.log('Response data:', data);

            hideLoadingCard();
            appendAICard(data);

        } catch (error) {
            console.error('Fetch error:', error);
            hideLoadingCard();
            appendAICard({
                _error: 'Could not reach the AI server. Status: ' + error.message
            });
        } finally {
            // 🚀 STEP 4: Guaranteed reset to allow multiple prompts
            setFetchingState(false);
            
            // 🔥 BONUS: Auto-focus back to input for fast workflow
            setTimeout(() => chatInput.focus(), 500); 
        }
    }

    sendBtn.addEventListener('click', handleSend);

    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    });

    // Auto-resize textarea
    chatInput.addEventListener('input', () => {
        chatInput.style.height = 'auto';
        chatInput.style.height = chatInput.scrollHeight + 'px';
    });

    // Quick prompts
    document.querySelectorAll('.quick-prompt-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            chatInput.value = chip.getAttribute('data-prompt');
            handleSend();
        });
    });

    // FIX #1: Removed stale mock setTimeout — no fake response on load.
    // The welcome splash already guides the user; no mock needed.
});
