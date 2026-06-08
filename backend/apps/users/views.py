from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Count
from .models import User
from .serializers import (UserSerializer, UserCreateSerializer,
                          UserUpdateSerializer, UserMinimalSerializer,
                          ChangePasswordSerializer)
from core.permissions import IsAdmin, IsManagerOrAdmin
from core.utils import get_client_ip
from apps.audit.utils import log_action


class AuthViewSet(viewsets.ViewSet):

    def get_permissions(self):
        if self.action == 'login':
            return [AllowAny()]
        return [IsAuthenticated()]

    @action(detail=False, methods=['post'])
    def login(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '').strip()

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({'detail': 'User introuvable.'}, status=401)

        if not user.check_password(password):
            return Response({'detail': 'Mot de passe incorrect.'}, status=401)

        if not user.is_active:
            return Response({'detail': 'Compte desactive.'}, status=401)

        refresh = RefreshToken.for_user(user)

        try:
            log_action(user, 'login', ip=get_client_ip(request))
        except Exception:
            pass

        full  = user.get_full_name() or user.username
        parts = full.strip().split()
        init  = (parts[0][0] + parts[-1][0]).upper() if len(parts) >= 2 else full[:2].upper()

        return Response({
            'access':  str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id':         user.id,
                'username':   user.username,
                'email':      user.email or '',
                'full_name':  full,
                'role':       user.role,
                'department': user.department or '',
                'initials':   init,
                'avatar':     None,
            }
        })

    @action(detail=False, methods=['post'])
    def logout(self, request):
        try:
            RefreshToken(request.data.get('refresh')).blacklist()
        except Exception:
            pass
        return Response({'detail': 'OK'})

    @action(detail=False, methods=['get'])
    def me(self, request):
        return Response(UserSerializer(request.user).data)

    @action(detail=False, methods=['patch'])
    def update_me(self, request):
        s = UserUpdateSerializer(request.user, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
        return Response(UserSerializer(request.user).data)

    @action(detail=False, methods=['post'])
    def change_password(self, request):
        s = ChangePasswordSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(s.validated_data['old_password']):
            return Response({'old_password': 'Incorrect.'}, status=400)
        user.set_password(s.validated_data['new_password'])
        user.save()
        return Response({'detail': 'OK'})


class UserViewSet(viewsets.ModelViewSet):
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields   = ['username', 'first_name', 'last_name', 'email', 'department']
    ordering_fields = ['last_name', 'created_at', 'role']

    def get_queryset(self):
        qs = User.objects.all()
        p  = self.request.query_params
        if p.get('role'):       qs = qs.filter(role=p['role'])
        if p.get('department'): qs = qs.filter(department__icontains=p['department'])
        if p.get('is_active'):  qs = qs.filter(is_active=p['is_active'] == 'true')
        return qs.order_by('last_name', 'first_name')

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        if self.action in ('update', 'partial_update'):
            return UserUpdateSerializer
        if self.action == 'list':
            return UserMinimalSerializer
        return UserSerializer

    def get_permissions(self):
        if self.action in ('create', 'destroy'): return [IsAdmin()]
        if self.action == 'list':                return [IsManagerOrAdmin()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        user = serializer.save()
        log_action(self.request.user, 'user_create',
                   details=f"User: {user.username}",
                   ip=get_client_ip(self.request))

    def perform_destroy(self, instance):
        log_action(self.request.user, 'user_delete',
                   details=f"User: {instance.username}",
                   ip=get_client_ip(self.request))
        instance.delete()

    @action(detail=False, methods=['get'])
    def stats(self, request):
        return Response({
            'total':   User.objects.count(),
            'actifs':  User.objects.filter(is_active=True).count(),
            'by_role': list(User.objects.values('role').annotate(count=Count('id'))),
        })

    @action(detail=True, methods=['patch'])
    def toggle_active(self, request, pk=None):
        user = self.get_object()
        user.is_active = not user.is_active
        user.save()
        return Response({'is_active': user.is_active})

    @action(detail=True, methods=['patch'])
    def change_role(self, request, pk=None):
        user     = self.get_object()
        new_role = request.data.get('role')
        if new_role not in dict(User.ROLE_CHOICES):
            return Response({'role': 'Role invalide.'}, status=400)
        user.role = new_role
        user.save()
        return Response({'role': user.role})