(function(){
    gsap.registerPlugin(ScrollTrigger);

    // HERO ENTRANCE
    gsap.from("#hero h1", {
        opacity: 0,
        y: 80,
        duration: 1.5,
        ease: "power4.out"
    });

    gsap.from(".hero-sub", {
        opacity: 0,
        y: 40,
        duration: 1.2,
        delay: 0.4,
        ease: "power3.out"
    });

    // SCROLL ANIMATIONS FOR CONTENT CARDS
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: "top 90%",
                toggleActions: "play none none reverse"
            },
            opacity: 0,
            y: 30,
            duration: 1,
            ease: "power2.out"
        });
    });

    // FLOWCHART ANIMATIONS
    const flowSteps = document.querySelectorAll('.flow-step, .flow-arrow');
    if (flowSteps.length > 0) {
        gsap.from(flowSteps, {
            scrollTrigger: {
                trigger: ".flow-container",
                start: "top 80%",
                toggleActions: "play none none reverse"
            },
            opacity: 0,
            x: -20,
            duration: 0.5,
            stagger: 0.1,
            ease: "power2.out"
        });
    }

    // BACKGROUND BLOB PARALLAX
    gsap.to(".blob-1", {
        scrollTrigger: { scrub: 1.5 },
        y: -150,
        x: 80
    });

    gsap.to(".blob-2", {
        scrollTrigger: { scrub: 1.5 },
        y: 150,
        x: -80
    });

    // TOKENIZATION LAB LOGIC
    const tokenInput = document.getElementById('token-input');
    const tokenOutput = document.getElementById('token-output');

    function getSimulatedTokens(text) {
        if (!text) return [];
        // Simulate LLM sub-word segmentation
        return text.split(/(\s+)/).filter(s => s.trim()).map(word => {
            let hash = 0;
            for (let i = 0; i < word.length; i++) {
                hash = ((hash << 5) - hash) + word.charCodeAt(i);
                hash |= 0;
            }
            return Math.abs(hash % 50000); // Typical vocabulary size
        });
    }

    if (tokenInput && tokenOutput) {
        tokenInput.addEventListener('input', (e) => {
            const tokens = getSimulatedTokens(e.target.value);
            if (tokens.length === 0) {
                tokenOutput.innerHTML = '<span style="color: rgba(255,255,255,0.2);">Tokens will appear here...</span>';
                return;
            }
            
            tokenOutput.innerHTML = tokens.map(t => `<span class="token-badge">${t}</span>`).join('');
        });
    }

    // THEME SWITCHER
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const isDark = body.getAttribute('data-theme') !== 'light';
            body.setAttribute('data-theme', isDark ? 'light' : 'dark');
            themeToggle.innerHTML = isDark 
                ? '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
                : '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
        });
    }

    // === 1. TEMPERATURE PLAYGROUND LOGIC ===
    const tempSlider = document.getElementById('temp-slider');
    const tempVal = document.getElementById('temp-val');
    const tempDesc = document.getElementById('temp-desc');
    const probList = document.getElementById('prob-list');
    const rollBtn = document.getElementById('roll-btn');
    const targetWord = document.getElementById('target-word');

    const tempWordsBaselines = {
        0.0: {
            meal: 95, dish: 4, soup: 1, dinner: 0, masterpiece: 0, concoction: 0, shoe: 0, memory: 0, mess: 0
        },
        0.5: {
            meal: 50, dish: 25, dinner: 15, masterpiece: 8, concoction: 2, soup: 0, shoe: 0, memory: 0, mess: 0
        },
        1.0: {
            masterpiece: 30, concoction: 20, shoe: 15, memory: 15, mess: 20, meal: 0, dish: 0, dinner: 0, soup: 0
        }
    };

    function updateTempPlayground() {
        const val = parseFloat(tempSlider.value);
        tempVal.textContent = val.toFixed(2);

        if (val < 0.33) tempDesc.textContent = "Deterministic & Safe";
        else if (val < 0.66) tempDesc.textContent = "Balanced & Creative";
        else tempDesc.textContent = "Chaotic & Random";

        const interpolated = [];
        let base1, base2, ratio;
        
        if (val <= 0.5) {
            base1 = tempWordsBaselines[0.0];
            base2 = tempWordsBaselines[0.5];
            ratio = val / 0.5;
        } else {
            base1 = tempWordsBaselines[0.5];
            base2 = tempWordsBaselines[1.0];
            ratio = (val - 0.5) / 0.5;
        }

        const allWords = Object.keys(tempWordsBaselines[0.0]);
        allWords.forEach(word => {
            const pct1 = base1[word] || 0;
            const pct2 = base2[word] || 0;
            const pct = pct1 * (1 - ratio) + pct2 * ratio;
            if (pct > 0.5) {
                interpolated.push({ word, pct: Math.round(pct) });
            }
        });

        interpolated.sort((a, b) => b.pct - a.pct);

        probList.innerHTML = interpolated.map(d => `
            <div class="prob-row">
                <span class="prob-word">${d.word}</span>
                <div class="prob-bar-container">
                    <div class="prob-bar" style="width: ${d.pct}%"></div>
                </div>
                <span class="prob-pct">${d.pct}%</span>
            </div>
        `).join('');
    }

    if (tempSlider && probList) {
        tempSlider.addEventListener('input', updateTempPlayground);
        updateTempPlayground();

        rollBtn.addEventListener('click', () => {
            const val = parseFloat(tempSlider.value);
            
            const activeData = [];
            let base1, base2, ratio;
            
            if (val <= 0.5) {
                base1 = tempWordsBaselines[0.0];
                base2 = tempWordsBaselines[0.5];
                ratio = val / 0.5;
            } else {
                base1 = tempWordsBaselines[0.5];
                base2 = tempWordsBaselines[1.0];
                ratio = (val - 0.5) / 0.5;
            }

            const allWords = Object.keys(tempWordsBaselines[0.0]);
            let totalPct = 0;
            allWords.forEach(word => {
                const pct1 = base1[word] || 0;
                const pct2 = base2[word] || 0;
                const pct = pct1 * (1 - ratio) + pct2 * ratio;
                if (pct > 0) {
                    activeData.push({ word, pct });
                    totalPct += pct;
                }
            });

            let rand = Math.random() * totalPct;
            let sum = 0;
            let chosen = activeData[0].word;
            
            for (let i = 0; i < activeData.length; i++) {
                sum += activeData[i].pct;
                if (rand <= sum) {
                    chosen = activeData[i].word;
                    break;
                }
            }

            gsap.to(targetWord, {
                opacity: 0,
                duration: 0.15,
                onComplete: () => {
                    targetWord.textContent = chosen;
                    gsap.to(targetWord, { opacity: 1, duration: 0.25 });
                }
            });
        });
    }

    // === 2. ATTENTION MAPPER LOGIC ===
    const attWords = document.querySelectorAll('.att-word');
    const expTitle = document.querySelector('#attention-explanation .exp-title');
    const expText = document.querySelector('#attention-explanation .exp-text');

    const attentionExplanations = {
        "the1": {
            title: "🔍 Focus: 'The'",
            text: "An article modifying a noun. The model strongly attends to <b>'animal'</b> (95% strength) to bind 'The' directly to its subject, linking grammar."
        },
        "animal": {
            title: "🔍 Focus: 'animal'",
            text: "The model links <b>'animal'</b> to <b>'it'</b> (85% strength) and <b>'tired'</b> (90% strength). This informs the LLM that the animal is the subject of the sentence and the one experiencing fatigue."
        },
        "didnt": {
            title: "🔍 Focus: 'didn't'",
            text: "Negation modifier. The model links <b>'didn't'</b> to the verb <b>'cross'</b> (80% strength) to invert the meaning of the action, understanding that the event did not happen."
        },
        "cross": {
            title: "🔍 Focus: 'cross'",
            text: "The core action. The model links <b>'cross'</b> to its subject <b>'animal'</b> (60% strength) and its direct object <b>'street'</b> (75% strength) to build the complete action relation."
        },
        "the2": {
            title: "🔍 Focus: 'the'",
            text: "Definite article of the destination. Links <b>'the'</b> directly to <b>'street'</b> (95% strength) to contextualize the location."
        },
        "street": {
            title: "🔍 Focus: 'street'",
            text: "The destination noun. The model links <b>'street'</b> to the action <b>'cross'</b> (70% strength) to represent the physical boundary being crossed."
        },
        "because": {
            title: "🔍 Focus: 'because'",
            text: "The logical conjunction. Links the cause <b>'tired'</b> (80% strength) with the blocked action <b>'cross'</b> (65% strength) to establish cause-and-effect reasoning."
        },
        "it": {
            title: "🔍 Focus: 'it'",
            text: "<b>Coreference Resolution</b>. Pronouns are vague, but self-attention links <b>'it'</b> back to <b>'animal'</b> with <b>88% strength</b>. The LLM successfully understands 'it' = 'animal', not 'street'!"
        },
        "was": {
            title: "🔍 Focus: 'was'",
            text: "The linking verb. Links the pronoun subject <b>'it'</b> (75% strength) to the description <b>'tired'</b> (80% strength) to process the state of being."
        },
        "too": {
            title: "🔍 Focus: 'too'",
            text: "An adverb of degree. Links <b>'too'</b> directly to <b>'tired'</b> (95% strength) to emphasize the intensity of the physical state."
        },
        "tired": {
            title: "🔍 Focus: 'tired'",
            text: "The emotional/physical cause. Links <b>'tired'</b> back to the subject <b>'animal'</b> (92% strength) and the pronoun <b>'it'</b> (80% strength) to explain the reason for the blocked crossing."
        }
    };

    const defaultExplanation = {
        title: "💡 What is Self-Attention?",
        text: "In a sentence, words depend on each other. Hover or tap the boxed words above to see exactly how the LLM connects them mathematically to understand who did what!"
    };

    attWords.forEach(word => {
        word.addEventListener('mouseenter', () => {
            if (!word.classList.contains('interactive')) return;
            
            word.classList.add('active');
            const attends = JSON.parse(word.getAttribute('data-attends') || '{}');
            const wordId = word.getAttribute('data-word');

            Object.keys(attends).forEach(targetId => {
                const target = document.querySelector(`.att-word[data-word="${targetId}"]`);
                if (target) {
                    target.classList.add('related');
                    const weight = attends[targetId];
                    target.setAttribute('data-weight', `${weight}%`);
                }
            });

            const exp = attentionExplanations[wordId];
            if (exp) {
                expTitle.innerHTML = exp.title;
                expText.innerHTML = exp.text;
            }
        });

        word.addEventListener('mouseleave', () => {
            word.classList.remove('active');
            attWords.forEach(w => {
                w.classList.remove('related');
                w.removeAttribute('data-weight');
            });

            expTitle.innerHTML = defaultExplanation.title;
            expText.innerHTML = defaultExplanation.text;
        });
    });

    // === 3. PARAMETER SCALE LOGIC ===
    const scaleBtns = document.querySelectorAll('.scale-btn');
    const cardsList = [
        document.getElementById('card-7b'),
        document.getElementById('card-70b'),
        document.getElementById('card-405b')
    ];

    scaleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const index = parseInt(btn.getAttribute('data-index'));
            
            scaleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            cardsList.forEach((card, i) => {
                if (i === index) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            });
        });
    });

    // === 4. GLOSSARY ACCORDION LOGIC ===
    const accHeaders = document.querySelectorAll('.accordion-header');
    accHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const parent = header.parentElement;
            const isActive = parent.classList.contains('active');
            
            // Close all others
            document.querySelectorAll('.accordion-item').forEach(item => {
                item.classList.remove('active');
            });

            if (!isActive) {
                parent.classList.add('active');
            }
        });
    });

    console.log("📘 LLM Technical Documentation — Environment Active");

    // === 5. FLOATING NAVIGATION TRACKER LOGIC ===
    const navDots = document.querySelectorAll('.nav-dot');
    const sections = document.querySelectorAll('.section');

    // Smooth scroll when clicking dots
    navDots.forEach(dot => {
        dot.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = dot.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Intersection Observer to highlight active sections on scroll
    const observerOptions = {
        root: null,
        rootMargin: '-40% 0px -40% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                navDots.forEach(dot => {
                    if (dot.getAttribute('href') === `#${activeId}`) {
                        dot.classList.add('active');
                    } else {
                        dot.classList.remove('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(sec => observer.observe(sec));

    // === 6. MODEL COMPARISON LOGIC ===
    const compTabs = document.querySelectorAll('.comp-tab');
    const compStrength = document.getElementById('comp-strength');
    const compLogicBar = document.getElementById('comp-logic-bar');
    const compLogicVal = document.getElementById('comp-logic-val');
    const compContext = document.getElementById('comp-context');
    const compSpeed = document.getElementById('comp-speed');
    const compCost = document.getElementById('comp-cost');

    const modelSpecs = {
        gpt4o: {
            strength: "Speed & Multimodal Tasks",
            logic: 92,
            context: "128,000 words",
            speed: "Extremely Fast",
            cost: "Cloud API (Closed)"
        },
        claude35: {
            strength: "Coding & Complex Reasoning",
            logic: 96,
            context: "150,000 words",
            speed: "Fast",
            cost: "Cloud API (Closed)"
        },
        gemini15: {
            strength: "Massive Context Analysis",
            logic: 90,
            context: "1,500,000 words (2M Tokens)",
            speed: "Moderate",
            cost: "Cloud API (Closed)"
        },
        llama31: {
            strength: "Open-Weight Customization & Security",
            logic: 88,
            context: "96,000 words",
            speed: "Moderate (Hardware Dependent)",
            cost: "Open-Weight (Free / Self-Host)"
        }
    };

    compTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            compTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const model = tab.getAttribute('data-model');
            const spec = modelSpecs[model];

            if (spec) {
                compStrength.textContent = spec.strength;
                compLogicBar.style.width = `${spec.logic}%`;
                compLogicVal.textContent = `${spec.logic}/100`;
                compContext.textContent = spec.context;
                compSpeed.textContent = spec.speed;
                compCost.textContent = spec.cost;
            }
        });
    });

    // === 7. HALLUCINATION SANDBOX LOGIC ===
    const hallSlider = document.getElementById('hall-slider');
    const hallVal = document.getElementById('hall-val');
    const hallText = document.getElementById('hall-text');
    const hallDesc = document.getElementById('hall-desc');

    const hallucinationSteps = {
        0: {
            text: "The capital of France is Paris, which is famous for the architectural masterpiece known as the Eiffel Tower.",
            desc: "At 0% risk, the model sticks strictly to high-probability tokens. It outputs pure, verified facts."
        },
        10: {
            text: "The capital of France is Paris, which is famous for the architectural masterwork known as the Eiffel Tower.",
            desc: "At 10% risk, the model introduces minor syntactic variance while preserving exact factual integrity."
        },
        20: {
            text: "The capital of France is Paris, which is famous for the historical masterwork known as the Eiffel Tower.",
            desc: "At 20% risk, synonyms are swapped smoothly. The text remains fully correct."
        },
        30: {
            text: "The capital of France is Paris, which is famous for the metallic structure known as the Eiffel Tower.",
            desc: "At 30% risk, descriptive words shift slightly, but the historical foundation is solid."
        },
        40: {
            text: "The capital of France is Paris, which is famous for the metallic skyscraper known as the Eiffel Palace.",
            desc: "At 40% risk, the model starts picking less probable tokens. Factual errors start creeping in (calling the Eiffel Tower a 'Palace')."
        },
        50: {
            text: "The capital of France is Paris, which is famous for the glowing skyscraper known as the Eiffel Palace.",
            desc: "At 50% risk, the model's descriptions start drifting away from physical reality."
        },
        60: {
            text: "The capital of France is Paris, which is famous for the glowing cheese tower known as the Eiffel Palace.",
            desc: "At 60% risk, randomness introduces strange hallucinations. Factual truth is completely compromised."
        },
        70: {
            text: "The capital of France is Paris, which is famous for the glowing cheese tower known as the Eiffel Space Elevator.",
            desc: "At 70% risk, the model confidently hallucinates highly speculative and incorrect features."
        },
        80: {
            text: "The capital of France is Rome, which is famous for the glowing cheese tower known as the Eiffel Space Elevator.",
            desc: "At 80% risk, major core facts are broken. The model confidently claims France's capital is Rome."
        },
        90: {
            text: "The capital of France is Rome, which is famous for the glowing cheese tower known as the Mars Space Elevator.",
            desc: "At 90% risk, multiple contradictory fabrications are combined with total generation confidence."
        },
        100: {
            text: "The capital of France is Mars, which is famous for the glowing cheese wheel known as the Mars Space Elevator.",
            desc: "At 100% risk, logic is totally abandoned. The model generates pure fantasy while presenting it as absolute fact."
        }
    };

    if (hallSlider) {
        hallSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            hallVal.textContent = `${val}%`;

            const roundedVal = Math.round(val / 10) * 10;
            const step = hallucinationSteps[roundedVal];
            if (step) {
                hallText.textContent = step.text;
                hallDesc.textContent = step.desc;

                if (val >= 60) {
                    hallText.style.color = "var(--accent-1)";
                    const amp = (val - 50) * 0.15; // Dynamic shake amplitude based on percentage
                    gsap.killTweensOf(hallText);
                    gsap.fromTo(hallText, 
                        { x: -amp }, 
                        { x: amp, duration: 0.05, repeat: 3, yoyo: true, onComplete: () => { gsap.set(hallText, { x: 0 }); } }
                    );
                } else {
                    hallText.style.color = "var(--text-primary)";
                    gsap.killTweensOf(hallText);
                    gsap.set(hallText, { x: 0 });
                }
            }
        });
    }

})();
