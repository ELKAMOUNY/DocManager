from django.db import models
from core.models import TimeStampedModel
from apps.users.models import User

class Folder(TimeStampedModel):
    name        = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    color       = models.CharField(max_length=10, default='#F59E0B')
    parent      = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='children')
    created_by  = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='folders')
    department  = models.CharField(max_length=100, blank=True)
    is_public   = models.BooleanField(default=True)

    class Meta:
        db_table    = 'dm_folders'
        ordering    = ['name']

    def __str__(self):
        return self.full_path

    @property
    def full_path(self):
        parts, p = [self.name], self.parent
        while p: parts.insert(0, p.name); p = p.parent
        return ' / '.join(parts)

    @property
    def document_count(self):
        return self.documents.filter(is_deleted=False).count()

    def get_ancestors(self):
        ancs, p = [], self.parent
        while p: ancs.insert(0, p); p = p.parent
        return ancs
