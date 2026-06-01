"""Seed default admin user and services."""
import bcrypt
from .database import SessionLocal
from .models import User, Service
from .config import settings


def seed_data():
    db = SessionLocal()
    try:
        if db.query(User).filter(User.phone == settings.DEFAULT_ADMIN_PHONE).first() is None:
            hashed = bcrypt.hashpw(settings.DEFAULT_ADMIN_PASSWORD.encode("utf-8"), bcrypt.gensalt())
            db.add(User(
                phone=settings.DEFAULT_ADMIN_PHONE,
                username="管理员",
                password_hash=hashed.decode("utf-8"),
                role="admin",
            ))

        default_services = [
            {"name": "基础洗浴", "icon": "🚿", "description": "温和宠物专用香波深层清洁皮毛，搭配护毛素让毛发柔顺亮泽", "price": 128, "pet_category": "all"},
            {"name": "精致美容", "icon": "✂️", "description": "根据品种定制造型修剪，包含耳部清洁、指甲修剪、脚底毛处理", "price": 168, "pet_category": "dog"},
            {"name": "宠物SPA", "icon": "💆", "description": "温泉泡泡浴 + 舒缓按摩，缓解毛孩子压力，促进血液循环", "price": 228, "pet_category": "all"},
            {"name": "口腔护理", "icon": "🦷", "description": "专业宠物牙膏清洁牙结石，去除口臭，预防牙周疾病", "price": 88, "pet_category": "all"},
            {"name": "泪痕护理", "icon": "👁️", "description": "温和去除泪痕污渍，护理眼部周围敏感肌肤，还原清爽面容", "price": 68, "pet_category": "all"},
            {"name": "寄养看护", "icon": "🏠", "description": "独立舒适寄养空间，定时遛弯、喂食，24小时监控安心无忧", "price": 158, "pet_category": "all"},
        ]
        for svc in default_services:
            if db.query(Service).filter(Service.name == svc["name"]).first() is None:
                db.add(Service(**svc))

        db.commit()
    finally:
        db.close()
