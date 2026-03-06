import { useState, useRef, useEffect, useCallback } from 'react';
import {
    Send, Bot, User, Utensils, Calculator, Apple, Zap, Droplets,
    Plus, X, Target, Flame, TrendingUp, Clock, Sparkles, ChevronDown,
    Award, Coffee, Sun, Moon, Sandwich, Cookie, RotateCcw, Copy, Check,
    Heart, Scale, Activity, PartyPopper
} from 'lucide-react';
import { api } from '../services/api';

/* ─── Markdown Parser ──────────────────────────────────────────── */
function parseMarkdown(text) {
    let html = text
        .replace(/^### (.*$)/gm, '<h3>$1</h3>')
        .replace(/^## (.*$)/gm, '<h2>$1</h2>')
        .replace(/^# (.*$)/gm, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^---$/gm, '<hr/>')
        .replace(/^\d+\.\s+(.*$)/gm, '<li style="list-style:decimal;margin-left:1.5rem">$1</li>')
        .replace(/^[-•]\s+(.*$)/gm, '<li style="list-style:disc;margin-left:1.5rem">$1</li>');

    const lines = html.split('\n');
    let result = [], inTable = false, tableRows = [];
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.startsWith('|') && line.endsWith('|')) {
            if (!inTable) { inTable = true; tableRows = []; }
            if (!/^\|[\s-:|]+\|$/.test(line)) tableRows.push(line);
        } else {
            if (inTable) {
                let t = '<table>';
                tableRows.forEach((row, idx) => {
                    const cells = row.split('|').filter(c => c.trim());
                    const tag = idx === 0 ? 'th' : 'td';
                    t += `<tr>${cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('')}</tr>`;
                });
                result.push(t + '</table>'); inTable = false; tableRows = [];
            }
            result.push(line);
        }
    }
    if (inTable && tableRows.length) {
        let t = '<table>';
        tableRows.forEach((row, idx) => {
            const cells = row.split('|').filter(c => c.trim());
            const tag = idx === 0 ? 'th' : 'td';
            t += `<tr>${cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('')}</tr>`;
        });
        result.push(t + '</table>');
    }
    return result.join('\n').replace(/\n/g, '<br/>')
        .replace(/(<br\/>)+(<h[123]>)/g, '$2').replace(/(<\/h[123]>)(<br\/>)+/g, '$1')
        .replace(/(<hr\/>)(<br\/>)+/g, '$1').replace(/(<br\/>)+(<table>)/g, '$2')
        .replace(/(<\/table>)(<br\/>)+/g, '$1').replace(/(<br\/>){3,}/g, '<br/><br/>');
}

/* ─── Animated Counter Hook ────────────────────────────────────── */
function useAnimatedValue(target, duration = 600) {
    const [display, setDisplay] = useState(0);
    const prevRef = useRef(0);

    useEffect(() => {
        const start = prevRef.current;
        const diff = target - start;
        if (diff === 0) return;
        const startTime = performance.now();

        const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + diff * eased);
            setDisplay(current);
            if (progress < 1) requestAnimationFrame(animate);
            else prevRef.current = target;
        };
        requestAnimationFrame(animate);
    }, [target, duration]);

    return display;
}

/* ─── Celebration Particles ────────────────────────────────────── */
function Confetti({ show }) {
    if (!show) return null;
    const particles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.5,
        size: 4 + Math.random() * 6,
        color: ['#00f0ff', '#a855f7', '#ec4899', '#f59e0b', '#10b981'][Math.floor(Math.random() * 5)],
        duration: 1 + Math.random() * 1,
    }));

    return (
        <div className="da-confetti-container">
            {particles.map(p => (
                <div key={p.id} className="da-confetti-particle" style={{
                    left: `${p.x}%`, width: p.size, height: p.size, background: p.color,
                    animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
                }} />
            ))}
        </div>
    );
}

/* ─── Typewriter Component ─────────────────────────────────────── */
function TypewriterText({ html, speed = 8, onComplete }) {
    const [visibleLength, setVisibleLength] = useState(0);
    const plainText = useRef('');
    const fullHtml = useRef(html);

    useEffect(() => {
        // Extract plain text length (strip tags)
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        plainText.current = tmp.textContent || '';
        fullHtml.current = html;
        setVisibleLength(0);
    }, [html]);

    useEffect(() => {
        if (visibleLength >= plainText.current.length) {
            onComplete?.();
            return;
        }
        const timer = setTimeout(() => {
            setVisibleLength(prev => Math.min(prev + speed, plainText.current.length));
        }, 10);
        return () => clearTimeout(timer);
    }, [visibleLength, speed, onComplete]);

    // Truncate HTML by character count
    const truncateHtml = (htmlStr, maxChars) => {
        let count = 0, inTag = false, result = '';
        for (let i = 0; i < htmlStr.length; i++) {
            const ch = htmlStr[i];
            if (ch === '<') { inTag = true; result += ch; continue; }
            if (ch === '>') { inTag = false; result += ch; continue; }
            if (inTag) { result += ch; continue; }
            if (count < maxChars) { result += ch; count++; }
            else break;
        }
        return result;
    };

    return (
        <div className="da-msg-content da-typewriter"
            dangerouslySetInnerHTML={{ __html: truncateHtml(fullHtml.current, visibleLength) }}
        />
    );
}

/* ─── Rotating Tips ────────────────────────────────────────────── */
const NUTRITION_TIPS = [
    "💡 Eat protein within 30 min after workout for optimal recovery",
    "🥗 Fill half your plate with vegetables for micronutrients",
    "💧 Drink water before meals to prevent overeating",
    "🕐 Space meals 3-4 hours apart for steady energy",
    "🥜 Add healthy fats to every meal for hormone support",
    "🍌 Eat a banana 30 min pre-workout for quick energy",
    "🥩 Aim for 0.8-1g protein per pound of body weight",
    "🫐 Eat colorful foods — each color = different antioxidants",
];

function RotatingTip() {
    const [idx, setIdx] = useState(0);
    const [fade, setFade] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setFade(false);
            setTimeout(() => { setIdx(i => (i + 1) % NUTRITION_TIPS.length); setFade(true); }, 300);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className={`da-tip ${fade ? 'da-tip-visible' : 'da-tip-hidden'}`}>
            {NUTRITION_TIPS[idx]}
        </div>
    );
}

/* ─── Circular Progress Ring ───────────────────────────────────── */
function MacroRing({ value, max, color, label, unit, size = 90 }) {
    const animVal = useAnimatedValue(value);
    const pct = Math.min((animVal / Math.max(max, 1)) * 100, 100);
    const r = (size - 10) / 2;
    const circumference = 2 * Math.PI * r;
    const offset = circumference - (pct / 100) * circumference;

    return (
        <div className="da-macro-ring" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <circle cx={size / 2} cy={size / 2} r={r}
                    fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
                <circle cx={size / 2} cy={size / 2} r={r}
                    fill="none" stroke={color} strokeWidth="6"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)', transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }} />
            </svg>
            <div className="da-ring-label">
                <span className="da-ring-value" style={{ color }}>{animVal}</span>
                <span className="da-ring-unit">{unit}</span>
            </div>
            <div className="da-ring-name">{label}</div>
        </div>
    );
}

/* ─── Water Tracker ────────────────────────────────────────────── */
function WaterTracker({ glasses, target, onAdd, onRemove }) {
    const [justClicked, setJustClicked] = useState(null);

    const handleClick = (i) => {
        setJustClicked(i);
        i < glasses ? onRemove() : onAdd();
        setTimeout(() => setJustClicked(null), 600);
    };

    return (
        <div className="da-water-tracker">
            <div className="da-water-header">
                <Droplets size={16} className="da-water-icon" />
                <span>Water Intake</span>
                <span className="da-water-count">{glasses}/{target}</span>
            </div>
            <div className="da-water-glasses">
                {Array.from({ length: target }).map((_, i) => (
                    <button key={i}
                        className={`da-water-glass ${i < glasses ? 'filled' : ''} ${justClicked === i ? 'da-water-pop' : ''}`}
                        onClick={() => handleClick(i)}>
                        <Droplets size={14} />
                    </button>
                ))}
            </div>
            <div className="da-water-bar">
                <div className="da-water-fill" style={{ width: `${(glasses / target) * 100}%` }} />
            </div>
        </div>
    );
}

/* ─── Meal Item ────────────────────────────────────────────────── */
const mealIcons = {
    breakfast: Sun, lunch: Sandwich, dinner: Moon,
    snack: Cookie, 'pre-workout': Zap, 'post-workout': Activity
};

function MealItem({ meal, index }) {
    const Icon = mealIcons[meal.meal_type] || Coffee;
    return (
        <div className="da-meal-item da-stagger-in" style={{ animationDelay: `${index * 0.08}s` }}>
            <div className="da-meal-icon-wrapper">
                <Icon size={14} />
            </div>
            <div className="da-meal-info">
                <span className="da-meal-name">{meal.name}</span>
                <span className="da-meal-time">{meal.time}</span>
            </div>
            <div className="da-meal-macros">
                <span className="da-meal-cal">{meal.calories} kcal</span>
                <div className="da-meal-macro-detail">
                    <span style={{ color: '#00f0ff' }}>P:{meal.protein}g</span>
                    <span style={{ color: '#f59e0b' }}>C:{meal.carbs}g</span>
                    <span style={{ color: '#ec4899' }}>F:{meal.fats}g</span>
                </div>
            </div>
        </div>
    );
}

/* ─── Diet Score ───────────────────────────────────────────────── */
function DietScore({ score }) {
    const animScore = useAnimatedValue(score, 1000);
    const [showConfetti, setShowConfetti] = useState(false);
    const prevScore = useRef(0);

    const getColor = (s) => s >= 80 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444';
    const getLabel = (s) => s >= 80 ? 'Excellent!' : s >= 60 ? 'Good' : s >= 40 ? 'Fair' : 'Needs Work';
    const color = getColor(animScore);

    useEffect(() => {
        if (score >= 50 && prevScore.current < 50) {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 2500);
        }
        prevScore.current = score;
    }, [score]);

    return (
        <div className="da-diet-score">
            <Confetti show={showConfetti} />
            <div className="da-score-ring da-pulse-ring">
                <svg width="80" height="80" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
                    <circle cx="40" cy="40" r="34" fill="none" stroke={color} strokeWidth="5"
                        strokeDasharray={213.6} strokeDashoffset={213.6 - (animScore / 100) * 213.6}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.5s ease', transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }} />
                </svg>
                <div className="da-score-value" style={{ color }}>{animScore}</div>
            </div>
            <div className="da-score-info">
                <span className="da-score-title">Diet Score</span>
                <span className="da-score-label" style={{ color }}>{getLabel(animScore)}</span>
            </div>
        </div>
    );
}

/* ─── Main Diet Advisor Component ─────────────────────────────── */
export default function DietAdvisor() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [nutrition, setNutrition] = useState(null);
    const [showMealForm, setShowMealForm] = useState(false);
    const [mealForm, setMealForm] = useState({
        name: '', meal_type: 'lunch', calories: 400, protein: 30, carbs: 50, fats: 15
    });
    const [copiedIdx, setCopiedIdx] = useState(null);
    const [activeTab, setActiveTab] = useState('nutrition');
    const [typingMsgIdx, setTypingMsgIdx] = useState(null);
    const [mealLogSuccess, setMealLogSuccess] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    useEffect(scrollToBottom, [messages, isTyping]);

    const loadNutrition = useCallback(() => {
        api.getNutrition().then(setNutrition).catch(console.error);
    }, []);

    useEffect(() => { loadNutrition(); }, [loadNutrition]);
    // Auto-refresh nutrition every 30s
    useEffect(() => {
        const id = setInterval(loadNutrition, 30000);
        return () => clearInterval(id);
    }, [loadNutrition]);

    useEffect(() => { sendMessage('Hello! Help me with my diet.', true); }, []);

    const sendMessage = async (text, isWelcome = false) => {
        const newMessages = isWelcome ? [] : [...messages, { role: 'user', content: text }];
        if (!isWelcome) setMessages(prev => [...prev, { role: 'user', content: text }]);
        setIsTyping(true);
        try {
            const history = newMessages.map(m => ({ role: m.role, content: m.content }));
            const result = await api.sendDietMessage(text, history);
            const assistantMsg = { role: 'assistant', content: result.response, source: result.source, time: new Date(), isNew: true };
            setMessages(prev => {
                const msgs = isWelcome ? [assistantMsg] : [...prev, assistantMsg];
                setTypingMsgIdx(msgs.length - 1);
                return msgs;
            });
        } catch {
            setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Connection error. Please try again.', source: 'error', time: new Date() }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleSend = () => {
        if (!input.trim() || isTyping) return;
        sendMessage(input.trim());
        setInput('');
    };

    const handleQuickAction = (text) => {
        if (isTyping) return;
        sendMessage(text);
    };

    const handleLogMeal = async (e) => {
        e.preventDefault();
        try {
            await api.logMeal(mealForm);
            setShowMealForm(false);
            setMealForm({ name: '', meal_type: 'lunch', calories: 400, protein: 30, carbs: 50, fats: 15 });
            setMealLogSuccess(true);
            setTimeout(() => setMealLogSuccess(false), 2000);
            loadNutrition();
        } catch (err) { console.error(err); }
    };

    const handleQuickAdd = async (preset) => {
        try {
            await api.logMeal(preset);
            setMealLogSuccess(true);
            setTimeout(() => setMealLogSuccess(false), 2000);
            loadNutrition();
        } catch (err) { console.error(err); }
    };

    const handleWater = async (action) => {
        try { await api.logWater(action); loadNutrition(); } catch (err) { console.error(err); }
    };

    const handleCopy = (text, idx) => {
        navigator.clipboard.writeText(text);
        setCopiedIdx(idx);
        setTimeout(() => setCopiedIdx(null), 2000);
    };

    const quickActions = [
        { icon: Utensils, label: '7-Day Meal Plan', msg: 'Generate a detailed 7-day meal plan optimized for my goals' },
        { icon: Calculator, label: 'Macro Split', msg: 'Calculate my optimal macro split with timing recommendations' },
        { icon: Apple, label: 'Smart Snacks', msg: 'Suggest 10 high-protein snacks under 200 calories each' },
        { icon: Zap, label: 'Peri-Workout', msg: 'Give me a complete pre, intra, and post workout nutrition protocol' },
        { icon: Heart, label: 'Supplements', msg: 'What supplements should I take for my goals? Rank by importance' },
        { icon: Scale, label: 'Body Recomp', msg: 'How can I lose fat and gain muscle simultaneously? Give me a detailed plan' },
    ];

    const caloriesPct = nutrition ? Math.min((nutrition.consumed.calories / nutrition.targets.calories) * 100, 100) : 0;
    const animCalories = useAnimatedValue(nutrition?.consumed.calories || 0);
    const animTargetCal = useAnimatedValue(nutrition?.targets.calories || 0);
    const animRemaining = useAnimatedValue(
        nutrition ? Math.max(nutrition.targets.calories - nutrition.consumed.calories, 0) : 0
    );

    return (
        <div className="da-layout">
            {/* ─── Left: Chat Panel ────────────────────────── */}
            <div className="da-chat-panel">
                {/* Header */}
                <div className="da-chat-header">
                    <div className="da-header-left">
                        <div className="da-ai-avatar-lg">
                            <div className="da-avatar-glow" />
                            <Bot size={24} color="#000" />
                        </div>
                        <div>
                            <h2 className="da-title">FitNutrition AI</h2>
                            <div className="da-subtitle">
                                <Sparkles size={12} className="da-sparkle-spin" />
                                <span>Advanced diet intelligence • Personalized for you</span>
                            </div>
                        </div>
                    </div>
                    <div className={`da-status-badge ${isTyping ? 'da-status-thinking' : ''}`}>
                        <span className="da-status-dot" />
                        {isTyping ? 'Thinking...' : 'Ready'}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="da-quick-grid">
                    {quickActions.map(({ icon: IC, label, msg }, i) => (
                        <button key={i} className="da-quick-btn" onClick={() => handleQuickAction(msg)}
                            style={{ animationDelay: `${i * 0.05}s` }}>
                            <IC size={15} />
                            <span>{label}</span>
                        </button>
                    ))}
                </div>

                {/* Messages */}
                <div className="da-messages">
                    {messages.map((msg, i) => (
                        <div key={i} className={`da-message ${msg.role}`}>
                            <div className="da-msg-avatar">
                                {msg.role === 'assistant' ? <Bot size={15} color="#000" /> : <User size={15} />}
                            </div>
                            <div className="da-msg-bubble">
                                {msg.role === 'assistant' && msg.isNew && typingMsgIdx === i ? (
                                    <TypewriterText
                                        html={parseMarkdown(msg.content)}
                                        speed={12}
                                        onComplete={() => {
                                            setTypingMsgIdx(null);
                                            setMessages(prev => prev.map((m, j) => j === i ? { ...m, isNew: false } : m));
                                        }}
                                    />
                                ) : (
                                    <div className="da-msg-content"
                                        dangerouslySetInnerHTML={{ __html: msg.role === 'assistant' ? parseMarkdown(msg.content) : msg.content }}
                                    />
                                )}
                                {msg.role === 'assistant' && (
                                    <div className="da-msg-actions">
                                        <button className="da-msg-action" onClick={() => handleCopy(msg.content, i)}>
                                            {copiedIdx === i ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
                                        </button>
                                        {msg.source && (
                                            <span className="da-msg-source">
                                                {msg.source === 'gemini' ? '✨ Gemini' : '🧠 Smart Engine'}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {isTyping && (
                        <div className="da-message assistant">
                            <div className="da-msg-avatar"><Bot size={15} color="#000" /></div>
                            <div className="da-msg-bubble">
                                <div className="da-typing"><span /><span /><span /></div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="da-input-wrap">
                    <div className="da-input-row">
                        <input type="text" value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                            placeholder="Ask anything about nutrition, diet plans, supplements..."
                            disabled={isTyping}
                        />
                        <button className="da-send-btn" onClick={handleSend} disabled={isTyping || !input.trim()}>
                            <Send size={18} />
                        </button>
                    </div>
                    <RotatingTip />
                </div>
            </div>

            {/* ─── Right: Nutrition Panel ──────────────────── */}
            <div className="da-nutrition-panel">
                {/* Tabs */}
                <div className="da-panel-tabs">
                    <button className={`da-tab ${activeTab === 'nutrition' ? 'active' : ''}`}
                        onClick={() => setActiveTab('nutrition')}>
                        <Target size={14} /> Nutrition
                    </button>
                    <button className={`da-tab ${activeTab === 'meals' ? 'active' : ''}`}
                        onClick={() => setActiveTab('meals')}>
                        <Utensils size={14} /> Meals
                        {nutrition?.meals.length > 0 && (
                            <span className="da-tab-badge">{nutrition.meals.length}</span>
                        )}
                    </button>
                </div>

                {/* Success Toast */}
                <div className={`da-toast ${mealLogSuccess ? 'da-toast-show' : ''}`}>
                    <Check size={14} /> Meal logged successfully!
                </div>

                {activeTab === 'nutrition' && nutrition && (
                    <div className="da-panel-content da-fade-in">
                        <DietScore score={nutrition.diet_score} />

                        {/* Calories */}
                        <div className="da-cal-card">
                            <div className="da-cal-header">
                                <Flame size={16} className="da-cal-icon da-flame-pulse" />
                                <span>Daily Calories</span>
                            </div>
                            <div className="da-cal-values">
                                <div className="da-cal-consumed">
                                    <span className="da-cal-num">{animCalories}</span>
                                    <span className="da-cal-label">eaten</span>
                                </div>
                                <div className="da-cal-divider">/</div>
                                <div className="da-cal-target">
                                    <span className="da-cal-num">{animTargetCal}</span>
                                    <span className="da-cal-label">goal</span>
                                </div>
                            </div>
                            <div className="da-cal-bar">
                                <div className="da-cal-fill da-bar-shimmer" style={{
                                    width: `${caloriesPct}%`,
                                    background: caloriesPct > 100
                                        ? 'var(--accent-red)'
                                        : 'var(--gradient-primary)'
                                }} />
                            </div>
                            <span className="da-cal-remaining">{animRemaining} kcal remaining</span>
                        </div>

                        {/* Macros */}
                        <div className="da-macro-section">
                            <h4 className="da-section-title">Macronutrients</h4>
                            <div className="da-macro-rings">
                                <MacroRing value={nutrition.consumed.protein} max={nutrition.targets.protein}
                                    color="#00f0ff" label="Protein" unit="g" />
                                <MacroRing value={nutrition.consumed.carbs} max={nutrition.targets.carbs}
                                    color="#f59e0b" label="Carbs" unit="g" />
                                <MacroRing value={nutrition.consumed.fats} max={nutrition.targets.fats}
                                    color="#ec4899" label="Fats" unit="g" />
                            </div>
                        </div>

                        {/* Water */}
                        <WaterTracker glasses={nutrition.water_glasses} target={nutrition.water_target}
                            onAdd={() => handleWater('add')} onRemove={() => handleWater('remove')} />

                        {/* Profile */}
                        <div className="da-profile-card">
                            <h4 className="da-section-title">Your Profile</h4>
                            <div className="da-profile-grid">
                                <div className="da-profile-item">
                                    <Scale size={13} />
                                    <span>{nutrition.member.weight} kg</span>
                                </div>
                                <div className="da-profile-item">
                                    <Activity size={13} />
                                    <span>{nutrition.member.body_fat}% BF</span>
                                </div>
                                <div className="da-profile-item">
                                    <Target size={13} />
                                    <span style={{ textTransform: 'capitalize' }}>{nutrition.member.goal}</span>
                                </div>
                                <div className="da-profile-item">
                                    <TrendingUp size={13} />
                                    <span>{nutrition.member.height} cm</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'meals' && nutrition && (
                    <div className="da-panel-content da-fade-in">
                        <button className="da-log-meal-btn da-btn-shine" onClick={() => setShowMealForm(true)}>
                            <Plus size={16} /> Log Meal
                        </button>

                        {nutrition.meals.length > 0 ? (
                            <div className="da-meals-list">
                                {nutrition.meals.map((m, i) => <MealItem key={m.id || i} meal={m} index={i} />)}
                            </div>
                        ) : (
                            <div className="da-empty-meals">
                                <Utensils size={32} style={{ opacity: 0.2 }} />
                                <p>No meals logged yet</p>
                                <span>Tap "Log Meal" or use Quick Add below</span>
                            </div>
                        )}

                        {nutrition.meals.length > 0 && (
                            <div className="da-meal-summary da-fade-in">
                                <h4 className="da-section-title">Today's Totals</h4>
                                <div className="da-summary-row">
                                    <span>Calories</span>
                                    <span className="da-summary-val">{nutrition.consumed.calories} kcal</span>
                                </div>
                                <div className="da-summary-row">
                                    <span>Protein</span>
                                    <span className="da-summary-val" style={{ color: '#00f0ff' }}>{nutrition.consumed.protein}g</span>
                                </div>
                                <div className="da-summary-row">
                                    <span>Carbs</span>
                                    <span className="da-summary-val" style={{ color: '#f59e0b' }}>{nutrition.consumed.carbs}g</span>
                                </div>
                                <div className="da-summary-row">
                                    <span>Fats</span>
                                    <span className="da-summary-val" style={{ color: '#ec4899' }}>{nutrition.consumed.fats}g</span>
                                </div>
                            </div>
                        )}

                        {/* Quick Add */}
                        <div className="da-quick-meals">
                            <h4 className="da-section-title">Quick Add</h4>
                            {[
                                { name: 'Protein Shake', meal_type: 'snack', calories: 250, protein: 30, carbs: 15, fats: 5 },
                                { name: 'Chicken & Rice', meal_type: 'lunch', calories: 550, protein: 45, carbs: 60, fats: 12 },
                                { name: 'Greek Yogurt', meal_type: 'snack', calories: 150, protein: 15, carbs: 12, fats: 5 },
                                { name: 'Banana', meal_type: 'snack', calories: 105, protein: 1, carbs: 27, fats: 0 },
                                { name: 'Oatmeal & Eggs', meal_type: 'breakfast', calories: 450, protein: 25, carbs: 55, fats: 14 },
                            ].map((preset, i) => (
                                <button key={i} className="da-preset-btn" onClick={() => handleQuickAdd(preset)}>
                                    <div>
                                        <span className="da-preset-name">{preset.name}</span>
                                        <span className="da-preset-cal">{preset.calories} kcal • P:{preset.protein}g</span>
                                    </div>
                                    <Plus size={14} />
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {!nutrition && (
                    <div className="da-panel-content">
                        <div className="loading-container" style={{ minHeight: 200 }}>
                            <div className="loader" />
                        </div>
                    </div>
                )}
            </div>

            {/* ─── Meal Modal ──────────────────────────────── */}
            {showMealForm && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowMealForm(false)}>
                    <div className="modal">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2>Log Meal</h2>
                            <button className="btn-ghost" onClick={() => setShowMealForm(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleLogMeal}>
                            <div className="form-grid">
                                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                    <label>Meal Name</label>
                                    <input type="text" value={mealForm.name}
                                        onChange={e => setMealForm(f => ({ ...f, name: e.target.value }))}
                                        placeholder="e.g. Grilled Chicken Salad" required />
                                </div>
                                <div className="form-group">
                                    <label>Meal Type</label>
                                    <select value={mealForm.meal_type}
                                        onChange={e => setMealForm(f => ({ ...f, meal_type: e.target.value }))}>
                                        <option value="breakfast">🌅 Breakfast</option>
                                        <option value="lunch">☀️ Lunch</option>
                                        <option value="dinner">🌙 Dinner</option>
                                        <option value="snack">🍪 Snack</option>
                                        <option value="pre-workout">⚡ Pre-Workout</option>
                                        <option value="post-workout">💪 Post-Workout</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Calories</label>
                                    <input type="number" value={mealForm.calories}
                                        onChange={e => setMealForm(f => ({ ...f, calories: +e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Protein (g)</label>
                                    <input type="number" value={mealForm.protein}
                                        onChange={e => setMealForm(f => ({ ...f, protein: +e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Carbs (g)</label>
                                    <input type="number" value={mealForm.carbs}
                                        onChange={e => setMealForm(f => ({ ...f, carbs: +e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Fats (g)</label>
                                    <input type="number" value={mealForm.fats}
                                        onChange={e => setMealForm(f => ({ ...f, fats: +e.target.value }))} />
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowMealForm(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">
                                    <Plus size={16} /> Log Meal
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
