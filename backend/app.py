"""Flask API for the Gym Dashboard application."""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask, request, jsonify
from flask_cors import CORS
from models import init_db, get_session, Member, Workout, Exercise, BodyMeasurement
from diet_ai import get_diet_response
from datetime import datetime, timedelta
from sqlalchemy import func


app = Flask(__name__)
CORS(app)

# Initialize database
engine = init_db()


def get_db():
    return get_session(engine)


# ─── Dashboard ────────────────────────────────────────────────────────────────

@app.route('/api/dashboard', methods=['GET'])
def dashboard():
    session = get_db()
    try:
        member = session.query(Member).first()
        if not member:
            return jsonify({'error': 'No member found'}), 404

        # Total stats
        total_workouts = session.query(Workout).filter_by(member_id=member.id).count()
        total_calories = session.query(func.sum(Workout.calories_burned)).filter_by(member_id=member.id).scalar() or 0
        total_duration = session.query(func.sum(Workout.duration_minutes)).filter_by(member_id=member.id).scalar() or 0

        # Streak calculation
        workouts_sorted = session.query(Workout.date).filter_by(member_id=member.id).order_by(Workout.date.desc()).all()
        streak = 0
        if workouts_sorted:
            check_date = datetime.now().date()
            workout_dates = set(w.date.date() for w in workouts_sorted)
            while check_date in workout_dates or (check_date - timedelta(days=1)) in workout_dates:
                if check_date in workout_dates:
                    streak += 1
                check_date -= timedelta(days=1)

        # Weight change
        measurements = session.query(BodyMeasurement).filter_by(member_id=member.id).order_by(BodyMeasurement.date).all()
        weight_change = 0
        if len(measurements) >= 2:
            weight_change = round(measurements[-1].weight_kg - measurements[0].weight_kg, 1)

        # Weight progress (for chart)
        weight_data = [{'date': m.date.strftime('%Y-%m-%d'), 'weight': m.weight_kg} for m in measurements]

        # Workout frequency by week
        workout_freq = {}
        all_workouts = session.query(Workout).filter_by(member_id=member.id).order_by(Workout.date).all()
        for w in all_workouts:
            week_key = w.date.strftime('%Y-W%U')
            workout_freq[week_key] = workout_freq.get(week_key, 0) + 1
        freq_data = [{'week': k, 'count': v} for k, v in list(workout_freq.items())[-12:]]

        # Body measurements (latest for radar chart)
        latest_m = measurements[-1] if measurements else None
        body_radar = None
        if latest_m:
            body_radar = {
                'chest': latest_m.chest_cm,
                'waist': latest_m.waist_cm,
                'arms': latest_m.arms_cm,
                'thighs': latest_m.thighs_cm,
                'shoulders': latest_m.shoulders_cm,
            }

        # Recent workouts
        recent = session.query(Workout).filter_by(member_id=member.id).order_by(Workout.date.desc()).limit(5).all()
        recent_data = [w.to_dict() for w in recent]

        # Workout type distribution
        type_dist = {}
        for w in all_workouts:
            type_dist[w.workout_type] = type_dist.get(w.workout_type, 0) + 1

        return jsonify({
            'member': member.to_dict(),
            'stats': {
                'total_workouts': total_workouts,
                'total_calories': int(total_calories),
                'total_duration': int(total_duration),
                'streak': streak,
                'weight_change': weight_change
            },
            'weight_data': weight_data,
            'workout_frequency': freq_data,
            'body_radar': body_radar,
            'recent_workouts': recent_data,
            'workout_distribution': type_dist
        })
    finally:
        session.close()


# ─── Workouts ─────────────────────────────────────────────────────────────────

@app.route('/api/workouts', methods=['GET'])
def get_workouts():
    session = get_db()
    try:
        member = session.query(Member).first()
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)

        query = session.query(Workout).filter_by(member_id=member.id).order_by(Workout.date.desc())
        total = query.count()
        workouts = query.offset((page - 1) * per_page).limit(per_page).all()

        return jsonify({
            'workouts': [w.to_dict() for w in workouts],
            'total': total,
            'page': page,
            'per_page': per_page
        })
    finally:
        session.close()


@app.route('/api/workouts', methods=['POST'])
def add_workout():
    session = get_db()
    try:
        data = request.json
        member = session.query(Member).first()

        workout = Workout(
            member_id=member.id,
            date=datetime.fromisoformat(data.get('date', datetime.now().isoformat())),
            workout_type=data['workout_type'],
            duration_minutes=data.get('duration_minutes', 60),
            calories_burned=data.get('calories_burned', 0),
            notes=data.get('notes', '')
        )
        session.add(workout)
        session.commit()

        # Add exercises if provided
        for ex in data.get('exercises', []):
            exercise = Exercise(
                workout_id=workout.id,
                name=ex['name'],
                muscle_group=ex.get('muscle_group', data['workout_type']),
                sets=ex.get('sets', 3),
                reps=ex.get('reps', 10),
                weight_kg=ex.get('weight_kg', 0)
            )
            session.add(exercise)
        session.commit()

        return jsonify(workout.to_dict()), 201
    finally:
        session.close()


# ─── Body Measurements ───────────────────────────────────────────────────────

@app.route('/api/measurements', methods=['GET'])
def get_measurements():
    session = get_db()
    try:
        member = session.query(Member).first()
        measurements = session.query(BodyMeasurement).filter_by(
            member_id=member.id
        ).order_by(BodyMeasurement.date).all()
        return jsonify([m.to_dict() for m in measurements])
    finally:
        session.close()


@app.route('/api/measurements', methods=['POST'])
def add_measurement():
    session = get_db()
    try:
        data = request.json
        member = session.query(Member).first()

        measurement = BodyMeasurement(
            member_id=member.id,
            date=datetime.fromisoformat(data.get('date', datetime.now().isoformat())),
            weight_kg=data.get('weight_kg'),
            body_fat_pct=data.get('body_fat_pct'),
            chest_cm=data.get('chest_cm'),
            waist_cm=data.get('waist_cm'),
            arms_cm=data.get('arms_cm'),
            thighs_cm=data.get('thighs_cm'),
            shoulders_cm=data.get('shoulders_cm')
        )
        session.add(measurement)
        session.commit()
        return jsonify(measurement.to_dict()), 201
    finally:
        session.close()


# ─── Growth Tracker ──────────────────────────────────────────────────────────

@app.route('/api/growth', methods=['GET'])
def growth():
    session = get_db()
    try:
        member = session.query(Member).first()

        # All measurements over time
        measurements = session.query(BodyMeasurement).filter_by(
            member_id=member.id
        ).order_by(BodyMeasurement.date).all()

        # Personal records
        prs = {}
        exercises = session.query(Exercise).join(Workout).filter(
            Workout.member_id == member.id
        ).all()
        for ex in exercises:
            if ex.weight_kg and ex.weight_kg > 0:
                key = ex.name
                if key not in prs or ex.weight_kg > prs[key]['weight']:
                    prs[key] = {
                        'exercise': ex.name,
                        'weight': ex.weight_kg,
                        'reps': ex.reps,
                        'sets': ex.sets
                    }

        return jsonify({
            'measurements': [m.to_dict() for m in measurements],
            'personal_records': list(prs.values()),
            'member': member.to_dict()
        })
    finally:
        session.close()


# ─── Member Profile ──────────────────────────────────────────────────────────

@app.route('/api/member', methods=['GET'])
def get_member():
    session = get_db()
    try:
        member = session.query(Member).first()
        if not member:
            return jsonify({'error': 'No member found'}), 404
        return jsonify(member.to_dict())
    finally:
        session.close()


# ─── Diet AI Chat ────────────────────────────────────────────────────────────

@app.route('/api/diet/chat', methods=['POST'])
def diet_chat():
    session = get_db()
    try:
        data = request.json
        message = data.get('message', '')
        chat_history = data.get('history', [])

        member = session.query(Member).first()
        latest_measurement = session.query(BodyMeasurement).filter_by(
            member_id=member.id
        ).order_by(BodyMeasurement.date.desc()).first()

        user_profile = member.to_dict()
        if latest_measurement:
            user_profile['weight_kg'] = latest_measurement.weight_kg
            user_profile['body_fat_pct'] = latest_measurement.body_fat_pct

        result = get_diet_response(message, user_profile, chat_history)
        return jsonify(result)
    finally:
        session.close()


# In-memory meal log and water tracker (reset daily)
_meal_log = []
_water_glasses = 0


@app.route('/api/diet/nutrition', methods=['GET'])
def diet_nutrition():
    """Return daily nutrition targets, logged meals, and water intake."""
    session = get_db()
    try:
        member = session.query(Member).first()
        latest_m = session.query(BodyMeasurement).filter_by(
            member_id=member.id
        ).order_by(BodyMeasurement.date.desc()).first()

        weight = latest_m.weight_kg if latest_m else 75
        bf = latest_m.body_fat_pct if latest_m else 15
        goal = member.fitness_goal or 'maintain'

        # Calculate targets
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
        else:
            calories = int(weight * 30)
            protein = int(weight * 1.8)
            carbs = int(weight * 3)
            fats = int(weight * 0.9)

        # Sum logged meals
        eaten_cal = sum(m.get('calories', 0) for m in _meal_log)
        eaten_protein = sum(m.get('protein', 0) for m in _meal_log)
        eaten_carbs = sum(m.get('carbs', 0) for m in _meal_log)
        eaten_fats = sum(m.get('fats', 0) for m in _meal_log)

        return jsonify({
            'targets': {
                'calories': calories, 'protein': protein,
                'carbs': carbs, 'fats': fats
            },
            'consumed': {
                'calories': eaten_cal, 'protein': eaten_protein,
                'carbs': eaten_carbs, 'fats': eaten_fats
            },
            'meals': _meal_log,
            'water_glasses': _water_glasses,
            'water_target': 8,
            'member': {
                'name': member.name,
                'weight': weight,
                'body_fat': bf,
                'goal': goal,
                'height': member.height_cm,
                'age': member.age,
            },
            'diet_score': min(100, int(
                (min(eaten_protein / max(protein, 1), 1) * 35) +
                (min(eaten_cal / max(calories, 1), 1.1) * 30) +
                (min(_water_glasses / 8, 1) * 20) +
                (min(len(_meal_log) / 5, 1) * 15)
            )),
        })
    finally:
        session.close()


@app.route('/api/diet/log-meal', methods=['POST'])
def log_meal():
    """Log a meal to today's nutrition tracker."""
    global _meal_log
    data = request.json
    meal = {
        'id': len(_meal_log) + 1,
        'name': data.get('name', 'Meal'),
        'meal_type': data.get('meal_type', 'snack'),
        'calories': data.get('calories', 0),
        'protein': data.get('protein', 0),
        'carbs': data.get('carbs', 0),
        'fats': data.get('fats', 0),
        'time': datetime.now().strftime('%I:%M %p'),
    }
    _meal_log.append(meal)
    return jsonify(meal), 201


@app.route('/api/diet/water', methods=['POST'])
def log_water():
    """Add or remove a glass of water."""
    global _water_glasses
    data = request.json
    action = data.get('action', 'add')
    if action == 'add':
        _water_glasses = min(_water_glasses + 1, 20)
    elif action == 'remove' and _water_glasses > 0:
        _water_glasses -= 1
    return jsonify({'water_glasses': _water_glasses})


@app.route('/api/diet/reset', methods=['POST'])
def reset_diet_log():
    """Reset daily meal log and water."""
    global _meal_log, _water_glasses
    _meal_log = []
    _water_glasses = 0
    return jsonify({'status': 'reset'})


if __name__ == '__main__':
    print("🏋️ Gym Dashboard API running on http://localhost:5000")
    app.run(debug=True, port=5000)
