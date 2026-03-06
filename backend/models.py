"""SQLAlchemy models for the Gym application."""

from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

Base = declarative_base()


class Member(Base):
    __tablename__ = 'members'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, nullable=False)
    age = Column(Integer)
    gender = Column(String(10))
    height_cm = Column(Float)
    target_weight_kg = Column(Float)
    fitness_goal = Column(String(50))  # 'bulk', 'cut', 'maintain', 'strength'
    avatar_url = Column(String(255), default='')
    joined_date = Column(DateTime, default=datetime.utcnow)

    workouts = relationship('Workout', backref='member', lazy=True)
    measurements = relationship('BodyMeasurement', backref='member', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'age': self.age,
            'gender': self.gender,
            'height_cm': self.height_cm,
            'target_weight_kg': self.target_weight_kg,
            'fitness_goal': self.fitness_goal,
            'avatar_url': self.avatar_url,
            'joined_date': self.joined_date.isoformat() if self.joined_date else None
        }


class Workout(Base):
    __tablename__ = 'workouts'

    id = Column(Integer, primary_key=True)
    member_id = Column(Integer, ForeignKey('members.id'), nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    workout_type = Column(String(50))  # 'chest', 'back', 'legs', 'shoulders', 'arms', 'cardio'
    duration_minutes = Column(Integer)
    calories_burned = Column(Integer)
    notes = Column(Text, default='')

    exercises = relationship('Exercise', backref='workout', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'member_id': self.member_id,
            'date': self.date.isoformat() if self.date else None,
            'workout_type': self.workout_type,
            'duration_minutes': self.duration_minutes,
            'calories_burned': self.calories_burned,
            'notes': self.notes,
            'exercises': [e.to_dict() for e in self.exercises]
        }


class Exercise(Base):
    __tablename__ = 'exercises'

    id = Column(Integer, primary_key=True)
    workout_id = Column(Integer, ForeignKey('workouts.id'), nullable=False)
    name = Column(String(100), nullable=False)
    muscle_group = Column(String(50))
    sets = Column(Integer)
    reps = Column(Integer)
    weight_kg = Column(Float)

    def to_dict(self):
        return {
            'id': self.id,
            'workout_id': self.workout_id,
            'name': self.name,
            'muscle_group': self.muscle_group,
            'sets': self.sets,
            'reps': self.reps,
            'weight_kg': self.weight_kg
        }


class BodyMeasurement(Base):
    __tablename__ = 'body_measurements'

    id = Column(Integer, primary_key=True)
    member_id = Column(Integer, ForeignKey('members.id'), nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    weight_kg = Column(Float)
    body_fat_pct = Column(Float)
    chest_cm = Column(Float)
    waist_cm = Column(Float)
    arms_cm = Column(Float)
    thighs_cm = Column(Float)
    shoulders_cm = Column(Float)

    def to_dict(self):
        return {
            'id': self.id,
            'member_id': self.member_id,
            'date': self.date.isoformat() if self.date else None,
            'weight_kg': self.weight_kg,
            'body_fat_pct': self.body_fat_pct,
            'chest_cm': self.chest_cm,
            'waist_cm': self.waist_cm,
            'arms_cm': self.arms_cm,
            'thighs_cm': self.thighs_cm,
            'shoulders_cm': self.shoulders_cm
        }


def get_engine(db_path='sqlite:///gym.db'):
    return create_engine(db_path, echo=False)


def get_session(engine=None):
    if engine is None:
        engine = get_engine()
    Session = sessionmaker(bind=engine)
    return Session()


def init_db(engine=None):
    if engine is None:
        engine = get_engine()
    Base.metadata.create_all(engine)
    return engine
