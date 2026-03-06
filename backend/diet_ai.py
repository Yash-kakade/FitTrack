"""LLM Diet Advisor - Uses Google Gemini API with offline fallback."""

import os
import json

# Try to import Gemini
try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False


SYSTEM_PROMPT = """You are FitNutrition AI, a professional gym diet advisor. You help gym members with:
- Personalized meal plans based on their fitness goals (bulk, cut, maintain, strength)
- Macro calculations (protein, carbs, fats)
- Pre/post workout nutrition advice
- Healthy snack suggestions
- Dietary adjustments based on body measurements and progress

Always be encouraging, specific, and evidence-based. Format responses with clear sections.
When suggesting meals, include approximate calories and macros.
Keep responses concise but informative."""


def get_gemini_response(message, user_profile, chat_history):
    """Get response from Gemini API."""
    api_key = os.environ.get('GEMINI_API_KEY', '')
    if not api_key or not GEMINI_AVAILABLE:
        return None

    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-pro')

        profile_context = f"""
User Profile:
- Name: {user_profile.get('name', 'Member')}
- Age: {user_profile.get('age', 'N/A')}
- Gender: {user_profile.get('gender', 'N/A')}
- Height: {user_profile.get('height_cm', 'N/A')} cm
- Current Weight: {user_profile.get('weight_kg', 'N/A')} kg
- Target Weight: {user_profile.get('target_weight_kg', 'N/A')} kg
- Fitness Goal: {user_profile.get('fitness_goal', 'maintain')}
"""

        history_text = ""
        for msg in chat_history[-6:]:
            role = "User" if msg['role'] == 'user' else "Assistant"
            history_text += f"{role}: {msg['content']}\n"

        full_prompt = f"{SYSTEM_PROMPT}\n\n{profile_context}\n\nConversation History:\n{history_text}\n\nUser: {message}\n\nAssistant:"

        response = model.generate_content(full_prompt)
        return response.text
    except Exception as e:
        print(f"Gemini API error: {e}")
        return None


def get_offline_response(message, user_profile):
    """Rule-based fallback when no API key is available."""
    message_lower = message.lower()
    goal = user_profile.get('fitness_goal', 'maintain').lower()
    weight = user_profile.get('weight_kg', 70)
    name = user_profile.get('name', 'there')

    # Calculate basic macros based on goal
    if goal == 'bulk':
        calories = int(weight * 35)
        protein = int(weight * 2.2)
        carbs = int(weight * 4)
        fats = int(weight * 1)
    elif goal == 'cut':
        calories = int(weight * 25)
        protein = int(weight * 2.5)
        carbs = int(weight * 2)
        fats = int(weight * 0.8)
    elif goal == 'strength':
        calories = int(weight * 32)
        protein = int(weight * 2.0)
        carbs = int(weight * 3.5)
        fats = int(weight * 1)
    else:  # maintain
        calories = int(weight * 30)
        protein = int(weight * 1.8)
        carbs = int(weight * 3)
        fats = int(weight * 0.9)

    if any(word in message_lower for word in ['meal plan', 'meal', 'plan', 'eat', 'food', 'diet']):
        return f"""# 🍽️ Daily Meal Plan for {name}

**Goal:** {goal.capitalize()} | **Daily Target:** {calories} kcal

---

### 🌅 Breakfast (≈{int(calories * 0.25)} kcal)
- Oatmeal with banana & almonds (1 cup oats, 1 banana, 15g almonds)
- 3 whole eggs scrambled with spinach
- Black coffee or green tea

### 🌞 Mid-Morning Snack (≈{int(calories * 0.1)} kcal)
- Greek yogurt (200g) with mixed berries
- 1 scoop whey protein shake

### 🍽️ Lunch (≈{int(calories * 0.3)} kcal)
- Grilled chicken breast (200g) with brown rice (1 cup)
- Mixed salad with olive oil dressing
- Steamed broccoli (150g)

### 🌆 Pre-Workout Snack (≈{int(calories * 0.1)} kcal)
- Rice cakes with peanut butter
- 1 banana

### 🌙 Dinner (≈{int(calories * 0.25)} kcal)
- Salmon fillet (180g) with sweet potato (200g)
- Roasted vegetables
- Mixed green salad

---

**Macros Breakdown:** {protein}g protein | {carbs}g carbs | {fats}g fats

💡 *Adjust portions based on your hunger levels and training intensity.*"""

    elif any(word in message_lower for word in ['macro', 'protein', 'carb', 'fat', 'calorie']):
        return f"""# 📊 Your Macro Breakdown

**Goal:** {goal.capitalize()} | **Body Weight:** {weight} kg

| Macro | Daily Target | Per Meal (5 meals) |
|-------|-------------|-------------------|
| 🔥 Calories | {calories} kcal | {int(calories / 5)} kcal |
| 🥩 Protein | {protein}g | {int(protein / 5)}g |
| 🍚 Carbs | {carbs}g | {int(carbs / 5)}g |
| 🥑 Fats | {fats}g | {int(fats / 5)}g |

### 📌 Top Protein Sources
- Chicken breast: 31g per 100g
- Eggs: 6g per egg
- Greek yogurt: 10g per 100g
- Salmon: 25g per 100g
- Whey protein: 24g per scoop

### ⏰ Timing Tips
- **Pre-workout (1-2h before):** Complex carbs + moderate protein
- **Post-workout (within 30min):** Fast protein + simple carbs
- **Before bed:** Casein protein or cottage cheese

💡 *These are estimates based on your profile. Adjust based on your progress!*"""

    elif any(word in message_lower for word in ['snack', 'hungry', 'between meal']):
        return f"""# 🍎 Healthy Snack Ideas

**Goal:** {goal.capitalize()} | Perfect between-meal options:

### High Protein Snacks 💪
1. **Greek Yogurt Parfait** — 200g yogurt + berries + granola (180 kcal, 15g protein)
2. **Protein Shake** — 1 scoop whey + banana + milk (250 kcal, 25g protein)
3. **Hard-Boiled Eggs** — 2 eggs with salt & pepper (140 kcal, 12g protein)
4. **Cottage Cheese Bowl** — 150g + pineapple chunks (160 kcal, 18g protein)

### Quick Energy Snacks ⚡
5. **Trail Mix** — almonds, walnuts, dark chocolate, dried cranberries (200 kcal)
6. **Rice Cakes + PB** — 2 cakes + 1 tbsp peanut butter (180 kcal)
7. **Banana + Almond Butter** — 1 banana + 1 tbsp (220 kcal)

### Low-Calorie Options 🥗
8. **Cucumber + Hummus** — sliced cucumber + 2 tbsp hummus (80 kcal)
9. **Apple Slices + Cinnamon** — 1 medium apple (95 kcal)
10. **Celery + PB** — 3 stalks + 1 tbsp peanut butter (120 kcal)

💡 *Aim for snacks with protein to keep you full and support muscle recovery!*"""

    elif any(word in message_lower for word in ['workout', 'pre workout', 'post workout', 'before', 'after', 'training']):
        return f"""# ⚡ Workout Nutrition Guide

### 🔸 Pre-Workout (1-2 hours before)
- **Carbs:** Oatmeal, banana, or rice cakes for sustained energy
- **Protein:** 20-30g from chicken, eggs, or protein shake
- **Avoid:** High fat & high fiber foods (slow digestion)
- **Example:** Banana + protein shake + handful of almonds

### 🔸 Intra-Workout
- Water with electrolytes for sessions > 60 min
- BCAAs optional if training fasted

### 🔸 Post-Workout (within 30-60 min)
- **Protein:** 30-40g fast-absorbing (whey shake ideal)
- **Carbs:** {int(weight * 0.8)}g to replenish glycogen
- **Example:** Whey shake + banana + rice cakes with honey

### 🔸 Post-Workout Meal (1-2 hours after)
- Lean protein (chicken/fish) + complex carbs (rice/sweet potato)
- Vegetables for micronutrients
- Healthy fats (avocado, olive oil)

💡 *Proper workout nutrition can boost your performance by up to 20%!*"""

    elif any(word in message_lower for word in ['hello', 'hi', 'hey', 'start', 'help']):
        return f"""# 👋 Hey {name}! I'm your FitNutrition AI

I'm here to help you with your **{goal}** goal! Here's what I can do:

🍽️ **Generate Meal Plans** — Customized to your calorie needs
📊 **Calculate Macros** — Protein, carbs, and fats breakdown
🍎 **Suggest Snacks** — Healthy options between meals
⚡ **Workout Nutrition** — Pre & post workout eating guide
💧 **Hydration Tips** — Water intake recommendations

**Your Quick Stats:**
- Daily Calories: ~{calories} kcal
- Protein Target: ~{protein}g/day
- Current Weight: {weight} kg

Just ask me anything about nutrition! Try the quick action buttons below or type your question. 🚀"""

    else:
        return f"""# 💪 Nutrition Tip for Your {goal.capitalize()} Goal

Hey {name}! Here's some personalized advice:

**Daily Targets:**
- 🔥 Calories: {calories} kcal
- 🥩 Protein: {protein}g
- 🍚 Carbs: {carbs}g
- 🥑 Fats: {fats}g

**Key Tips for {goal.capitalize()}:**
{"- Eat in a caloric surplus of 300-500 kcal above maintenance" if goal == "bulk" else ""}
{"- Prioritize protein to maintain muscle while cutting" if goal == "cut" else ""}
{"- Focus on compound movements nutrition: pre-workout carbs are crucial" if goal == "strength" else ""}
{"- Keep consistent meal timing for optimal body composition" if goal == "maintain" else ""}
- Stay hydrated: aim for {int(weight * 0.035 * 1000)}ml water daily
- Get 7-9 hours of sleep for recovery
- Eat whole, unprocessed foods 80% of the time

Try asking me to:
- 📋 "Generate a meal plan"
- 📊 "Calculate my macros"
- 🍎 "Suggest healthy snacks"
- ⚡ "Pre-workout nutrition tips"
"""


def get_diet_response(message, user_profile, chat_history=None):
    """Main function to get diet advice. Tries Gemini first, falls back to offline."""
    if chat_history is None:
        chat_history = []

    # Try Gemini API first
    response = get_gemini_response(message, user_profile, chat_history)
    if response:
        return {'response': response, 'source': 'gemini'}

    # Fallback to offline rule-based system
    response = get_offline_response(message, user_profile)
    return {'response': response, 'source': 'offline'}
