from django.contrib.auth.models import AbstractUser
from django.db import models
from core.models import TimeStampedModel

def avatar_path(instance, filename):
    return f"avatars/user_{instance.pk}.{filename.rsplit('.', 1)[-1].lower()}"

class User(AbstractUser, TimeStampedModel):
    ROLE_CHOICES = [
        ('admin',   'Administrateur'),
        ('manager', 'Manager'),
        ('user',    'Utilisateur'),
    ]
    role       = models.CharField(max_length=20, choices=ROLE_CHOICES, default='user', db_index=True)
    department = models.CharField(max_length=100, blank=True)
    phone      = models.CharField(max_length=20,  blank=True)
    avatar     = models.ImageField(upload_to=avatar_path, null=True, blank=True)
    bio        = models.TextField(blank=True)

    class Meta:
        db_table = 'dm_users'
        ordering = ['last_name', 'first_name']

    def __str__(self):
        return f"{self.get_full_name() or self.username} [{self.get_role_display()}]"

    @property
    def full_name(self):
        return self.get_full_name() or self.username

    @property
    def initials(self):
        parts = self.get_full_name().split()
        if len(parts) >= 2: return f"{parts[0][0]}{parts[-1][0]}".upper()
        return self.username[:2].upper()

    def is_admin(self):
        return self.role == 'admin' or self.is_superuser

    def is_manager(self):
        return self.role in ('admin', 'manager') or self.is_superuser
