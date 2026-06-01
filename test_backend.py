import tempfile, os, bcrypt
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

fd, tmpdb = tempfile.mkstemp(suffix='.db')
os.close(fd)
DB_URL = 'sqlite:///' + tmpdb
engine_test = create_engine(DB_URL, connect_args={'check_same_thread': False})
TestingSession = sessionmaker(bind=engine_test)

from backend.app.database import Base, get_db
from backend.app.models import User, Service
from backend.app.main import app

Base.metadata.create_all(bind=engine_test)
db = TestingSession()
db.add(User(phone='13800000000', username='Admin', password_hash=bcrypt.hashpw('admin123'.encode(), bcrypt.gensalt()).decode(), role='admin'))
db.add(Service(name='基础洗浴', icon='🚿', description='Test', price=128, pet_category='all'))
db.add(Service(name='精致美容', icon='✂️', description='Test', price=168, pet_category='dog'))
db.commit()
db.close()

def _db():
    db = TestingSession()
    try: yield db
    finally: db.close()

app.dependency_overrides[get_db] = _db
client = TestClient(app)

def register(p,u,pw): return client.post('/api/auth/register', json={'phone':p,'username':u,'password':pw})
def login(p,pw): return client.post('/api/auth/login', json={'phone':p,'password':pw})
def auth(t): return {'Authorization':'Bearer '+t}

def test_register():
    assert register('13900000001','T','test123').status_code == 201

def test_dup():
    register('13900000002','D','test123')
    assert register('13900000002','D2','test123').status_code == 400

def test_login():
    register('13900000003','L','test123')
    r = login('13900000003','test123')
    assert r.status_code == 200
    assert 'access_token' in r.json()

def test_login_wrong():
    register('13900000004','W','test123')
    assert login('13900000004','wrong').status_code == 401

def test_login_nf():
    assert login('15000000000','test123').status_code == 401

def test_pets():
    register('13900000005','P','test123')
    t = login('13900000005','test123').json()['access_token']
    r = client.post('/api/pets', json={'name':'小橘','species':'猫'}, headers=auth(t))
    assert r.status_code == 201
    pid = r.json()['id']
    assert client.get('/api/pets', headers=auth(t)).json()[0]['name'] == '小橘'
    assert client.put('/api/pets/'+str(pid), json={'name':'大橘'}, headers=auth(t)).json()['name'] == '大橘'
    assert client.delete('/api/pets/'+str(pid), headers=auth(t)).status_code == 204

def test_pets_noauth():
    assert client.get('/api/pets').status_code == 401

def test_services():
    assert len(client.get('/api/services').json()) == 2

def test_admin_svc():
    t = login('13800000000','admin123').json()['access_token']
    assert client.post('/api/services', json={'name':'SPA','price':100}, headers=auth(t)).status_code == 201

def test_nonadmin_svc():
    register('13900000006','N','test123')
    t = login('13900000006','test123').json()['access_token']
    assert client.post('/api/services', json={'name':'X','price':100}, headers=auth(t)).status_code == 403

def test_booking():
    register('13900000007','B','test123')
    t = login('13900000007','test123').json()['access_token']
    at = login('13800000000','admin123').json()['access_token']
    p = client.post('/api/pets', json={'name':'旺财','species':'狗'}, headers=auth(t))
    pid = p.json()['id']
    r = client.post('/api/bookings', json={'pet_id':pid,'service_id':1,'booking_date':'2026-06-15'}, headers=auth(t))
    assert r.status_code == 201
    bid = r.json()['id']
    assert r.json()['status'] == 'pending'
    assert client.patch('/api/bookings/'+str(bid)+'/status', json={'status':'confirmed'}, headers=auth(at)).json()['status'] == 'confirmed'
    assert client.patch('/api/bookings/'+str(bid)+'/status', json={'status':'completed'}, headers=auth(at)).json()['status'] == 'completed'

def test_booking_noauth():
    assert client.post('/api/bookings', json={'pet_id':1,'service_id':1,'booking_date':'2026-06-15'}).status_code == 401

def test_perm_denied():
    register('13900000008','E','test123')
    t = login('13900000008','test123').json()['access_token']
    assert client.patch('/api/bookings/1/status', json={'status':'confirmed'}, headers=auth(t)).status_code == 403
