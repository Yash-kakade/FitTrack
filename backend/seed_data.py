"""Seed the database with 6 months of realistic sample data."""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from models import init_db, get_session, Member, Workout, Exercise, BodyMeasurement
from datetime import datetime, timedelta
import random

random.seed(42)


def seed():
    engine = init_db()
    session = get_session(engine)

    # Clear existing data
    session.query(Exercise).delete()
    session.query(Workout).delete()
    session.query(BodyMeasurement).delete()
    session.query(Member).delete()
    session.commit()

    # Create member
    member = Member(
        name='Yash Kakade',
        email='yash@gym.com',
        age=24,
        gender='Male',
        height_cm=175,
        target_weight_kg=78,
        fitness_goal='bulk',
        avatar_url='',
        joined_date=datetime(2025, 9, 1)
    )
    session.add(member)
    session.commit()

    # Workout templates
    workout_templates = {
        'chest': [
            ('Bench Press', 'chest', 4, 10, 60),
            ('Incline Dumbbell Press', 'chest', 3, 12, 22),
            ('Cable Flyes', 'chest', 3, 15, 15),
            ('Push-ups', 'chest', 3, 20, 0),
        ],
        'back': [
            ('Deadlift', 'back', 4, 8, 100),
            ('Barbell Row', 'back', 4, 10, 60),
            ('Lat Pulldown', 'back', 3, 12, 50),
            ('Face Pulls', 'back', 3, 15, 20),
        ],
        'legs': [
            ('Squat', 'legs', 4, 10, 80),
            ('Leg Press', 'legs', 4, 12, 120),
            ('Romanian Deadlift', 'legs', 3, 10, 60),
            ('Leg Curl', 'legs', 3, 12, 40),
            ('Calf Raises', 'legs', 4, 15, 50),
        ],
        'shoulders': [
            ('Overhead Press', 'shoulders', 4, 10, 40),
            ('Lateral Raises', 'shoulders', 4, 15, 10),
            ('Front Raises', 'shoulders', 3, 12, 10),
            ('Reverse Flyes', 'shoulders', 3, 15, 8),
        ],
        'arms': [
            ('Barbell Curl', 'arms', 4, 10, 30),
            ('Tricep Pushdown', 'arms', 4, 12, 25),
            ('Hammer Curl', 'arms', 3, 12, 14),
            ('Skull Crushers', 'arms', 3, 10, 20),
        ],
        'cardio': [
            ('Treadmill Run', 'cardio', 1, 1, 0),
            ('Jump Rope', 'cardio', 3, 100, 0),
            ('Rowing Machine', 'cardio', 1, 1, 0),
        ]
    }

    workout_types = ['chest', 'back', 'legs', 'shoulders', 'arms', 'cardio']

    # Generate 6 months of workouts (4-5 per week)
    start_date = datetime(2025, 9, 1)
    current_date = start_date
    end_date = datetime(2026, 3, 1)
    workout_count = 0

    while current_date < end_date:
        # Skip some days (rest days)
        if random.random() < 0.35:
            current_date += timedelta(days=1)
            continue

        wtype = workout_types[workout_count % len(workout_types)]
        duration = random.randint(45, 90) if wtype != 'cardio' else random.randint(30, 50)
        calories = int(duration * random.uniform(6, 10))

        workout = Workout(
            member_id=member.id,
            date=current_date + timedelta(hours=random.randint(6, 19)),
            workout_type=wtype,
            duration_minutes=duration,
            calories_burned=calories,
            notes=''
        )
        session.add(workout)
        session.commit()

        # Add exercises with progressive overload
        weeks_in = (current_date - start_date).days // 7
        templates = workout_templates[wtype]
        for name, muscle, sets, reps, base_weight in templates:
            progress = 1 + (weeks_in * 0.02)  # 2% increase per week
            weight = round(base_weight * progress, 1) if base_weight > 0 else 0
            exercise = Exercise(
                workout_id=workout.id,
                name=name,
                muscle_group=muscle,
                sets=sets + (1 if random.random() > 0.7 else 0),
                reps=reps + random.randint(-2, 2),
                weight_kg=weight + random.uniform(-2, 2) if weight > 0 else 0
            )
            session.add(exercise)

        session.commit()
        workout_count += 1
        current_date += timedelta(days=1)

    # Generate body measurements (weekly)
    base_weight = 72
    base_bf = 18
    base_chest = 95
    base_waist = 82
    base_arms = 33
    base_thighs = 55
    base_shoulders = 112

    current_date = start_date
    week = 0
    while current_date < end_date:
        weight = base_weight + (week * 0.25) + random.uniform(-0.3, 0.3)
        bf = base_bf - (week * 0.15) + random.uniform(-0.2, 0.2)
        chest = base_chest + (week * 0.15) + random.uniform(-0.2, 0.2)
        waist = base_waist - (week * 0.05) + random.uniform(-0.2, 0.2)
        arms = base_arms + (week * 0.1) + random.uniform(-0.1, 0.1)
        thighs = base_thighs + (week * 0.12) + random.uniform(-0.2, 0.2)
        shoulders = base_shoulders + (week * 0.1) + random.uniform(-0.2, 0.2)

        measurement = BodyMeasurement(
            member_id=member.id,
            date=current_date,
            weight_kg=round(weight, 1),
            body_fat_pct=round(max(bf, 10), 1),
            chest_cm=round(chest, 1),
            waist_cm=round(max(waist, 75), 1),
            arms_cm=round(arms, 1),
            thighs_cm=round(thighs, 1),
            shoulders_cm=round(shoulders, 1)
        )
        session.add(measurement)
        week += 1
        current_date += timedelta(days=7)

    session.commit()
    session.close()

    print(f"✅ Database seeded successfully!")
    print(f"   - 1 member created")
    print(f"   - {workout_count} workouts with exercises")
    print(f"   - {week} weekly body measurements")


if __name__ == '__main__':
    seed()
