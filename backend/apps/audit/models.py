from django.db import models
from apps.users.models import User

class AuditLog(models.Model):
    ACTION_CHOICES = [
        ('login','Connexion'),('logout','Déconnexion'),('upload','Import'),
        ('download','Téléchargement'),('view','Consultation'),('edit','Modification'),
        ('delete','Suppression'),('share','Partage'),('version_add','Nouvelle version'),
        ('status_change','Changement statut'),('folder_create','Création dossier'),
        ('folder_delete','Suppression dossier'),('user_create','Création user'),
        ('user_delete','Suppression user'),('password_change','Changement mot de passe'),
    ]
    user           = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='logs')
    action         = models.CharField(max_length=30, choices=ACTION_CHOICES, db_index=True)
    document_id    = models.IntegerField(null=True, blank=True)
    document_title = models.CharField(max_length=255, blank=True)
    details        = models.TextField(blank=True)
    ip_address     = models.GenericIPAddressField(null=True, blank=True)
    timestamp      = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = 'dm_audit_logs'
        ordering = ['-timestamp']
