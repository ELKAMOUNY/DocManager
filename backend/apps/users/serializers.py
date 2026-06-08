from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.password_validation import validate_password
from .models import User

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        u = self.user
        data['user'] = {
            'id': u.id, 'username': u.username, 'email': u.email,
            'full_name': u.full_name, 'role': u.role,
            'department': u.department, 'initials': u.initials,
            'avatar': u.avatar.url if u.avatar else None,
        }
        return data

class UserMinimalSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    initials  = serializers.ReadOnlyField()
    class Meta:
        model  = User
        fields = ['id', 'username', 'full_name', 'initials', 'email', 'role', 'department']

class UserSerializer(serializers.ModelSerializer):
    full_name    = serializers.ReadOnlyField()
    initials     = serializers.ReadOnlyField()
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    class Meta:
        model  = User
        fields = ['id','username','first_name','last_name','full_name','initials',
                  'email','phone','role','role_display','department','bio','is_active',
                  'last_login','created_at','updated_at']
        read_only_fields = ['id','created_at','updated_at','last_login']

class UserCreateSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)
    class Meta:
        model  = User
        fields = ['username','first_name','last_name','email','phone','role','department','password','password2']

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('password2'):
            raise serializers.ValidationError({'password': 'Les mots de passe ne correspondent pas.'})
        return attrs

    def create(self, validated_data):
        pw = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(pw)
        user.save()
        return user

class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ['first_name','last_name','email','phone','department','bio','avatar']

class ChangePasswordSerializer(serializers.Serializer):
    old_password  = serializers.CharField(required=True)
    new_password  = serializers.CharField(required=True)
    new_password2 = serializers.CharField(required=True)
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password2']:
            raise serializers.ValidationError({'new_password': 'Les mots de passe ne correspondent pas.'})
        return attrs
