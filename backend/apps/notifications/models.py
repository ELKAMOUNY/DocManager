from django.db import models
from core.models import TimeStampedModel
from apps.users.models import User

class Notification(TimeStampedModel):
    TYPE_CHOICES = [('info','Info'),('success','Succès'),('warning','Avertissement'),('error','Erreur')]
    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    type        = models.CharField(max_length=20, choices=TYPE_CHOICES, default='info')
    title       = models.CharField(max_length=200)
    message     = models.TextField()
    is_read     = models.BooleanField(default=False, db_index=True)
    link        = models.CharField(max_length=500, blank=True)
    document_id = models.IntegerField(null=True, blank=True)

    class Meta:
        db_table = 'dm_notifications'
        ordering = ['-created_at']

    @classmethod
    def send(cls, user, title, message, notif_type='info', link='', document_id=None):
        return cls.objects.create(user=user, title=title, message=message,
                                   type=notif_type, link=link, document_id=document_id)
