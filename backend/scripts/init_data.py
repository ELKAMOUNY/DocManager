#!/usr/bin/env python
"""
Initialiser la base avec des données de test.
Usage : python manage.py shell < scripts/init_data.py
"""
import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from apps.users.models import User
from apps.folders.models import Folder

# ── Superutilisateur ──────────────────────────────────────────────────────────
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser(
        username='admin', email='admin@iseem.ma', password='Admin123!',
        first_name='Miloud', last_name='El Kamouny',
        role='admin', department='Direction',
    )
    print('✅ Superuser : admin / Admin123!')
else:
    print('ℹ️  Superuser existe déjà')

# ── Utilisateurs tests ────────────────────────────────────────────────────────
users_data = [
    ('ahmed.m',    'Ahmed',    'Moussaoui',  'ahmed@iseem.ma',   'manager', 'Finance'),
    ('chaima.r',   'Chaïma',   'Rahmani',    'chaima@iseem.ma',  'user',    'HR'),
    ('brahim.k',   'Brahim',   'Khalil',     'brahim@iseem.ma',  'manager', 'Marketing'),
    ('driss.m',    'Driss',    'Mansouri',   'driss@iseem.ma',   'user',    'Juridique'),
]
for uname, fn, ln, email, role, dept in users_data:
    if not User.objects.filter(username=uname).exists():
        u = User(username=uname, first_name=fn, last_name=ln, email=email, role=role, department=dept)
        u.set_password('User123!')
        u.save()
        print(f'✅ User : {uname} / User123!')

# ── Dossiers ──────────────────────────────────────────────────────────────────
admin = User.objects.get(username='admin')
dossiers = [
    ('Finance',    '#1E6FD9'), ('HR',          '#10B981'),
    ('Marketing',  '#F59E0B'), ('Juridique',   '#7C3AED'),
    ('Comptabilité','#EF4444'),('Formation',   '#F97316'),
]
for name, color in dossiers:
    f, created = Folder.objects.get_or_create(name=name, defaults={'color':color,'created_by':admin})
    if created: print(f'✅ Dossier : {name}')

# Sous-dossiers Finance
fin = Folder.objects.get(name='Finance')
for sub in ['Rapports 2025', 'Budgets', 'Factures']:
    Folder.objects.get_or_create(name=sub, parent=fin, defaults={'created_by':admin})

print('\n✅ Données initialisées!')
print('   Admin : http://localhost:8000/admin/')
print('   API   : http://localhost:8000/api/v1/')
