from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from apps.users.views         import UserViewSet, AuthViewSet
from apps.documents.views     import DocumentViewSet
from apps.folders.views       import FolderViewSet
from apps.audit.views         import AuditLogViewSet
from apps.notifications.views import NotificationViewSet
from apps.documents.views import DocumentViewSet, DocumentRequestViewSet

router = DefaultRouter()
router.register(r'users',         UserViewSet,         basename='user')
router.register(r'documents',     DocumentViewSet,     basename='document')
router.register(r'folders',       FolderViewSet,       basename='folder')
router.register(r'audit',         AuditLogViewSet,     basename='audit')
router.register(r'notifications', NotificationViewSet, basename='notification')
router.register(r'document-requests', DocumentRequestViewSet, basename='document-request')
V = 'api/v1/'

urlpatterns = [
    path('admin/', admin.site.urls),
    path(V + 'auth/login/',           AuthViewSet.as_view({'post': 'login'}),                    name='login'),
    path(V + 'auth/logout/',          AuthViewSet.as_view({'post': 'logout'}),                   name='logout'),
    path(V + 'auth/refresh/',         TokenRefreshView.as_view(),                                name='token_refresh'),
    path(V + 'auth/me/',              AuthViewSet.as_view({'get': 'me', 'patch': 'update_me'}),  name='me'),
    path(V + 'auth/change-password/', AuthViewSet.as_view({'post': 'change_password'}),          name='change_password'),
    path(V, include(router.urls)),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

admin.site.site_header = "DocManager — Administration"
admin.site.site_title  = "DocManager"
admin.site.index_title = "Tableau de bord"




