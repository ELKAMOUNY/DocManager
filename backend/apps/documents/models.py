import os
from django.db import models
from core.models import TimeStampedModel, SoftDeleteModel
from apps.users.models import User
from apps.folders.models import Folder

def doc_path(instance, filename):
    fid = str(instance.folder.id) if instance.folder else 'root'
    return f"documents/{fid}/{filename.replace(' ','_')}"

class Document(TimeStampedModel, SoftDeleteModel):
    STATUS_CHOICES = [('draft','Brouillon'),('active','Actif'),('review','En révision'),('archived','Archivé')]
    FILE_TYPE_CHOICES = [('pdf','PDF'),('docx','Word'),('xlsx','Excel'),('pptx','PPT'),
                         ('jpg','Image JPG'),('png','Image PNG'),('mp4','Vidéo'),('zip','Archive'),('other','Autre')]

    title       = models.CharField(max_length=255, db_index=True)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to=doc_path, blank=True, null=True)
    file_name   = models.CharField(max_length=255)
    file_size   = models.BigIntegerField(default=0)
    file_type   = models.CharField(max_length=20, choices=FILE_TYPE_CHOICES, default='other', db_index=True)
    mime_type   = models.CharField(max_length=100, blank=True)
    version     = models.PositiveSmallIntegerField(default=1)

    folder      = models.ForeignKey(Folder, null=True, blank=True, on_delete=models.SET_NULL, related_name='documents')
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='documents')

    tags        = models.CharField(max_length=500, blank=True)
    status      = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active', db_index=True)
    is_favorite = models.BooleanField(default=False)
    is_public   = models.BooleanField(default=True)
    source_url  = models.URLField(blank=True)

    class Meta:
        db_table = 'dm_documents'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} (v{self.version})"

    @property
    def size_display(self):
        from core.utils import file_size_display
        return file_size_display(self.file_size)

    @property
    def tags_list(self):
        return [t.strip() for t in self.tags.split(',') if t.strip()] if self.tags else []

    def save(self, *args, **kwargs):
        if self.file_name and (not self.file_type or self.file_type == 'other'):
            ext = self.file_name.rsplit('.', 1)[-1].lower() if '.' in self.file_name else ''
            self.file_type = {
                'pdf':'pdf','doc':'docx','docx':'docx','xls':'xlsx','xlsx':'xlsx',
                'ppt':'pptx','pptx':'pptx','jpg':'jpg','jpeg':'jpg','png':'png',
                'mp4':'mp4','avi':'mp4','mov':'mp4','zip':'zip','rar':'zip','7z':'zip',
            }.get(ext,'other')
        super().save(*args, **kwargs)

class DocumentVersion(TimeStampedModel):
    document    = models.ForeignKey(Document, on_delete=models.CASCADE, related_name='versions')
    file        = models.FileField(upload_to='documents/versions/')
    version     = models.PositiveSmallIntegerField()
    file_size   = models.BigIntegerField(default=0)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    note        = models.TextField(blank=True)
    class Meta:
        db_table = 'dm_document_versions'
        ordering = ['-version']

class DocumentShare(TimeStampedModel):
    PERM = [('read','Lecture'),('edit','Modification'),('admin','Complet')]
    document    = models.ForeignKey(Document, on_delete=models.CASCADE, related_name='shares')
    shared_with = models.ForeignKey(User, on_delete=models.CASCADE, related_name='shared_docs')
    shared_by   = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='docs_shared')
    permission  = models.CharField(max_length=10, choices=PERM, default='read')
    expires_at  = models.DateTimeField(null=True, blank=True)
    class Meta:
        db_table        = 'dm_document_shares'
        unique_together = [['document','shared_with']]

class DocumentRequest(models.Model):
    """طلب مستند من مستخدم آخر"""
    STATUS_CHOICES = [
        ('pending',   'En attente'),
        ('fulfilled', 'Complété'),
        ('cancelled', 'Annulé'),
    ]
    requested_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='document_requests')
    owner        = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='requests_received')
    folder       = models.ForeignKey(Folder, on_delete=models.SET_NULL, null=True, blank=True)
    due_days     = models.IntegerField(default=0)
    tags         = models.CharField(max_length=500, blank=True)
    note         = models.TextField(blank=True)
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'dm_document_requests'
        ordering = ['-created_at']

    def __str__(self):
        return f"Requête de {self.requested_by} → {self.owner}"